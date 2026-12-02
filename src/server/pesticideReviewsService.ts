import { db, generateId } from './db.ts';
import { AGRI_PRODUCTS_CATALOGUE, getLocalizedProductName } from '../data/agriProducts.ts';
import { normalizeLanguage } from '../i18n/languages.ts';

export const PESTICIDE_CATEGORIES = ['Pesticide', 'Insecticide', 'Herbicide', 'Fungicide'];

export const ALLOWED_PROBLEM_TYPES = [
  'Pest attack',
  'Fungal disease',
  'Bacterial disease',
  'Leaf damage',
  'Insect infestation',
  'Nutrient deficiency',
  'Weed problem',
  'Other',
] as const;

export const ALLOWED_HELPFULNESS = [
  'Very helpful',
  'Helpful',
  'Partially helpful',
  'Not helpful',
  'Unable to determine',
] as const;

export const ALLOWED_RECOMMENDATIONS = ['Yes', 'Maybe', 'No'] as const;

export const COMMON_CROPS = [
  'Tomato',
  'Paddy',
  'Ragi',
  'Maize',
  'Cotton',
  'Chilli',
  'Sugarcane',
  'Wheat',
  'Onion',
  'Potato',
  'Groundnut',
  'Other',
];

function validateStar(val: unknown): number | null {
  const num = Number(val);
  if (!Number.isInteger(num) || num < 1 || num > 5) return null;
  return num;
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function getFarmerPesticideReviewableOrders(farmerId: string, langInput: unknown = 'en') {
  const lang = normalizeLanguage(langInput, 'en');
  const catalogById = new Map(AGRI_PRODUCTS_CATALOGUE.map((p) => [p.id, p]));

  const orders = db
    .prepare(
      `
      SELECT mo.id, mo.product_id, mo.company_id, mo.district, mo.quantity, mo.unit_price,
             mo.gross_amount, mo.order_status, mo.order_date,
             pc.name as company_name, pc.brand_key,
             pr.id as review_id, pr.crop_name, pr.problem_type, pr.disease_pest_name,
             pr.quality_rating, pr.effectiveness_rating, pr.packaging_rating, pr.satisfaction_rating,
             pr.helpfulness, pr.recommend_problem, pr.feedback_text, pr.photo_url, pr.created_at as reviewed_at
      FROM marketplace_orders mo
      JOIN partner_companies pc ON pc.id = mo.company_id
      LEFT JOIN pesticide_problem_reviews pr
        ON pr.order_id = mo.id
       AND pr.farmer_id = mo.farmer_id
       AND pr.product_id = mo.product_id
      WHERE mo.farmer_id = ?
      ORDER BY mo.order_date DESC, mo.created_at DESC
    `
    )
    .all(farmerId) as any[];

  const formattedOrders = orders.map((o) => {
    const prod = catalogById.get(o.product_id);
    const isPesticide = prod ? PESTICIDE_CATEGORIES.includes(prod.category) : false;
    const isDelivered = o.order_status === 'Delivered';

    return {
      orderId: o.id,
      productId: o.product_id,
      productName: prod ? getLocalizedProductName(prod, lang) : o.product_id,
      productCategory: prod?.category || 'Input',
      isPesticide,
      companyId: o.company_id,
      companyName: o.company_name,
      district: o.district,
      quantity: o.quantity,
      grossAmount: o.gross_amount,
      orderStatus: o.order_status,
      isDelivered,
      canWritePesticideReview: isDelivered && isPesticide && !o.review_id,
      orderDate: o.order_date,
      alreadyReviewed: Boolean(o.review_id),
      existingReview: o.review_id
        ? {
            id: o.review_id,
            cropName: o.crop_name,
            problemType: o.problem_type,
            diseasePestName: o.disease_pest_name,
            qualityRating: o.quality_rating,
            effectivenessRating: o.effectiveness_rating,
            packagingRating: o.packaging_rating,
            satisfactionRating: o.satisfaction_rating,
            helpfulness: o.helpfulness,
            recommendProblem: o.recommend_problem,
            feedbackText: o.feedback_text,
            photoUrl: o.photo_url,
            reviewedAt: o.reviewed_at,
          }
        : null,
    };
  });

  const myPesticideReviews = db
    .prepare(
      `
      SELECT pr.*, pc.name as company_name
      FROM pesticide_problem_reviews pr
      JOIN partner_companies pc ON pc.id = pr.company_id
      WHERE pr.farmer_id = ?
      ORDER BY pr.created_at DESC
    `
    )
    .all(farmerId)
    .map((r: any) => {
      const prod = catalogById.get(r.product_id);
      return {
        ...r,
        product_name: prod ? getLocalizedProductName(prod, lang) : r.product_id,
      };
    });

  return {
    orders: formattedOrders,
    pesticideOrders: formattedOrders.filter((o) => o.isPesticide && o.isDelivered),
    myPesticideReviews,
    problemTypes: ALLOWED_PROBLEM_TYPES,
    helpfulnessOptions: ALLOWED_HELPFULNESS,
    recommendationOptions: ALLOWED_RECOMMENDATIONS,
    commonCrops: COMMON_CROPS,
  };
}

export function submitPesticideProblemReview(params: {
  farmerId: string;
  orderId: string;
  cropName: string;
  problemType: string;
  diseasePestName: string;
  symptomsObserved: string;
  usedForProblem: boolean;
  usageDuration: string;
  followedInstructions: boolean;
  changesObserved: string;
  qualityRating: unknown;
  effectivenessRating: unknown;
  packagingRating: unknown;
  satisfactionRating: unknown;
  helpfulness: string;
  recommendProblem: string;
  feedbackText: string;
  photoUrl?: string;
}) {
  const qualityRating = validateStar(params.qualityRating);
  const effectivenessRating = validateStar(params.effectivenessRating);
  const packagingRating = validateStar(params.packagingRating);
  const satisfactionRating = validateStar(params.satisfactionRating);

  if (!qualityRating || !effectivenessRating || !packagingRating || !satisfactionRating) {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_RATINGS',
      message: 'All star ratings for quality, effectiveness, packaging, and satisfaction must be between 1 and 5.',
    };
  }

  const cropName = String(params.cropName || '').trim();
  const problemType = String(params.problemType || '').trim();
  const diseasePestName = String(params.diseasePestName || '').trim();
  const symptomsObserved = String(params.symptomsObserved || '').trim();
  const usageDuration = String(params.usageDuration || '').trim();
  const changesObserved = String(params.changesObserved || '').trim();
  const feedbackText = String(params.feedbackText || '').trim();

  if (!cropName || !problemType || !diseasePestName || !symptomsObserved || !usageDuration || !changesObserved || feedbackText.length < 5) {
    return {
      ok: false,
      status: 400,
      error: 'MISSING_FIELDS',
      message: 'Please complete all crop problem details, usage observations, and written feedback.',
    };
  }

  const orderId = String(params.orderId || '').trim();
  const order = db.prepare(`SELECT * FROM marketplace_orders WHERE id = ?`).get(orderId) as any;
  if (!order) {
    return { ok: false, status: 404, error: 'ORDER_NOT_FOUND', message: 'Referenced order was not found.' };
  }
  if (order.farmer_id !== params.farmerId) {
    return { ok: false, status: 403, error: 'FORBIDDEN', message: 'You can only review your own orders.' };
  }
  if (order.order_status !== 'Delivered') {
    return { ok: false, status: 400, error: 'NOT_DELIVERED', message: 'Only delivered orders can be reviewed.' };
  }

  const prod = AGRI_PRODUCTS_CATALOGUE.find((p) => p.id === order.product_id);
  if (!prod || !PESTICIDE_CATEGORIES.includes(prod.category)) {
    return { ok: false, status: 400, error: 'NOT_PESTICIDE', message: 'This order does not correspond to a pesticide or crop protection product.' };
  }

  // Prevent duplicate review for same delivered order and pesticide
  const existing = db
    .prepare(`SELECT id FROM pesticide_problem_reviews WHERE farmer_id = ? AND order_id = ? AND product_id = ?`)
    .get(params.farmerId, orderId, order.product_id);
  if (existing) {
    return { ok: false, status: 409, error: 'DUPLICATE_REVIEW', model: 'A pesticide problem review has already been submitted for this order.' };
  }

  const id = generateId('prev');
  try {
    db.prepare(
      `
      INSERT INTO pesticide_problem_reviews (
        id, farmer_id, order_id, company_id, product_id,
        crop_name, problem_type, disease_pest_name, symptoms_observed,
        used_for_problem, usage_duration, followed_instructions, changes_observed,
        quality_rating, effectiveness_rating, packaging_rating, satisfaction_rating,
        helpfulness, recommend_problem, feedback_text, photo_url, moderation_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Published')
    `
    ).run(
      id,
      params.farmerId,
      orderId,
      order.company_id,
      order.product_id,
      cropName,
      problemType,
      diseasePestName,
      symptomsObserved,
      params.usedForProblem ? 1 : 0,
      usageDuration,
      params.followedInstructions ? 1 : 0,
      changesObserved,
      qualityRating,
      effectivenessRating,
      packagingRating,
      satisfactionRating,
      params.helpfulness || 'Helpful',
      params.recommendProblem || 'Yes',
      feedbackText,
      String(params.photoUrl || '').trim()
    );
  } catch (err: any) {
    if (String(err?.message || '').includes('UNIQUE')) {
      return { ok: false, status: 409, error: 'DUPLICATE_REVIEW', message: 'Duplicate review for this order and pesticide.' };
    }
    throw err;
  }

  const created = db.prepare(`SELECT * FROM pesticide_problem_reviews WHERE id = ?`).get(id);
  return { ok: true, status: 201, review: created };
}

export function getAdminPesticideReviewsAnalytics(filters: {
  pesticideId?: string;
  companyId?: string;
  cropName?: string;
  diseasePest?: string;
  minRating?: string;
  helpfulness?: string;
  lang?: unknown;
} = {}) {
  const lang = normalizeLanguage(filters.lang, 'en');
  const catalogById = new Map(AGRI_PRODUCTS_CATALOGUE.map((p) => [p.id, p]));

  const rawReviews = db
    .prepare(
      `
      SELECT pr.*,
             pc.name as company_name, pc.brand_key,
             p.full_name as farmer_name, p.district as farmer_district, p.village as farmer_village
      FROM pesticide_problem_reviews pr
      JOIN partner_companies pc ON pc.id = pr.company_id
      JOIN profiles p ON p.id = pr.farmer_id
      WHERE pr.moderation_status != 'Hidden'
      ORDER BY pr.created_at DESC
    `
    )
    .all() as any[];

  const enrichedReviews = rawReviews.map((r) => {
    const prod = catalogById.get(r.product_id);
    return {
      ...r,
      product_name: prod ? getLocalizedProductName(prod, lang) : r.product_id,
      category: prod?.category || 'Pesticide',
    };
  });

  // Apply filters
  const pesticideFilter = String(filters.pesticideId || 'All').trim();
  const companyFilter = String(filters.companyId || 'All').trim();
  const cropFilter = String(filters.cropName || 'All').trim();
  const diseaseFilter = String(filters.diseasePest || '').trim().toLowerCase();
  const minRatingFilter = Number(filters.minRating || 0);
  const helpfulnessFilter = String(filters.helpfulness || 'All').trim();

  const filteredReviews = enrichedReviews.filter((r) => {
    if (pesticideFilter !== 'All' && r.product_id !== pesticideFilter) return false;
    if (companyFilter !== 'All' && r.company_id !== companyFilter) return false;
    if (cropFilter !== 'All' && r.crop_name.toLowerCase() !== cropFilter.toLowerCase()) return false;
    if (diseaseFilter && !`${r.disease_pest_name} ${r.symptoms_observed}`.toLowerCase().includes(diseaseFilter)) return false;
    if (minRatingFilter > 0 && r.effectiveness_rating < minRatingFilter && r.satisfaction_rating < minRatingFilter) return false;
    if (helpfulnessFilter !== 'All' && r.helpfulness !== helpfulnessFilter) return false;
    return true;
  });

  // Aggregate by Pesticide
  const pesticideMap = new Map<string, any>();
  for (const r of enrichedReviews) {
    if (!pesticideMap.has(r.product_id)) {
      pesticideMap.set(r.product_id, {
        productId: r.product_id,
        productName: r.product_name,
        companyName: r.company_name,
        companyId: r.company_id,
        category: r.category,
        reviews: [],
        totalReviews: 0,
        sumQuality: 0,
        sumEffectiveness: 0,
        sumPackaging: 0,
        sumSatisfaction: 0,
        recommendYesCount: 0,
        cropsSet: new Set<string>(),
        diseasesSet: new Set<string>(),
      });
    }
    const item = pesticideMap.get(r.product_id)!;
    item.reviews.push(r);
    item.totalReviews += 1;
    item.sumQuality += r.quality_rating;
    item.sumEffectiveness += r.effectiveness_rating;
    item.sumPackaging += r.packaging_rating;
    item.sumSatisfaction += r.satisfaction_rating;
    if (r.recommend_problem === 'Yes') item.recommendYesCount += 1;
    item.cropsSet.add(r.crop_name);
    item.diseasesSet.add(r.disease_pest_name);
  }

  const pesticideSummaries = Array.from(pesticideMap.values()).map((p) => {
    const count = p.totalReviews;
    const avgOverall = count > 0 ? round1((p.sumEffectiveness + p.sumSatisfaction) / (2 * count)) : 0;
    const avgQuality = count > 0 ? round1(p.sumQuality / count) : 0;
    const avgEffectiveness = count > 0 ? round1(p.sumEffectiveness / count) : 0;
    const avgPackaging = count > 0 ? round1(p.sumPackaging / count) : 0;
    const recPct = count > 0 ? Math.round((p.recommendYesCount / count) * 100) : 0;

    return {
      productId: p.productId,
      productName: p.productName,
      companyName: p.companyName,
      companyId: p.companyId,
      category: p.category,
      totalReviews: count,
      avgOverallRating: avgOverall,
      avgQualityRating: avgQuality,
      avgEffectivenessRating: avgEffectiveness,
      avgPackagingRating: avgPackaging,
      recommendationPercentage: recPct,
      crops: Array.from(p.cropsSet),
      diseases: Array.from(p.diseasesSet),
      reviews: p.reviews,
    };
  });

  // Pesticide Performance by Crop Problem matrix
  // Group by (Product, Crop Name, Disease/Pest Name)
  const problemMap = new Map<string, { productId: string; productName: string; cropName: string; diseasePestName: string; count: number; sumRating: number }>();
  for (const r of enrichedReviews) {
    const key = `${r.product_id}_${r.crop_name}_${r.disease_pest_name}`.toLowerCase();
    if (!problemMap.has(key)) {
      problemMap.set(key, {
        productId: r.product_id,
        productName: r.product_name,
        cropName: r.crop_name,
        diseasePestName: r.disease_pest_name,
        count: 0,
        sumRating: 0,
      });
    }
    const item = problemMap.get(key)!;
    item.count += 1;
    item.sumRating += Number(r.effectiveness_rating || r.satisfaction_rating);
  }

  const performanceByCropProblem = Array.from(problemMap.values())
    .map((item) => ({
      productId: item.productId,
      productName: item.productName,
      cropProblem: `${item.cropName} — ${item.diseasePestName}`,
      cropName: item.cropName,
      diseasePestName: item.diseasePestName,
      farmerReviews: item.count,
      averageRating: item.count > 0 ? round1(item.sumRating / item.count) : 0,
    }))
    .sort((a, b) => b.farmerReviews - a.farmerReviews);

  return {
    reviews: filteredReviews,
    allReviewsCount: enrichedReviews.length,
    pesticideSummaries,
    performanceByCropProblem,
  };
}
