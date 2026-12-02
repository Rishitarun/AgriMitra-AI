import { db, generateId } from './db.ts';
import { AGRI_PRODUCTS_CATALOGUE, getLocalizedProductName } from '../data/agriProducts.ts';
import { DISTRICT_COORDINATES } from '../data/karnatakaDistrictCoords.ts';
import { callGeminiWithResilience, cleanJsonResponse, getAiClient } from './geminiService.ts';
import { normalizeLanguage, type Language } from '../i18n/languages.ts';

function isSafeExternalWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function logEnterpriseAdminAction(
  adminId: string | undefined,
  actionType: string,
  targetType: string,
  targetId: string,
  details: string
) {
  if (!adminId) return;
  try {
    db.prepare(`
      INSERT INTO admin_activity_logs (id, admin_id, action_type, target_type, target_id, details)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(generateId('log'), adminId, actionType, targetType, targetId, details.slice(0, 500));
  } catch (err) {
    console.error('Failed to log admin action:', err);
  }
}

export async function dispatchN8nNotification(params: {
  eventType: string;
  targetCompanyId?: string | null;
  payload: Record<string, any>;
  adminId?: string;
}) {
  const configuredUrl = (process.env.N8N_WEBHOOK_URL || '').trim();
  const payloadJson = JSON.stringify({
    event: params.eventType,
    timestamp: new Date().toISOString(),
    source: 'agrimitra-admin-console',
    ...params.payload,
  });

  let deliveryStatus = 'Logged (No Webhook Configured)';
  let responseStatus: number | null = null;
  let recordedUrl = '';

  if (configuredUrl) {
    if (!isSafeExternalWebhookUrl(configuredUrl)) {
      deliveryStatus = 'Blocked (Unsafe Webhook Host)';
    } else {
      recordedUrl = configuredUrl.replace(/\/\/([^:@]+):([^@]+)@/, '//***:***@');
      try {
        const res = await fetch(configuredUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'agrimitra-admin-automation/1.0',
          },
          body: payloadJson,
          signal: AbortSignal.timeout(5000),
        });
        responseStatus = res.status;
        deliveryStatus = res.ok ? 'Sent' : `Failed (HTTP ${res.status})`;
      } catch {
        deliveryStatus = 'Failed (Network Error)';
      }
    }
  }

  const eventId = generateId('n8n');
  db.prepare(`
    INSERT INTO n8n_webhook_events (id, event_type, target_company_id, payload_json, webhook_url, delivery_status, response_status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(eventId, params.eventType, params.targetCompanyId || null, payloadJson, recordedUrl, deliveryStatus, responseStatus);

  if (params.adminId) {
    logEnterpriseAdminAction(
      params.adminId,
      'N8N_DISPATCH',
      'n8n_webhook_events',
      eventId,
      `Triggered n8n workflow "${params.eventType}" (${deliveryStatus})`
    );
  }

  return {
    id: eventId,
    eventType: params.eventType,
    deliveryStatus,
    responseStatus,
    createdAt: new Date().toISOString(),
  };
}

export function getDisabledOrUnavailableProductIds(): Set<string> {
  try {
    const rows = db.prepare(`
      SELECT product_id FROM product_inventory
      WHERE listing_status = 'Disabled' OR availability_status = 'Unavailable'
    `).all() as Array<{ product_id: string }>;
    return new Set(rows.map((r) => r.product_id));
  } catch {
    return new Set();
  }
}

// ==========================================================
// 1. REGIONAL AGRICULTURAL DEMAND PREDICTION
// ==========================================================

const SEASON_CATEGORY_MULTIPLIERS: Record<string, Record<string, number>> = {
  Kharif: {
    Seeds: 1.38,
    Fertilizer: 1.3,
    'Organic Fertilizer': 1.25,
    Insecticide: 1.32,
    Fungicide: 1.28,
    Pesticide: 1.3,
    Herbicide: 1.25,
    Sprayers: 1.22,
    'Agricultural Machinery': 1.18,
    'Drip Irrigation Systems': 1.1,
    'Irrigation Equipment': 1.08,
    'Agricultural Tools': 1.15,
  },
  Rabi: {
    Seeds: 1.25,
    Fertilizer: 1.22,
    'Organic Fertilizer': 1.2,
    Insecticide: 1.15,
    Fungicide: 1.26,
    Pesticide: 1.18,
    Herbicide: 1.12,
    Sprayers: 1.15,
    'Agricultural Machinery': 1.12,
    'Drip Irrigation Systems': 1.34,
    'Irrigation Equipment': 1.28,
    'Agricultural Tools': 1.14,
  },
  Summer: {
    Seeds: 1.05,
    Fertilizer: 1.08,
    'Organic Fertilizer': 1.24,
    Insecticide: 1.18,
    Fungicide: 1.08,
    Pesticide: 1.1,
    Herbicide: 1.05,
    Sprayers: 1.12,
    'Agricultural Machinery': 1.1,
    'Drip Irrigation Systems': 1.45,
    'Irrigation Equipment': 1.42,
    'Agricultural Tools': 1.12,
  },
};

export async function getRegionalDemandPrediction(params: {
  district?: string;
  category?: string;
  season?: string;
  lang?: unknown;
}) {
  const lang = normalizeLanguage(params.lang, 'en');
  const districtFilter = String(params.district || '').trim();
  const categoryFilter = String(params.category || 'All').trim();
  const season = ['Kharif', 'Rabi', 'Summer'].includes(String(params.season || '')) ? String(params.season) : 'Kharif';
  const seasonMultipliers = SEASON_CATEGORY_MULTIPLIERS[season] || SEASON_CATEGORY_MULTIPLIERS.Kharif;

  const catalogById = new Map(AGRI_PRODUCTS_CATALOGUE.map((p) => [p.id, p]));

  const orders = db.prepare(`
    SELECT mo.*, pc.name as company_name
    FROM marketplace_orders mo
    JOIN partner_companies pc ON pc.id = mo.company_id
    WHERE mo.order_status != 'Cancelled'
  `).all() as any[];

  const problemReports = db.prepare(`
    SELECT apr.problem_category, apr.crop_name, apr.location, p.district as farmer_district
    FROM agricultural_problem_reports apr
    JOIN profiles p ON p.id = apr.farmer_id
  `).all() as any[];

  const diseaseScans = db.prepare(`
    SELECT d.crop_name, d.detected_disease, p.district as farmer_district
    FROM disease_detection_history d
    JOIN profiles p ON p.id = d.farmer_id
  `).all() as any[];

  const pestScans = db.prepare(`
    SELECT ps.crop_name, ps.pest_name, p.district as farmer_district
    FROM pest_detection_history ps
    JOIN profiles p ON p.id = ps.farmer_id
  `).all() as any[];

  const cropRecs = db.prepare(`
    SELECT cr.location, cr.recommended_crops, p.district as farmer_district
    FROM crop_recommendation_history cr
    JOIN profiles p ON p.id = cr.farmer_id
  `).all() as any[];

  const inventoryRows = db.prepare(`SELECT * FROM product_inventory`).all() as any[];
  const invById = new Map(inventoryRows.map((i) => [i.product_id, i]));

  // Helper to normalize broad category grouping (Pesticides / Fertilizers / Seeds / Equipment)
  const toDemandBucket = (cat: string): string => {
    if (cat === 'Fungicide' || cat === 'Insecticide' || cat === 'Herbicide' || cat === 'Pesticide') return 'Pesticides & Crop Protection';
    if (cat === 'Fertilizer' || cat === 'Organic Fertilizer') return 'Fertilizers & Soil Nutrients';
    if (cat === 'Seeds') return 'Certified Seeds';
    return 'Equipment & Irrigation';
  };

  const districtStats = new Map<
    string,
    {
      district: string;
      orderUnits: number;
      orderRevenue: number;
      fieldSignals: number;
      categories: Record<string, number>;
      products: Record<string, number>;
    }
  >();

  const ensureDistrict = (dist: string) => {
    const clean = dist || 'Bengaluru Urban';
    let entry = districtStats.get(clean);
    if (!entry) {
      entry = { district: clean, orderUnits: 0, orderRevenue: 0, fieldSignals: 0, categories: {}, products: {} };
      districtStats.set(clean, entry);
    }
    return entry;
  };

  const productDemand = new Map<
    string,
    {
      productId: string;
      name: string;
      category: string;
      demandBucket: string;
      brand: string;
      historicalUnits: number;
      historicalOrders: number;
      fieldSignalBoost: number;
      districts: Set<string>;
    }
  >();

  const categoryDemand = new Map<string, { historicalUnits: number; fieldSignals: number }>();

  const matchesCategoryFilter = (cat: string): boolean => {
    if (!categoryFilter || categoryFilter === 'All') return true;
    if (categoryFilter === 'Pesticides') return toDemandBucket(cat) === 'Pesticides & Crop Protection';
    if (categoryFilter === 'Fertilizers') return toDemandBucket(cat) === 'Fertilizers & Soil Nutrients';
    if (categoryFilter === 'Seeds') return cat === 'Seeds';
    if (categoryFilter === 'Equipment') return toDemandBucket(cat) === 'Equipment & Irrigation';
    return cat === categoryFilter;
  };

  for (const o of orders) {
    if (districtFilter && o.district !== districtFilter) continue;
    const prod = catalogById.get(o.product_id);
    if (!prod) continue;
    if (!matchesCategoryFilter(prod.category)) continue;

    const dEntry = ensureDistrict(o.district);
    dEntry.orderUnits += Number(o.quantity || 0);
    dEntry.orderRevenue += Number(o.gross_amount || 0);
    dEntry.categories[prod.category] = (dEntry.categories[prod.category] || 0) + Number(o.quantity || 0);
    dEntry.products[prod.id] = (dEntry.products[prod.id] || 0) + Number(o.quantity || 0);

    const bucket = toDemandBucket(prod.category);
    const catStat = categoryDemand.get(bucket) || { historicalUnits: 0, fieldSignals: 0 };
    catStat.historicalUnits += Number(o.quantity || 0);
    categoryDemand.set(bucket, catStat);

    const pStat = productDemand.get(prod.id) || {
      productId: prod.id,
      name: getLocalizedProductName(prod, lang),
      category: prod.category,
      demandBucket: bucket,
      brand: prod.brand,
      historicalUnits: 0,
      historicalOrders: 0,
      fieldSignalBoost: 0,
      districts: new Set<string>(),
    };
    pStat.historicalUnits += Number(o.quantity || 0);
    pStat.historicalOrders += 1;
    pStat.districts.add(o.district);
    productDemand.set(prod.id, pStat);
  }

  const applySignal = (dist: string, bucket: string, matchingProductIds: string[], weight = 1) => {
    if (districtFilter && dist !== districtFilter) return;
    if (
      categoryFilter !== 'All' &&
      ((categoryFilter === 'Pesticides' && bucket !== 'Pesticides & Crop Protection') ||
        (categoryFilter === 'Fertilizers' && bucket !== 'Fertilizers & Soil Nutrients') ||
        (categoryFilter === 'Seeds' && bucket !== 'Certified Seeds') ||
        (categoryFilter === 'Equipment' && bucket !== 'Equipment & Irrigation'))
    ) {
      return;
    }

    const dEntry = ensureDistrict(dist);
    dEntry.fieldSignals += weight;

    const catStat = categoryDemand.get(bucket) || { historicalUnits: 0, fieldSignals: 0 };
    catStat.fieldSignals += weight;
    categoryDemand.set(bucket, catStat);

    for (const pid of matchingProductIds) {
      const prod = catalogById.get(pid);
      if (!prod) continue;
      dEntry.categories[prod.category] = (dEntry.categories[prod.category] || 0) + weight * 4;
      const pStat = productDemand.get(pid) || {
        productId: prod.id,
        name: getLocalizedProductName(prod, lang),
        category: prod.category,
        demandBucket: toDemandBucket(prod.category),
        brand: prod.brand,
        historicalUnits: 0,
        historicalOrders: 0,
        fieldSignalBoost: 0,
        districts: new Set<string>(),
      };
      pStat.fieldSignalBoost += weight;
      pStat.districts.add(dist);
      productDemand.set(pid, pStat);
    }
  };

  for (const r of problemReports) {
    const dist = r.farmer_district || 'Mandya';
    const cat = String(r.problem_category || '');
    if (cat.includes('Disease')) {
      applySignal(dist, 'Pesticides & Crop Protection', ['prod-fungicide-azoxy', 'prod-bactericide-coc'], 2);
    } else if (cat.includes('Pest')) {
      applySignal(dist, 'Pesticides & Crop Protection', ['prod-insecticide-coragen', 'prod-insecticide-neem'], 2);
    } else if (cat.includes('Fertilizer') || cat.includes('Soil')) {
      applySignal(dist, 'Fertilizers & Soil Nutrients', ['prod-npk-19-19-19', 'prod-organic-vermicompost'], 2);
    } else if (cat.includes('Water')) {
      applySignal(dist, 'Equipment & Irrigation', ['prod-drip-irrigation-kit', 'prod-auto-irrigation-controller'], 2);
    } else {
      applySignal(dist, 'Certified Seeds', ['prod-certified-seeds'], 1);
    }
  }

  for (const d of diseaseScans) {
    applySignal(d.farmer_district || 'Kolar', 'Pesticides & Crop Protection', ['prod-fungicide-azoxy', 'prod-bactericide-coc'], 2);
  }
  for (const ps of pestScans) {
    applySignal(ps.farmer_district || 'Mandya', 'Pesticides & Crop Protection', ['prod-insecticide-coragen', 'prod-insecticide-neem'], 2);
  }
  for (const cr of cropRecs) {
    applySignal(cr.farmer_district || cr.location || 'Mandya', 'Certified Seeds', ['prod-paddy-ragi-seeds', 'prod-certified-seeds'], 1);
  }

  const byDistrict = Array.from(districtStats.values())
    .map((d) => {
      const coords = DISTRICT_COORDINATES[d.district] || { lat: 13.3379, lng: 77.101 };
      const topCatEntry = Object.entries(d.categories).sort((a, b) => b[1] - a[1])[0];
      const topCat = topCatEntry ? topCatEntry[0] : 'Fertilizer';
      const mult = seasonMultipliers[topCat] || 1.2;
      const topProdEntry = Object.entries(d.products).sort((a, b) => b[1] - a[1])[0];
      const topProd = topProdEntry ? catalogById.get(topProdEntry[0]) : null;
      const predictedNextMonthUnits = Math.round((d.orderUnits / 6 + d.fieldSignals * 5) * mult);
      const demandScore = Math.min(99, Math.round(d.orderUnits * 0.45 + d.fieldSignals * 6.5));
      const intensityLevel: 'High' | 'Medium' | 'Emerging' =
        demandScore >= 45 ? 'High' : demandScore >= 22 ? 'Medium' : 'Emerging';

      return {
        district: d.district,
        lat: coords.lat,
        lng: coords.lng,
        orderUnits: d.orderUnits,
        orderRevenue: d.orderRevenue,
        fieldSignals: d.fieldSignals,
        demandScore,
        predictedNextMonthUnits,
        topCategory: topCat,
        topProduct: topProd ? getLocalizedProductName(topProd, lang) : topCat,
        intensityLevel,
      };
    })
    .sort((a, b) => b.demandScore - a.demandScore);

  const byCategory = Array.from(categoryDemand.entries())
    .map(([category, val]) => {
      const baseMonthly = Math.max(1, Math.round(val.historicalUnits / 6));
      const mult = category.includes('Seeds')
        ? seasonMultipliers.Seeds
        : category.includes('Pesticide')
          ? seasonMultipliers.Insecticide
          : category.includes('Fertilizer')
            ? seasonMultipliers.Fertilizer
            : seasonMultipliers['Drip Irrigation Systems'];
      const predictedNextMonthUnits = Math.round((baseMonthly + val.fieldSignals * 4) * mult);
      const growthPercent = Math.round(((predictedNextMonthUnits - baseMonthly) / Math.max(1, baseMonthly)) * 100);
      return {
        category,
        historicalUnits: val.historicalUnits,
        fieldSignals: val.fieldSignals,
        predictedNextMonthUnits,
        growthPercent,
      };
    })
    .sort((a, b) => b.predictedNextMonthUnits - a.predictedNextMonthUnits);

  const highDemandProducts = Array.from(productDemand.values())
    .map((p) => {
      const mult = seasonMultipliers[p.category] || 1.2;
      const inv = invById.get(p.productId);
      const predictedNextQuarterUnits = Math.round((p.historicalUnits * 0.5 + p.fieldSignalBoost * 6) * mult);
      const demandScore = Math.round(p.historicalUnits * 0.8 + p.fieldSignalBoost * 8);
      return {
        productId: p.productId,
        name: p.name,
        category: p.category,
        demandBucket: p.demandBucket,
        brand: p.brand,
        historicalUnits: p.historicalUnits,
        historicalOrders: p.historicalOrders,
        fieldSignalBoost: p.fieldSignalBoost,
        predictedNextQuarterUnits,
        demandScore,
        districts: Array.from(p.districts),
        currentStock: inv ? inv.stock_quantity : 0,
        availabilityStatus: inv ? inv.availability_status : 'Unknown',
        listingStatus: inv ? inv.listing_status : 'Active',
        stockWarning: inv ? inv.stock_quantity <= inv.reorder_threshold || inv.listing_status !== 'Active' : false,
      };
    })
    .sort((a, b) => b.demandScore - a.demandScore)
    .slice(0, 10);

  // Build monthly order trend + 3-month prediction
  const monthBuckets = new Map<string, number>();
  for (const o of orders) {
    if (districtFilter && o.district !== districtFilter) continue;
    const prod = catalogById.get(o.product_id);
    if (!prod || !matchesCategoryFilter(prod.category)) continue;
    const mk = String(o.order_date).slice(0, 7);
    monthBuckets.set(mk, (monthBuckets.get(mk) || 0) + Number(o.quantity || 0));
  }
  const sortedMonths = Array.from(monthBuckets.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, units]) => ({ label: month, value: units, kind: 'Historical' as const }));

  const trailingAvg =
    sortedMonths.length > 0
      ? sortedMonths.reduce((s, m) => s + m.value, 0) / sortedMonths.length
      : 30;
  const seasonalFactor = season === 'Kharif' ? 1.25 : season === 'Rabi' ? 1.15 : 1.05;
  const projectedMonths: Array<{ label: string; value: number; kind: 'Predicted' }> = [];
  for (let i = 1; i <= 3; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() + i);
    const label = `${d.toISOString().slice(0, 7)} (Pred)`;
    projectedMonths.push({
      label,
      value: Math.round(trailingAvg * seasonalFactor * (1 + i * 0.05)),
      kind: 'Predicted',
    });
  }

  const totalUnitsOrdered = orders.reduce((s, o) => s + Number(o.quantity || 0), 0);
  const totalFieldSignals = byDistrict.reduce((s, d) => s + d.fieldSignals, 0);

  let aiInsight = `${season} demand outlook highlights ${byDistrict[0]?.district || 'Mandya'} and ${byDistrict[1]?.district || 'Kolar'} as peak priority zones driven by ${byCategory[0]?.category || 'Pesticides & Crop Protection'} (${totalFieldSignals} active crop disease, pest, and field report signals paired with ${totalUnitsOrdered} ordered units).`;

  const ai = getAiClient();
  if (ai) {
    try {
      const prompt = `You are AgriMitra regional supply-chain analyst.
Strictly summarize ONLY these verified database demand metrics (never invent any numbers):
- Target Season: ${season}
- Top Districts: ${byDistrict.slice(0, 4).map((d) => `${d.district} (score ${d.demandScore}, historical units ${d.orderUnits}, field signals ${d.fieldSignals}, predicted next month ${d.predictedNextMonthUnits} units)`).join('; ')}
- Top Categories: ${byCategory.map((c) => `${c.category}: ${c.historicalUnits} historical units, ${c.fieldSignals} field signals, predicted ${c.predictedNextMonthUnits}/mo`).join('; ')}
- High-Demand Products: ${highDemandProducts.slice(0, 4).map((p) => `${p.name} (${p.historicalUnits} sold, stock ${p.currentStock})`).join('; ')}

Write 2 concise, practical sentences for the Administrator explaining upcoming seasonal procurement priorities.`;
      const resp = await callGeminiWithResilience(
        ai,
        (model) => ({ model, contents: prompt }),
        9000
      );
      if (resp?.text && String(resp.text).trim().length > 20) {
        aiInsight = String(resp.text).trim();
      }
    } catch {
      // Deterministic SQL-grounded insight already prepared above
    }
  }

  return {
    season,
    summary: {
      totalOrders: orders.length,
      totalUnitsOrdered,
      totalFieldSignals,
      topDistrict: byDistrict[0]?.district || 'Mandya',
      topCategory: byCategory[0]?.category || 'Pesticides & Crop Protection',
      highDemandCount: highDemandProducts.filter((p) => p.demandScore >= 20).length,
    },
    byDistrict,
    byCategory,
    highDemandProducts,
    monthlyTrend: [...sortedMonths, ...projectedMonths],
    aiInsight,
  };
}

// ==========================================================
// 2. DIGITAL AGREEMENT SIGNING
// ==========================================================

export function getAgreementsBundle() {
  const companies = db.prepare(`
    SELECT pc.*,
           COALESCE(ROUND(AVG(CASE WHEN cpr.moderation_status != 'Hidden' THEN cpr.company_rating END), 1), 0) as overall_rating,
           COUNT(CASE WHEN cpr.moderation_status != 'Hidden' THEN cpr.id END) as total_reviews,
           COUNT(CASE WHEN cpr.moderation_status != 'Hidden' AND cpr.is_verified_purchase = 1 THEN cpr.id END) as verified_reviews_count
    FROM partner_companies pc
    LEFT JOIN company_product_reviews cpr ON cpr.company_id = pc.id
    GROUP BY pc.id
    ORDER BY pc.name ASC
  `).all() as any[];
  const agreements = db.prepare(`
    SELECT ca.*, pc.name as company_name, pc.brand_key, pc.contact_name, pc.contact_email, pc.phone as company_phone, pc.gstin
    FROM company_agreements ca
    JOIN partner_companies pc ON pc.id = ca.company_id
    ORDER BY ca.created_at DESC
  `).all() as any[];
  const history = db.prepare(`
    SELECT h.*, ca.agreement_number, pc.name as company_name
    FROM company_agreement_history h
    JOIN company_agreements ca ON ca.id = h.agreement_id
    JOIN partner_companies pc ON pc.id = ca.company_id
    ORDER BY h.created_at DESC
    LIMIT 100
  `).all() as any[];

  return { companies, agreements, history };
}

export function createCompanyAgreement(params: {
  companyId: string;
  agreementYear: number;
  annualFee: number;
  commissionPercent: number;
  referralFeePerOrder: number;
  termsSummary: string;
  effectiveFrom: string;
  effectiveTo: string;
  adminId: string;
  adminName: string;
}) {
  const company = db.prepare(`SELECT * FROM partner_companies WHERE id = ?`).get(params.companyId) as any;
  if (!company) {
    return { ok: false, error: 'COMPANY_NOT_FOUND', message: 'Selected partner company was not found.' };
  }

  const year = Math.max(2024, Math.min(2035, Math.round(Number(params.agreementYear) || new Date().getFullYear())));
  const annualFee = Math.max(0, Number(params.annualFee) || 0);
  const commissionPercent = Math.max(0, Math.min(40, Number(params.commissionPercent) || 0));
  const referralFee = Math.max(0, Number(params.referralFeePerOrder) || 0);
  const terms = String(params.termsSummary || '').trim() || `Annual AgriMitra marketplace partnership agreement for FY ${year}.`;
  const from = String(params.effectiveFrom || `${year}-01-01`).slice(0, 10);
  const to = String(params.effectiveTo || `${year}-12-31`).slice(0, 10);

  const countRow = db.prepare(`SELECT COUNT(*) as cnt FROM company_agreements`).get() as { cnt: number };
  const seq = String(countRow.cnt + 1).padStart(3, '0');
  const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
  const agreementNumber = `AGR-KA-${year}-${seq}-${suffix}`;
  const id = generateId('agr');

  db.prepare(`
    INSERT INTO company_agreements (
      id, company_id, agreement_year, agreement_number, annual_fee, commission_percent,
      referral_fee_per_order, terms_summary, status, effective_from, effective_to
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Draft', ?, ?)
  `).run(id, company.id, year, agreementNumber, annualFee, commissionPercent, referralFee, terms, from, to);

  db.prepare(`
    INSERT INTO company_agreement_history (id, agreement_id, event_type, actor, details)
    VALUES (?, ?, 'AGREEMENT_CREATED', ?, ?)
  `).run(
    generateId('agh'),
    id,
    params.adminName,
    `Created agreement ${agreementNumber} for ${company.name} (Annual Fee ₹${annualFee.toLocaleString('en-IN')}, Commission ${commissionPercent}%, Referral ₹${referralFee}).`
  );

  logEnterpriseAdminAction(
    params.adminId,
    'CREATE_AGREEMENT',
    'company_agreements',
    id,
    `Generated partnership agreement ${agreementNumber} for ${company.name}`
  );

  return { ok: true, id, agreementNumber };
}

export async function signCompanyAgreement(params: {
  agreementId: string;
  signerRole: 'admin' | 'company';
  signerName: string;
  signatureData: string;
  adminId: string;
}) {
  const existing = db.prepare(`
    SELECT ca.*, pc.name as company_name, pc.contact_email
    FROM company_agreements ca
    JOIN partner_companies pc ON pc.id = ca.company_id
    WHERE ca.id = ?
  `).get(params.agreementId) as any;

  if (!existing) {
    return { ok: false, error: 'AGREEMENT_NOT_FOUND', message: 'Agreement record not found.' };
  }
  if (existing.status === 'Terminated') {
    return { ok: false, error: 'AGREEMENT_TERMINATED', message: 'Terminated agreements cannot be signed.' };
  }

  const signerName = String(params.signerName || '').trim().slice(0, 120);
  const rawSig = String(params.signatureData || '').trim();
  if (!signerName || !rawSig) {
    return { ok: false, error: 'INVALID_SIGNATURE', message: 'Signer name and digital signature are required.' };
  }
  const isImageSig = rawSig.startsWith('data:image/png;base64,') || rawSig.startsWith('data:image/jpeg;base64,');
  if (isImageSig && rawSig.length > 450000) {
    return { ok: false, error: 'SIGNATURE_TOO_LARGE', message: 'Signature image exceeds maximum size.' };
  }
  const cleanSig = isImageSig ? rawSig : rawSig.slice(0, 180);
  const nowIso = new Date().toISOString();

  let adminSignedBy = existing.admin_signed_by;
  let adminSig = existing.admin_signature_data;
  let adminAt = existing.admin_signed_at;
  let compRep = existing.company_rep_name;
  let compSig = existing.company_signature_data;
  let compAt = existing.company_signed_at;

  if (params.signerRole === 'admin') {
    adminSignedBy = signerName;
    adminSig = cleanSig;
    adminAt = nowIso;
  } else {
    compRep = signerName;
    compSig = cleanSig;
    compAt = nowIso;
  }

  const nextStatus =
    adminAt && compAt
      ? 'Active'
      : adminAt
        ? 'Pending Company Signature'
        : 'Pending Admin Signature';

  db.prepare(`
    UPDATE company_agreements
    SET admin_signed_by = ?, admin_signature_data = ?, admin_signed_at = ?,
        company_rep_name = ?, company_signature_data = ?, company_signed_at = ?,
        status = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(adminSignedBy, adminSig, adminAt, compRep, compSig, compAt, nextStatus, existing.id);

  const eventType = params.signerRole === 'admin' ? 'ADMIN_SIGNED' : 'COMPANY_SIGNED';
  db.prepare(`
    INSERT INTO company_agreement_history (id, agreement_id, event_type, actor, details)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    generateId('agh'),
    existing.id,
    eventType,
    signerName,
    `${params.signerRole === 'admin' ? 'Administrator' : 'Company Representative'} digitally signed agreement ${existing.agreement_number}. Status updated to "${nextStatus}".`
  );

  logEnterpriseAdminAction(
    params.adminId,
    eventType,
    'company_agreements',
    existing.id,
    `${signerName} signed ${existing.agreement_number} (${nextStatus})`
  );

  await dispatchN8nNotification({
    eventType: nextStatus === 'Active' ? 'agreement.activated' : 'agreement.signature_recorded',
    targetCompanyId: existing.company_id,
    payload: {
      agreementId: existing.id,
      agreementNumber: existing.agreement_number,
      companyName: existing.company_name,
      contactEmail: existing.contact_email,
      status: nextStatus,
      signedBy: signerName,
      signerRole: params.signerRole,
    },
  });

  return { ok: true, status: nextStatus };
}

export function updateAgreementStatus(params: {
  agreementId: string;
  status: 'Draft' | 'Pending Company Signature' | 'Pending Admin Signature' | 'Active' | 'Expired' | 'Terminated';
  reason?: string;
  adminId: string;
  adminName: string;
}) {
  const existing = db.prepare(`SELECT * FROM company_agreements WHERE id = ?`).get(params.agreementId) as any;
  if (!existing) return { ok: false, error: 'NOT_FOUND', message: 'Agreement not found.' };

  db.prepare(`UPDATE company_agreements SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(
    params.status,
    params.agreementId
  );

  db.prepare(`
    INSERT INTO company_agreement_history (id, agreement_id, event_type, actor, details)
    VALUES (?, ?, 'STATUS_UPDATED', ?, ?)
  `).run(
    generateId('agh'),
    params.agreementId,
    params.adminName,
    `Status changed from "${existing.status}" to "${params.status}". ${params.reason || ''}`.trim()
  );

  logEnterpriseAdminAction(
    params.adminId,
    'UPDATE_AGREEMENT_STATUS',
    'company_agreements',
    params.agreementId,
    `Changed ${existing.agreement_number} status to ${params.status}`
  );

  return { ok: true };
}

// ==========================================================
// 3. PRODUCT EXPIRY & STOCK INTELLIGENCE
// ==========================================================

export function getProductExpiryStockIntelligence(langInput: unknown = 'en') {
  const lang = normalizeLanguage(langInput, 'en');
  const catalogById = new Map(AGRI_PRODUCTS_CATALOGUE.map((p) => [p.id, p]));
  const rows = db.prepare(`
    SELECT pi.*, pc.name as company_name, pc.contact_name, pc.contact_email, pc.phone as company_phone
    FROM product_inventory pi
    JOIN partner_companies pc ON pc.id = pi.company_id
    ORDER BY pi.updated_at DESC
  `).all() as any[];

  const nowMs = Date.now();
  const products = rows.map((r) => {
    const catalog = catalogById.get(r.product_id);
    let daysUntilExpiry: number | null = null;
    let expiryState: 'Expired' | 'Expiring Soon' | 'Healthy' | 'Non-Perishable' = 'Non-Perishable';

    if (r.expiry_date) {
      const expMs = new Date(r.expiry_date + 'T23:59:59Z').getTime();
      daysUntilExpiry = Math.ceil((expMs - nowMs) / 86400000);
      if (daysUntilExpiry < 0) expiryState = 'Expired';
      else if (daysUntilExpiry <= 30) expiryState = 'Expiring Soon';
      else expiryState = 'Healthy';
    }

    const isLowStock = r.stock_quantity > 0 && r.stock_quantity <= r.reorder_threshold;
    const isUnavailable = r.stock_quantity === 0 || r.availability_status === 'Out of Stock' || r.availability_status === 'Unavailable';

    const alertLevel: 'Critical' | 'Warning' | 'Normal' =
      expiryState === 'Expired' || isUnavailable || r.listing_status === 'Disabled'
        ? 'Critical'
        : expiryState === 'Expiring Soon' || isLowStock || r.listing_status === 'Flagged'
          ? 'Warning'
          : 'Normal';

    return {
      productId: r.product_id,
      productName: catalog ? getLocalizedProductName(catalog, lang) : r.product_id,
      englishName: catalog ? getLocalizedProductName(catalog, 'en') : r.product_id,
      category: catalog?.category || 'Input',
      brand: catalog?.brand || r.company_name,
      sellerPortal: catalog?.sellerPortal || r.company_name,
      companyId: r.company_id,
      companyName: r.company_name,
      contactEmail: r.contact_email,
      sku: r.sku,
      unitPrice: r.unit_price,
      stockQuantity: r.stock_quantity,
      reorderThreshold: r.reorder_threshold,
      batchNumber: r.batch_number,
      expiryDate: r.expiry_date,
      daysUntilExpiry,
      expiryState,
      availabilityStatus: r.availability_status,
      listingStatus: r.listing_status,
      adminFlagReason: r.admin_flag_reason || '',
      lastCompanyNotifiedAt: r.last_company_notified_at,
      isLowStock,
      isUnavailable,
      alertLevel,
    };
  });

  const summary = {
    totalCatalogProducts: products.length,
    lowStockCount: products.filter((p) => p.isLowStock).length,
    outOfStockOrUnavailableCount: products.filter((p) => p.isUnavailable).length,
    expiringSoonCount: products.filter((p) => p.expiryState === 'Expiring Soon').length,
    expiredCount: products.filter((p) => p.expiryState === 'Expired').length,
    flaggedOrDisabledCount: products.filter((p) => p.listingStatus !== 'Active').length,
  };

  const companies = db.prepare(`SELECT id, name, contact_email, phone FROM partner_companies ORDER BY name ASC`).all();
  const webhookEvents = db.prepare(`
    SELECT n.*, pc.name as company_name
    FROM n8n_webhook_events n
    LEFT JOIN partner_companies pc ON pc.id = n.target_company_id
    ORDER BY n.created_at DESC
    LIMIT 25
  `).all();

  return { summary, products, companies, webhookEvents };
}

export function updateProductStockControl(params: {
  productId: string;
  stockQuantity?: number;
  reorderThreshold?: number;
  batchNumber?: string;
  expiryDate?: string | null;
  availabilityStatus?: 'Available' | 'Low Stock' | 'Out of Stock' | 'Unavailable';
  listingStatus?: 'Active' | 'Flagged' | 'Disabled';
  adminFlagReason?: string;
  adminId: string;
}) {
  const existing = db.prepare(`SELECT * FROM product_inventory WHERE product_id = ?`).get(params.productId) as any;
  if (!existing) {
    return { ok: false, error: 'PRODUCT_NOT_FOUND', message: 'Product inventory record not found.' };
  }

  const nextQty = params.stockQuantity !== undefined ? Math.max(0, Math.round(Number(params.stockQuantity))) : existing.stock_quantity;
  const nextThresh = params.reorderThreshold !== undefined ? Math.max(1, Math.round(Number(params.reorderThreshold))) : existing.reorder_threshold;
  const nextBatch = params.batchNumber !== undefined ? String(params.batchNumber).trim().slice(0, 40) : existing.batch_number;
  const nextExp = params.expiryDate !== undefined ? (params.expiryDate ? String(params.expiryDate).slice(0, 10) : null) : existing.expiry_date;

  let nextAvail = params.availabilityStatus || existing.availability_status;
  if (params.availabilityStatus === undefined && params.stockQuantity !== undefined) {
    if (nextQty === 0) nextAvail = 'Out of Stock';
    else if (nextQty <= nextThresh) nextAvail = 'Low Stock';
    else nextAvail = 'Available';
  }

  const nextList = params.listingStatus || existing.listing_status;
  const nextReason = params.adminFlagReason !== undefined ? String(params.adminFlagReason).trim().slice(0, 240) : existing.admin_flag_reason;

  db.prepare(`
    UPDATE product_inventory
    SET stock_quantity = ?, reorder_threshold = ?, batch_number = ?, expiry_date = ?,
        availability_status = ?, listing_status = ?, admin_flag_reason = ?, updated_at = datetime('now')
    WHERE product_id = ?
  `).run(nextQty, nextThresh, nextBatch, nextExp, nextAvail, nextList, nextReason, params.productId);

  logEnterpriseAdminAction(
    params.adminId,
    'UPDATE_INVENTORY',
    'product_inventory',
    params.productId,
    `Updated ${params.productId}: qty=${nextQty}, availability=${nextAvail}, listing=${nextList}${nextReason ? ` (${nextReason})` : ''}`
  );

  return { ok: true };
}

export async function notifyCompanyStockAlert(params: {
  productId: string;
  customNote?: string;
  adminId: string;
}) {
  const row = db.prepare(`
    SELECT pi.*, pc.name as company_name, pc.contact_email, pc.contact_name
    FROM product_inventory pi
    JOIN partner_companies pc ON pc.id = pi.company_id
    WHERE pi.product_id = ?
  `).get(params.productId) as any;

  if (!row) return { ok: false, error: 'PRODUCT_NOT_FOUND', message: 'Product inventory record not found.' };

  const prod = AGRI_PRODUCTS_CATALOGUE.find((p) => p.id === row.product_id);
  const productName = prod ? getLocalizedProductName(prod, 'en') : row.product_id;

  db.prepare(`UPDATE product_inventory SET last_company_notified_at = datetime('now') WHERE product_id = ?`).run(row.product_id);

  const eventResult = await dispatchN8nNotification({
    eventType: 'inventory.expiry_or_stock_alert',
    targetCompanyId: row.company_id,
    adminId: params.adminId,
    payload: {
      companyId: row.company_id,
      companyName: row.company_name,
      contactName: row.contact_name,
      contactEmail: row.contact_email,
      productId: row.product_id,
      productName,
      sku: row.sku,
      batchNumber: row.batch_number,
      stockQuantity: row.stock_quantity,
      reorderThreshold: row.reorder_threshold,
      expiryDate: row.expiry_date,
      availabilityStatus: row.availability_status,
      listingStatus: row.listing_status,
      adminNote: params.customNote || row.admin_flag_reason || 'Immediate restock or fresh batch verification requested by AgriMitra State Admin.',
    },
  });

  logEnterpriseAdminAction(
    params.adminId,
    'NOTIFY_COMPANY',
    'product_inventory',
    row.product_id,
    `Dispatched stock/expiry notice to ${row.company_name} for ${productName} (${eventResult.deliveryStatus})`
  );

  return { ok: true, n8nEvent: eventResult };
}

// ==========================================================
// 4. AI REVENUE FORECASTING
// ==========================================================

export async function getRevenueForecastIntelligence() {
  const agreements = db.prepare(`
    SELECT ca.*, pc.name as company_name
    FROM company_agreements ca
    JOIN partner_companies pc ON pc.id = ca.company_id
  `).all() as any[];

  const orders = db.prepare(`
    SELECT mo.*, pc.name as company_name
    FROM marketplace_orders mo
    JOIN partner_companies pc ON pc.id = mo.company_id
    WHERE mo.payment_status = 'Completed' AND mo.order_status != 'Cancelled'
  `).all() as any[];

  const activeAgreements = agreements.filter((a) => a.status === 'Active');
  const pendingAgreements = agreements.filter(
    (a) => a.status === 'Pending Company Signature' || a.status === 'Pending Admin Signature'
  );

  const activeAnnualFeesTotal = activeAgreements.reduce((s, a) => s + Number(a.annual_fee || 0), 0);
  const pipelineAnnualFeesTotal = pendingAgreements.reduce((s, a) => s + Number(a.annual_fee || 0), 0);
  const monthlyFeeRecognition = Math.round(activeAnnualFeesTotal / 12);

  const totalCompletedGrossGmv = orders.reduce((s, o) => s + Number(o.gross_amount || 0), 0);
  const totalOrderCommissions = orders.reduce((s, o) => s + Number(o.commission_amount || 0), 0);
  const totalQualifyingReferralFees = orders.reduce((s, o) => s + Number(o.qualifying_referral_fee || 0), 0);
  const realizedPlatformRevenue = activeAnnualFeesTotal + totalOrderCommissions + totalQualifyingReferralFees;

  // Group historical monthly revenue
  const monthlyMap = new Map<string, { commissions: number; referrals: number; orders: number; gross: number }>();
  for (const o of orders) {
    const mk = String(o.order_date).slice(0, 7);
    const cur = monthlyMap.get(mk) || { commissions: 0, referrals: 0, orders: 0, gross: 0 };
    cur.commissions += Number(o.commission_amount || 0);
    cur.referrals += Number(o.qualifying_referral_fee || 0);
    cur.gross += Number(o.gross_amount || 0);
    cur.orders += 1;
    monthlyMap.set(mk, cur);
  }

  const historicalMonths = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, v]) => {
      const actualRevenue = Math.round(monthlyFeeRecognition + v.commissions + v.referrals);
      // Historical baseline prediction model from active fee run-rate + average order stream
      return {
        month,
        commissions: Math.round(v.commissions),
        referralFees: Math.round(v.referrals),
        annualFeeShare: monthlyFeeRecognition,
        actualRevenue,
        orders: v.orders,
        grossGmv: Math.round(v.gross),
      };
    });

  const avgVariableMonthly =
    historicalMonths.length > 0
      ? historicalMonths.reduce((s, m) => s + m.commissions + m.referralFees, 0) / historicalMonths.length
      : 0;
  const trailingMonthlyActualAvg = monthlyFeeRecognition + avgVariableMonthly;

  const monthlyComparison = historicalMonths.map((m, idx) => {
    const ramp = 0.9 + idx * 0.04;
    const predictedBaseline = Math.round(monthlyFeeRecognition + avgVariableMonthly * ramp);
    return {
      ...m,
      predictedRevenue: predictedBaseline,
      variancePercent: predictedBaseline > 0 ? Math.round(((m.actualRevenue - predictedBaseline) / predictedBaseline) * 100) : 0,
    };
  });

  // Forecast next 6 months + Full-Year 12-month projections
  const nextSixMonths: Array<{
    month: string;
    expected: number;
    optimistic: number;
    conservative: number;
  }> = [];

  let yearlyExpected = 0;
  let yearlyOptimistic = 0;
  let yearlyConservative = 0;

  for (let i = 1; i <= 12; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() + i);
    const label = d.toISOString().slice(0, 7);
    const expectedMonth = Math.round(
      monthlyFeeRecognition + Math.round(pipelineAnnualFeesTotal * 0.5) / 12 + avgVariableMonthly * (1 + i * 0.035)
    );
    const optimisticMonth = Math.round(
      monthlyFeeRecognition + pipelineAnnualFeesTotal / 12 + avgVariableMonthly * (1.2 + i * 0.055)
    );
    const conservativeMonth = Math.round(
      monthlyFeeRecognition + avgVariableMonthly * (0.85 + i * 0.01)
    );

    yearlyExpected += expectedMonth;
    yearlyOptimistic += optimisticMonth;
    yearlyConservative += conservativeMonth;

    if (i <= 6) {
      nextSixMonths.push({
        month: label,
        expected: expectedMonth,
        optimistic: optimisticMonth,
        conservative: conservativeMonth,
      });
    }
  }

  // Revenue by Partner Company
  const companyMap = new Map<string, { companyName: string; annualFee: number; commissions: number; referralFees: number; orders: number }>();
  for (const a of activeAgreements) {
    const cur = companyMap.get(a.company_id) || {
      companyName: a.company_name,
      annualFee: 0,
      commissions: 0,
      referralFees: 0,
      orders: 0,
    };
    cur.annualFee += Number(a.annual_fee || 0);
    companyMap.set(a.company_id, cur);
  }
  for (const o of orders) {
    const cur = companyMap.get(o.company_id) || {
      companyName: o.company_name,
      annualFee: 0,
      commissions: 0,
      referralFees: 0,
      orders: 0,
    };
    cur.commissions += Number(o.commission_amount || 0);
    cur.referralFees += Number(o.qualifying_referral_fee || 0);
    cur.orders += 1;
    companyMap.set(o.company_id, cur);
  }

  const byCompany = Array.from(companyMap.values())
    .map((c) => ({
      ...c,
      totalContribution: Math.round(c.annualFee + c.commissions + c.referralFees),
    }))
    .sort((a, b) => b.totalContribution - a.totalContribution);

  const assumptions = [
    `${activeAgreements.length} Active annual company agreements contribute ₹${activeAnnualFeesTotal.toLocaleString('en-IN')}/year (₹${monthlyFeeRecognition.toLocaleString('en-IN')}/month prorated).`,
    `${pendingAgreements.length} pending-signature agreements hold ₹${pipelineAnnualFeesTotal.toLocaleString('en-IN')}/year potential fee pipeline (50% conversion in Expected, 100% in Optimistic, 0% in Conservative).`,
    `${orders.length} completed marketplace orders generated ₹${Math.round(totalOrderCommissions).toLocaleString('en-IN')} in commissions and ₹${Math.round(totalQualifyingReferralFees).toLocaleString('en-IN')} in qualifying referral fees (avg variable ₹${Math.round(avgVariableMonthly).toLocaleString('en-IN')}/mo).`,
    `Expected scenario applies +3.5%/mo seasonal demand growth; Optimistic adds full pipeline onboarding +5.5%/mo order growth; Conservative models 85% baseline variable volume (+1%/mo).`,
  ];

  let aiForecastSummary = `Based on ₹${realizedPlatformRevenue.toLocaleString('en-IN')} realized revenue across ${activeAgreements.length} active partnerships and ${orders.length} completed orders, next 12-month platform revenue is projected at ₹${yearlyExpected.toLocaleString('en-IN')} (Expected), ₹${yearlyOptimistic.toLocaleString('en-IN')} (Optimistic), and ₹${yearlyConservative.toLocaleString('en-IN')} (Conservative).`;

  const ai = getAiClient();
  if (ai) {
    try {
      const prompt = `You are AgriMitra CFO financial analyst.
Explain ONLY these verified revenue figures (never invent any additional numbers):
- Active Annual Partnership Fees: ₹${activeAnnualFeesTotal} (${activeAgreements.length} active agreements)
- Pending Signature Fee Pipeline: ₹${pipelineAnnualFeesTotal} (${pendingAgreements.length} pending agreements)
- Completed Orders: ${orders.length}, Gross GMV: ₹${Math.round(totalCompletedGrossGmv)}, Product Commissions: ₹${Math.round(totalOrderCommissions)}, Qualifying Referral Fees: ₹${Math.round(totalQualifyingReferralFees)}
- Trailing Monthly Run-Rate: ₹${Math.round(trailingMonthlyActualAvg)}/mo
- 12-Month Projections -> Expected: ₹${yearlyExpected}, Optimistic: ₹${yearlyOptimistic}, Conservative: ₹${yearlyConservative}

Write 2-3 clear executive sentences summarizing revenue mix, variance drivers, and key milestone to hit the Optimistic forecast.`;
      const resp = await callGeminiWithResilience(ai, (model) => ({ model, contents: prompt }), 9000);
      if (resp?.text && String(resp.text).trim().length > 25) {
        aiForecastSummary = String(resp.text).trim();
      }
    } catch {
      // Deterministic SQL-exact summary already prepared
    }
  }

  return {
    summary: {
      activeAgreementsCount: activeAgreements.length,
      activeAnnualFeesTotal,
      pendingAnnualFeesPipeline: pipelineAnnualFeesTotal,
      completedOrdersCount: orders.length,
      totalCompletedGrossGmv: Math.round(totalCompletedGrossGmv),
      totalOrderCommissions: Math.round(totalOrderCommissions),
      totalQualifyingReferralFees: Math.round(totalQualifyingReferralFees),
      realizedPlatformRevenue: Math.round(realizedPlatformRevenue),
      monthlyExpectedAvg: nextSixMonths[0]?.expected || Math.round(trailingMonthlyActualAvg),
      yearlyExpected,
      yearlyOptimistic,
      yearlyConservative,
    },
    monthlyComparison,
    nextSixMonths,
    byCompany,
    assumptions,
    aiForecastSummary,
  };
}

// ==========================================================
// 5. ADMIN AI BUSINESS ASSISTANT (STRICT DB GROUNDING)
// ==========================================================

export async function askAdminBusinessAssistant(params: {
  question: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  lang?: unknown;
}) {
  const question = String(params.question || '').trim();
  const lang = normalizeLanguage(params.lang, 'en');
  if (!question) {
    return {
      answer: 'Please enter a business question about revenue, commissions, company agreements, product demand, or inventory.',
      chartType: 'none' as const,
      chartTitle: '',
      chartData: [] as Array<{ label: string; value: number }>,
      highlights: [] as string[],
      groundedSource: 'Live SQLite Database',
    };
  }

  // Gather exact verified DB state across every Admin domain
  const farmersCount = (db.prepare(`SELECT COUNT(*) as c FROM user_roles WHERE role='farmer'`).get() as any)?.c || 0;
  const activeFarmersCount = (
    db.prepare(`SELECT COUNT(*) as c FROM profiles p JOIN user_roles ur ON ur.user_id=p.id WHERE ur.role='farmer' AND p.account_status='active'`).get() as any
  )?.c || 0;

  const agreements = db.prepare(`
    SELECT ca.agreement_number, ca.status, ca.annual_fee, ca.commission_percent, ca.referral_fee_per_order,
           ca.admin_signed_at, ca.company_signed_at, pc.name as company_name
    FROM company_agreements ca
    JOIN partner_companies pc ON pc.id = ca.company_id
    ORDER BY ca.annual_fee DESC
  `).all() as any[];

  const orders = db.prepare(`
    SELECT mo.*, pc.name as company_name
    FROM marketplace_orders mo
    JOIN partner_companies pc ON pc.id = mo.company_id
    WHERE mo.order_status != 'Cancelled'
  `).all() as any[];

  const invData = getProductExpiryStockIntelligence('en');
  const revData = await getRevenueForecastIntelligence();

  // Compute product order aggregates
  const catalogById = new Map(AGRI_PRODUCTS_CATALOGUE.map((p) => [p.id, p]));
  const productRevMap = new Map<string, { name: string; units: number; gross: number; commission: number }>();
  const districtOrderMap = new Map<string, { units: number; gross: number }>();
  for (const o of orders) {
    const prod = catalogById.get(o.product_id);
    const name = prod ? getLocalizedProductName(prod, 'en') : o.product_id;
    const cur = productRevMap.get(o.product_id) || { name, units: 0, gross: 0, commission: 0 };
    cur.units += Number(o.quantity || 0);
    cur.gross += Number(o.gross_amount || 0);
    cur.commission += Number(o.commission_amount || 0);
    productRevMap.set(o.product_id, cur);

    const dCur = districtOrderMap.get(o.district) || { units: 0, gross: 0 };
    dCur.units += Number(o.quantity || 0);
    dCur.gross += Number(o.gross_amount || 0);
    districtOrderMap.set(o.district, dCur);
  }

  const topProducts = Array.from(productRevMap.values()).sort((a, b) => b.units - a.units).slice(0, 6);
  const topDistricts = Array.from(districtOrderMap.entries())
    .map(([district, v]) => ({ district, ...v }))
    .sort((a, b) => b.gross - a.gross);

  const verifiedSnapshot = {
    farmers: { total: farmersCount, active: activeFarmersCount },
    agreements: agreements.map((a) => ({
      number: a.agreement_number,
      company: a.company_name,
      status: a.status,
      annualFeeINR: a.annual_fee,
      commissionPercent: a.commission_percent,
      referralFeeINR: a.referral_fee_per_order,
    })),
    revenueSummary: revData.summary,
    revenueByCompany: revData.byCompany,
    monthlyRevenue: revData.monthlyComparison,
    topProductsSold: topProducts,
    topDistrictOrders: topDistricts,
    inventoryAlertsSummary: invData.summary,
    expiredProducts: invData.products.filter((p) => p.expiryState === 'Expired').map((p) => ({ name: p.englishName, company: p.companyName, batch: p.batchNumber, expiryDate: p.expiryDate, listingStatus: p.listingStatus })),
    expiringSoonProducts: invData.products.filter((p) => p.expiryState === 'Expiring Soon').map((p) => ({ name: p.englishName, company: p.companyName, daysLeft: p.daysUntilExpiry })),
    lowStockProducts: invData.products.filter((p) => p.isLowStock).map((p) => ({ name: p.englishName, stock: p.stockQuantity, threshold: p.reorderThreshold })),
  };

  const ai = getAiClient();
  if (ai) {
    try {
      const systemInstruction = `You are AgriMitra Admin AI Business Assistant.
CRITICAL INTEGRITY RULES:
1. NEVER invent, guess, or fabricate ANY numbers, rupee amounts, order counts, companies, or dates. Use ONLY the verified database JSON below.
2. If the admin asks about something not present in the database JSON, state clearly what is recorded and that no additional figure exists in the database.
3. Always format Indian currency with ₹ when referring to INR values.
4. When the question can be visualized, provide a clean chartData array (max 8 items) with numeric values strictly copied from the verified JSON.
5. Preferred response language code: ${lang} (use clear executive English unless another language is clearly requested by the question).

VERIFIED DATABASE SNAPSHOT:
${JSON.stringify(verifiedSnapshot)}`;

      const contents: any[] = [];
      for (const h of (params.history || []).slice(-4)) {
        if (h.text?.trim()) {
          contents.push({
            role: h.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: h.text.trim() }],
          });
        }
      }
      contents.push({
        role: 'user',
        parts: [
          {
            text: `${question}

Return STRICT JSON:
{
  "answer": "Clear executive response grounded strictly in the verified database JSON",
  "chartType": "bar" | "line" | "pie" | "none",
  "chartTitle": "Short descriptive chart title or empty string",
  "chartData": [{"label": "Label", "value": 123}],
  "highlights": ["Verified metric 1", "Verified metric 2", "Verified metric 3"]
}`,
          },
        ],
      });

      const response = await callGeminiWithResilience(
        ai,
        (model) => ({
          model,
          contents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
          },
        }),
        14000
      );

      const parsed = cleanJsonResponse(response.text);
      if (parsed?.answer) {
        return {
          answer: String(parsed.answer),
          chartType: ['bar', 'line', 'pie', 'none'].includes(parsed.chartType) ? parsed.chartType : 'none',
          chartTitle: String(parsed.chartTitle || ''),
          chartData: Array.isArray(parsed.chartData)
            ? parsed.chartData
                .map((d: any) => ({ label: String(d?.label || ''), value: Math.round(Number(d?.value || 0)) }))
                .filter((d: any) => d.label && Number.isFinite(d.value))
            : [],
          highlights: Array.isArray(parsed.highlights) ? parsed.highlights.map(String).slice(0, 4) : [],
          groundedSource: 'Gemini AI + Live SQLite Database',
        };
      }
    } catch {
      // Fall through to deterministic SQL assistant so Admin always receives accurate DB answers
    }
  }

  // Deterministic SQL-exact Business Assistant fallback
  const q = question.toLowerCase();
  if (/expir|stock|inventory|batch|low|unavail/.test(q)) {
    const expiredNames = verifiedSnapshot.expiredProducts.map((p) => `${p.name} (${p.expiryDate})`).join(', ') || 'None';
    const lowNames = verifiedSnapshot.lowStockProducts.map((p) => `${p.name} (${p.stock}/${p.threshold})`).join(', ') || 'None';
    return {
      answer: `Inventory Intelligence currently tracks ${invData.summary.totalCatalogProducts} catalog products: ${invData.summary.expiredCount} expired (${expiredNames}), ${invData.summary.expiringSoonCount} expiring within 30 days, ${invData.summary.lowStockCount} low-stock (${lowNames}), and ${invData.summary.outOfStockOrUnavailableCount} out-of-stock/unavailable items.`,
      chartType: 'bar' as const,
      chartTitle: 'Inventory Risk Summary (Live Counts)',
      chartData: [
        { label: 'Low Stock', value: invData.summary.lowStockCount },
        { label: 'Expiring <=30d', value: invData.summary.expiringSoonCount },
        { label: 'Expired', value: invData.summary.expiredCount },
        { label: 'Unavailable/OOS', value: invData.summary.outOfStockOrUnavailableCount },
        { label: 'Flagged/Disabled', value: invData.summary.flaggedOrDisabledCount },
      ],
      highlights: [
        `Expired: ${invData.summary.expiredCount}`,
        `Expiring Soon: ${invData.summary.expiringSoonCount}`,
        `Low Stock: ${invData.summary.lowStockCount}`,
      ],
      groundedSource: 'Live SQLite Inventory Query',
    };
  }

  if (/agreement|contract|sign|partner|pending/.test(q)) {
    const activeList = agreements.filter((a) => a.status === 'Active');
    const pendingList = agreements.filter((a) => String(a.status).includes('Pending'));
    return {
      answer: `There are ${agreements.length} total company agreements recorded: ${activeList.length} Active (₹${revData.summary.activeAnnualFeesTotal.toLocaleString('en-IN')} total annual fees), ${pendingList.length} pending signature (₹${revData.summary.pendingAnnualFeesPipeline.toLocaleString('en-IN')} pipeline: ${pendingList.map((a) => `${a.company_name} [${a.status}]`).join(', ') || 'None'}).`,
      chartType: 'bar' as const,
      chartTitle: 'Annual Partnership Fee by Agreement (₹)',
      chartData: agreements.map((a) => ({ label: a.company_name.split(' ').slice(0, 2).join(' '), value: Math.round(a.annual_fee) })),
      highlights: [
        `Active Agreements: ${activeList.length}`,
        `Pending Signatures: ${pendingList.length}`,
        `Active Annual Fees: ₹${revData.summary.activeAnnualFeesTotal.toLocaleString('en-IN')}`,
      ],
      groundedSource: 'Live SQLite Agreements Query',
    };
  }

  if (/demand|district|regional|product|seed|pesticide|fertilizer|top/.test(q)) {
    return {
      answer: `Across ${orders.length} recorded orders, top-ordered products are ${topProducts.slice(0, 3).map((p) => `${p.name} (${p.units} units, ₹${p.gross.toLocaleString('en-IN')})`).join('; ')}. Leading districts by gross order value: ${topDistricts.slice(0, 3).map((d) => `${d.district} (₹${d.gross.toLocaleString('en-IN')})`).join(', ')}.`,
      chartType: 'bar' as const,
      chartTitle: 'District Order Gross Value (₹)',
      chartData: topDistricts.map((d) => ({ label: d.district, value: Math.round(d.gross) })),
      highlights: [
        `Top Product: ${topProducts[0]?.name || 'N/A'}`,
        `Top District: ${topDistricts[0]?.district || 'N/A'}`,
        `Total Completed Orders: ${orders.length}`,
      ],
      groundedSource: 'Live SQLite Orders & Demand Query',
    };
  }

  // Default: comprehensive revenue, commissions & referral summary
  return {
    answer: `Realized platform revenue totals ₹${revData.summary.realizedPlatformRevenue.toLocaleString('en-IN')}, comprising ₹${revData.summary.activeAnnualFeesTotal.toLocaleString('en-IN')} in active annual partnership fees (${revData.summary.activeAgreementsCount} agreements), ₹${revData.summary.totalOrderCommissions.toLocaleString('en-IN')} in product commissions across ${revData.summary.completedOrdersCount} completed orders (GMV ₹${revData.summary.totalCompletedGrossGmv.toLocaleString('en-IN')}), and ₹${revData.summary.totalQualifyingReferralFees.toLocaleString('en-IN')} in qualifying referral fees. Expected 12-month forecast is ₹${revData.summary.yearlyExpected.toLocaleString('en-IN')}.`,
    chartType: 'bar' as const,
    chartTitle: 'Total Revenue Contribution by Partner Company (₹)',
    chartData: revData.byCompany.map((c) => ({
      label: c.companyName.split(' ').slice(0, 2).join(' '),
      value: c.totalContribution,
    })),
    highlights: [
      `Annual Fees (Active): ₹${revData.summary.activeAnnualFeesTotal.toLocaleString('en-IN')}`,
      `Order Commissions: ₹${revData.summary.totalOrderCommissions.toLocaleString('en-IN')}`,
      `Referral Fees: ₹${revData.summary.totalQualifyingReferralFees.toLocaleString('en-IN')}`,
    ],
    groundedSource: 'Live SQLite Financial Query',
  };
}
