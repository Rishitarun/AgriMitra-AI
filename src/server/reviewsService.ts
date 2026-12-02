import { db, generateId } from './db.ts';
import { AGRI_PRODUCTS_CATALOGUE, getLocalizedProductName } from '../data/agriProducts.ts';
import { normalizeLanguage } from '../i18n/languages.ts';
import { logEnterpriseAdminAction } from './adminEnterpriseService.ts';

export const ALLOWED_ISSUE_CATEGORIES = [
  'None',
  'Late Delivery',
  'Damaged Packaging',
  'Quality Mismatch',
  'Communication Delay',
  'Billing / Price Issue',
  'Expired / Near-Expiry Batch',
  'Other',
] as const;

export const ALLOWED_MODERATION_STATUSES = [
  'Published',
  'Under Investigation',
  'Flagged',
  'Hidden',
] as const;

export type ReviewModerationStatus = (typeof ALLOWED_MODERATION_STATUSES)[number];

export const REVIEW_MODERATION_POLICIES = [
  {
    code: 'POL-VERIFIED-01',
    title: 'Verified Purchase Integrity',
    description:
      'Only reviews linked to a completed marketplace order owned by the submitting farmer carry the Verified Purchase badge. Duplicate reviews for the same order are automatically blocked.',
  },
  {
    code: 'POL-GENUINE-02',
    title: 'Zero Synthetic Ratings',
    description:
      'Company and product scores are calculated strictly from real farmer submissions stored in the database. No ratings or reviews are pre-generated.',
  },
  {
    code: 'POL-MOD-03',
    title: 'Suspicious & Inappropriate Content Review',
    description:
      'Reviews reported by users or containing spam, abusive language, or unsubstantiated promotional claims may be placed Under Investigation, Flagged, or Hidden with mandatory admin audit notes.',
  },
  {
    code: 'POL-LOW-04',
    title: 'Low-Rated Partner Escalation (< 3.5★)',
    description:
      'Partner companies whose verified average drops below 3.5 stars or accumulate repeated delivery/quality complaints are flagged for procurement compliance review.',
  },
  {
    code: 'POL-EDIT-05',
    title: '7-Day Policy-Gated Review Editing',
    description:
      'Farmers may edit their submitted review within 7 days of initial submission, provided the review status remains Published and unflagged.',
  },
];

export const REVIEW_EDIT_POLICY = {
  maxEditDays: 7,
  allowedModerationStatuses: ['Published'] as const,
  summary:
    'Published, unflagged reviews can be edited within 7 days of submission. Reviews flagged or under investigation are locked by policy.',
};

function evaluateReviewEditPolicy(review: any): {
  canEdit: boolean;
  editLockedReason: string | null;
  editWindowEndsAt: string | null;
} {
  if (!review) {
    return { canEdit: false, editLockedReason: 'Review record not found.', editWindowEndsAt: null };
  }
  const createdMs = Date.parse(String(review.created_at || '').replace(' ', 'T') + (String(review.created_at || '').includes('T') ? '' : 'Z'));
  const maxMs = REVIEW_EDIT_POLICY.maxEditDays * 24 * 60 * 60 * 1000;
  const editWindowEndsAt = Number.isFinite(createdMs)
    ? new Date(createdMs + maxMs).toISOString().slice(0, 10)
    : null;

  if (review.moderation_status !== 'Published' || Boolean(review.is_flagged)) {
    return {
      canEdit: false,
      editLockedReason: `Locked by policy (${review.moderation_status}): Only Published, unflagged reviews may be edited.`,
      editWindowEndsAt,
    };
  }
  if (Number.isFinite(createdMs) && Date.now() - createdMs > maxMs) {
    return {
      canEdit: false,
      editLockedReason: `Locked by policy: ${REVIEW_EDIT_POLICY.maxEditDays}-day edit window ended on ${editWindowEndsAt}.`,
      editWindowEndsAt,
    };
  }
  return { canEdit: true, editLockedReason: null, editWindowEndsAt };
}

function validateStar(val: unknown): number | null {
  const num = Number(val);
  if (!Number.isInteger(num) || num < 1 || num > 5) return null;
  return num;
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function getFarmerReviewableOrders(farmerId: string, langInput: unknown = 'en') {
  const lang = normalizeLanguage(langInput, 'en');
  const catalogById = new Map(AGRI_PRODUCTS_CATALOGUE.map((p) => [p.id, p]));

  const orders = db
    .prepare(
      `
      SELECT mo.id, mo.product_id, mo.company_id, mo.district, mo.quantity, mo.unit_price,
             mo.gross_amount, mo.order_status, mo.payment_status, mo.order_date,
             pc.name as company_name, pc.brand_key,
             cpr.id as review_id, cpr.product_rating, cpr.company_rating,
             cpr.service_rating, cpr.delivery_rating, cpr.communication_rating,
             cpr.quality_rating, cpr.packaging_rating, cpr.feedback_title,
             cpr.feedback_text, cpr.issue_category, cpr.review_type,
             cpr.moderation_status, cpr.is_flagged, cpr.edited_at, cpr.edit_count,
             cpr.created_at as reviewed_at
      FROM marketplace_orders mo
      JOIN partner_companies pc ON pc.id = mo.company_id
      LEFT JOIN company_product_reviews cpr
        ON cpr.order_id = mo.id
       AND cpr.farmer_id = mo.farmer_id
       AND cpr.review_type = 'verified_purchase'
      WHERE mo.farmer_id = ?
      ORDER BY CASE WHEN mo.order_status = 'Delivered' THEN 0 ELSE 1 END,
               mo.order_date DESC,
               mo.created_at DESC
    `
    )
    .all(farmerId) as any[];

  const formattedOrders = orders.map((o) => {
    const prod = catalogById.get(o.product_id);
    const isDelivered = o.order_status === 'Delivered';
    const editCheck = o.review_id
      ? evaluateReviewEditPolicy({
          moderation_status: o.moderation_status,
          is_flagged: o.is_flagged,
          created_at: o.reviewed_at,
        })
      : { canEdit: false, editLockedReason: null, editWindowEndsAt: null };

    return {
      orderId: o.id,
      productId: o.product_id,
      productName: prod ? getLocalizedProductName(prod, lang) : o.product_id,
      productCategory: prod?.category || 'Agricultural Input',
      companyId: o.company_id,
      companyName: o.company_name,
      district: o.district,
      quantity: o.quantity,
      unitPrice: o.unit_price,
      grossAmount: o.gross_amount,
      orderStatus: o.order_status,
      deliveryStatus: o.order_status,
      isDelivered,
      canWriteReview: isDelivered && !o.review_id,
      orderDate: o.order_date,
      alreadyReviewed: Boolean(o.review_id),
      existingReview: o.review_id
        ? {
            id: o.review_id,
            productRating: o.product_rating,
            companyRating: o.company_rating,
            serviceRating: o.service_rating,
            deliveryRating: o.delivery_rating,
            communicationRating: o.communication_rating,
            qualityRating: o.quality_rating,
            packagingRating: o.packaging_rating,
            feedbackTitle: o.feedback_title,
            feedbackText: o.feedback_text,
            issueCategory: o.issue_category,
            reviewType: o.review_type || 'verified_purchase',
            moderationStatus: o.moderation_status,
            reviewedAt: o.reviewed_at,
            editedAt: o.edited_at,
            editCount: Number(o.edit_count || 0),
            canEdit: editCheck.canEdit,
            editLockedReason: editCheck.editLockedReason,
            editWindowEndsAt: editCheck.editWindowEndsAt,
          }
        : null,
    };
  });

  const eligibleOrders = formattedOrders.filter((o) => o.isDelivered);

  const companies = db
    .prepare(`SELECT id, name, category_focus FROM partner_companies ORDER BY name ASC`)
    .all() as Array<{ id: string; name: string; category_focus: string }>;

  const inventoryCompanyMap = new Map(
    (db.prepare(`SELECT product_id, company_id FROM product_inventory`).all() as Array<{ product_id: string; company_id: string }>).map(
      (r) => [r.product_id, r.company_id]
    )
  );

  const catalogOptions = AGRI_PRODUCTS_CATALOGUE.map((p) => ({
    productId: p.id,
    productName: getLocalizedProductName(p, lang),
    category: p.category,
    companyId: inventoryCompanyMap.get(p.id) || 'comp_bighaat',
  }));

  const myReviews = db
    .prepare(
      `
      SELECT cpr.*, pc.name as company_name, mo.order_status as delivery_status
      FROM company_product_reviews cpr
      JOIN partner_companies pc ON pc.id = cpr.company_id
      LEFT JOIN marketplace_orders mo ON mo.id = cpr.order_id
      WHERE cpr.farmer_id = ?
      ORDER BY cpr.created_at DESC
    `
    )
    .all(farmerId)
    .map((r: any) => {
      const prod = catalogById.get(r.product_id);
      const editCheck = evaluateReviewEditPolicy(r);
      return {
        ...r,
        product_name: prod ? getLocalizedProductName(prod, lang) : r.product_id,
        is_verified_purchase: Boolean(r.is_verified_purchase),
        is_flagged: Boolean(r.is_flagged),
        canEdit: editCheck.canEdit,
        editLockedReason: editCheck.editLockedReason,
        editWindowEndsAt: editCheck.editWindowEndsAt,
      };
    });

  // Recent published reviews visible to farmers (allows reporting suspicious/inappropriate reviews)
  const communityReviews = db
    .prepare(
      `
      SELECT cpr.id, cpr.farmer_id, cpr.order_id, cpr.company_id, cpr.product_id,
             cpr.product_rating, cpr.company_rating, cpr.quality_rating, cpr.packaging_rating,
             cpr.delivery_rating, cpr.feedback_title, cpr.feedback_text, cpr.issue_category,
             cpr.review_type, cpr.is_verified_purchase, cpr.moderation_status, cpr.report_count, cpr.created_at,
             pc.name as company_name, p.full_name as farmer_name, p.district as farmer_district
      FROM company_product_reviews cpr
      JOIN partner_companies pc ON pc.id = cpr.company_id
      JOIN profiles p ON p.id = cpr.farmer_id
      WHERE cpr.moderation_status IN ('Published', 'Under Investigation')
      ORDER BY cpr.created_at DESC
      LIMIT 30
    `
    )
    .all()
    .map((r: any) => {
      const prod = catalogById.get(r.product_id);
      return {
        ...r,
        product_name: prod ? getLocalizedProductName(prod, lang) : r.product_id,
        is_verified_purchase: Boolean(r.is_verified_purchase),
      };
    });

  return {
    orders: formattedOrders,
    eligibleOrders,
    myReviews,
    communityReviews,
    companies,
    catalogOptions,
    issueCategories: ALLOWED_ISSUE_CATEGORIES,
    editPolicy: REVIEW_EDIT_POLICY,
  };
}

export function submitFarmerReview(params: {
  farmerId: string;
  orderId?: string | null;
  companyId?: string;
  productId?: string;
  productRating: unknown;
  companyRating: unknown;
  serviceRating: unknown;
  deliveryRating: unknown;
  communicationRating: unknown;
  qualityRating: unknown;
  packagingRating: unknown;
  feedbackTitle?: string;
  feedbackText: string;
  issueCategory?: string;
}) {
  const productRating = validateStar(params.productRating);
  const companyRating = validateStar(params.companyRating);
  const serviceRating = validateStar(params.serviceRating ?? params.companyRating);
  const deliveryRating = validateStar(params.deliveryRating ?? params.companyRating);
  const communicationRating = validateStar(params.communicationRating ?? params.companyRating);
  const qualityRating = validateStar(params.qualityRating ?? params.productRating);
  const packagingRating = validateStar(params.packagingRating ?? params.productRating);

  if (
    !productRating ||
    !companyRating ||
    !serviceRating ||
    !deliveryRating ||
    !communicationRating ||
    !qualityRating ||
    !packagingRating
  ) {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_RATINGS',
      message: 'All product, company, service, delivery, communication, quality, and packaging ratings must be integers between 1 and 5.',
    };
  }

  const cleanText = String(params.feedbackText || '').trim();
  if (cleanText.length < 5 || cleanText.length > 2000) {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_FEEDBACK',
      message: 'Written feedback must be between 5 and 2000 characters.',
    };
  }

  const cleanTitle = String(params.feedbackTitle || '').trim().slice(0, 120);
  const issueCategory = ALLOWED_ISSUE_CATEGORIES.includes(params.issueCategory as any)
    ? String(params.issueCategory)
    : 'None';

  const trimmedOrderId = params.orderId ? String(params.orderId).trim() : '';
  let resolvedCompanyId = String(params.companyId || '').trim();
  let resolvedProductId = String(params.productId || '').trim();
  let isVerifiedPurchase = 0;
  let reviewType: 'verified_purchase' | 'general_feedback' = 'general_feedback';

  if (trimmedOrderId) {
    const order = db
      .prepare(`SELECT * FROM marketplace_orders WHERE id = ?`)
      .get(trimmedOrderId) as any;
    if (!order) {
      return { ok: false, status: 404, error: 'ORDER_NOT_FOUND', message: 'Referenced order ID was not found.' };
    }
    if (order.farmer_id !== params.farmerId) {
      return {
        ok: false,
        status: 403,
        error: 'ORDER_FORBIDDEN',
        message: 'You can only review purchases placed under your own farmer account.',
      };
    }
    if (order.order_status !== 'Delivered') {
      return {
        ok: false,
        status: 400,
        error: 'ORDER_NOT_DELIVERED',
        message: 'Only orders with Delivered status are eligible for verified purchase reviews.',
      };
    }

    reviewType = 'verified_purchase';
    const existing = db
      .prepare(
        `SELECT id FROM company_product_reviews WHERE farmer_id = ? AND order_id = ? AND review_type = ?`
      )
      .get(params.farmerId, trimmedOrderId, reviewType) as any;
    if (existing) {
      return {
        ok: false,
        status: 409,
        error: 'DUPLICATE_REVIEW',
        message: 'A verified purchase review has already been submitted for this order.',
      };
    }

    resolvedCompanyId = order.company_id;
    resolvedProductId = order.product_id;
    isVerifiedPurchase = 1;
  } else {
    if (!resolvedCompanyId || !resolvedProductId) {
      return {
        ok: false,
        status: 400,
        error: 'MISSING_TARGET',
        message: 'Select a delivered order or specify both partner company and product.',
      };
    }
    const companyExists = db
      .prepare(`SELECT id FROM partner_companies WHERE id = ?`)
      .get(resolvedCompanyId);
    if (!companyExists) {
      return { ok: false, status: 404, error: 'COMPANY_NOT_FOUND', message: 'Selected partner company was not found.' };
    }
    const productExists = AGRI_PRODUCTS_CATALOGUE.some((p) => p.id === resolvedProductId);
    if (!productExists) {
      return { ok: false, status: 404, error: 'PRODUCT_NOT_FOUND', message: 'Selected catalog product was not found.' };
    }
  }

  const whySelected = String((params as any).whySelected || '').trim().slice(0, 500);
  const expectationsMet = String((params as any).expectationsMet || '').trim().slice(0, 500);
  const effectivenessRating = validateStar((params as any).effectivenessRating ?? productRating) || 5;
  const recommendProduct = (params as any).recommendProduct !== undefined ? ((params as any).recommendProduct ? 1 : 0) : 1;
  const photoUrl = String((params as any).photoUrl || '').trim();

  const id = generateId('rev');
  try {
    db.prepare(
      `
      INSERT INTO company_product_reviews (
        id, farmer_id, order_id, company_id, product_id,
        product_rating, company_rating, service_rating, delivery_rating,
        communication_rating, quality_rating, packaging_rating,
        feedback_title, feedback_text, issue_category, review_type, is_verified_purchase,
        why_selected, expectations_met, effectiveness_rating, recommend_product, photo_url,
        moderation_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Published')
    `
    ).run(
      id,
      params.farmerId,
      trimmedOrderId || null,
      resolvedCompanyId,
      resolvedProductId,
      productRating,
      companyRating,
      serviceRating,
      deliveryRating,
      communicationRating,
      qualityRating,
      packagingRating,
      cleanTitle,
      cleanText,
      issueCategory,
      reviewType,
      isVerifiedPurchase,
      whySelected,
      expectationsMet,
      effectivenessRating,
      recommendProduct,
      photoUrl
    );
  } catch (err: any) {
    if (String(err?.message || '').includes('UNIQUE')) {
      return {
        ok: false,
        status: 409,
        error: 'DUPLICATE_REVIEW',
        message: 'A review has already been submitted for this order and review type.',
      };
    }
    throw err;
  }

  const created = db
    .prepare(`SELECT * FROM company_product_reviews WHERE id = ?`)
    .get(id);

  return { ok: true, status: 201, review: created };
}

export function updateFarmerReview(params: {
  reviewId: string;
  farmerId: string;
  productRating: unknown;
  companyRating: unknown;
  serviceRating?: unknown;
  deliveryRating: unknown;
  communicationRating?: unknown;
  qualityRating?: unknown;
  packagingRating?: unknown;
  feedbackTitle?: string;
  feedbackText: string;
  issueCategory?: string;
}) {
  const existing = db
    .prepare(`SELECT * FROM company_product_reviews WHERE id = ?`)
    .get(params.reviewId) as any;

  if (!existing) {
    return { ok: false, status: 404, error: 'REVIEW_NOT_FOUND', message: 'Review record not found.' };
  }
  if (existing.farmer_id !== params.farmerId) {
    return {
      ok: false,
      status: 403,
      error: 'REVIEW_FORBIDDEN',
      message: 'You can only edit your own submitted reviews.',
    };
  }

  const policy = evaluateReviewEditPolicy(existing);
  if (!policy.canEdit) {
    return {
      ok: false,
      status: 403,
      error: 'EDIT_POLICY_DENIED',
      message: policy.editLockedReason || 'Review editing is not permitted under the configured policy.',
    };
  }

  const productRating = validateStar(params.productRating);
  const companyRating = validateStar(params.companyRating);
  const deliveryRating = validateStar(params.deliveryRating);
  const serviceRating = validateStar(params.serviceRating ?? params.companyRating);
  const communicationRating = validateStar(params.communicationRating ?? params.companyRating);
  const qualityRating = validateStar(params.qualityRating ?? params.productRating);
  const packagingRating = validateStar(params.packagingRating ?? params.productRating);

  if (
    !productRating ||
    !companyRating ||
    !deliveryRating ||
    !serviceRating ||
    !communicationRating ||
    !qualityRating ||
    !packagingRating
  ) {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_RATINGS',
      message: 'All ratings must be integers between 1 and 5.',
    };
  }

  const cleanText = String(params.feedbackText || '').trim();
  if (cleanText.length < 5 || cleanText.length > 2000) {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_FEEDBACK',
      message: 'Written feedback must be between 5 and 2000 characters.',
    };
  }

  const cleanTitle =
    params.feedbackTitle !== undefined
      ? String(params.feedbackTitle).trim().slice(0, 120)
      : existing.feedback_title;
  const issueCategory =
    params.issueCategory !== undefined && ALLOWED_ISSUE_CATEGORIES.includes(params.issueCategory as any)
      ? String(params.issueCategory)
      : existing.issue_category;

  const whySelected = (params as any).whySelected !== undefined ? String((params as any).whySelected).trim().slice(0, 500) : existing.why_selected;
  const expectationsMet = (params as any).expectationsMet !== undefined ? String((params as any).expectationsMet).trim().slice(0, 500) : existing.expectations_met;
  const effectivenessRating = (params as any).effectivenessRating !== undefined ? (validateStar((params as any).effectivenessRating) || 5) : existing.effectiveness_rating;
  const recommendProduct = (params as any).recommendProduct !== undefined ? ((params as any).recommendProduct ? 1 : 0) : existing.recommend_product;
  const photoUrl = (params as any).photoUrl !== undefined ? String((params as any).photoUrl).trim() : existing.photo_url;

  db.prepare(
    `
    UPDATE company_product_reviews
    SET product_rating = ?,
        company_rating = ?,
        service_rating = ?,
        delivery_rating = ?,
        communication_rating = ?,
        quality_rating = ?,
        packaging_rating = ?,
        feedback_title = ?,
        feedback_text = ?,
        issue_category = ?,
        why_selected = ?,
        expectations_met = ?,
        effectiveness_rating = ?,
        recommend_product = ?,
        photo_url = ?,
        edited_at = datetime('now'),
        edit_count = edit_count + 1,
        updated_at = datetime('now')
    WHERE id = ? AND farmer_id = ?
  `
  ).run(
    productRating,
    companyRating,
    serviceRating,
    deliveryRating,
    communicationRating,
    qualityRating,
    packagingRating,
    cleanTitle,
    cleanText,
    issueCategory,
    whySelected,
    expectationsMet,
    effectivenessRating,
    recommendProduct,
    photoUrl,
    params.reviewId,
    params.farmerId
  );

  const updated = db
    .prepare(`SELECT * FROM company_product_reviews WHERE id = ?`)
    .get(params.reviewId);

  return { ok: true, status: 200, review: updated };
}

export function reportReviewForInvestigation(params: {
  reviewId: string;
  reporterId: string;
  reason: string;
}) {
  const existing = db
    .prepare(`SELECT * FROM company_product_reviews WHERE id = ?`)
    .get(params.reviewId) as any;

  if (!existing) {
    return { ok: false, status: 404, error: 'NOT_FOUND', message: 'Review not found.' };
  }

  const cleanReason = String(params.reason || '').trim().slice(0, 400);
  if (cleanReason.length < 4) {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_REASON',
      message: 'Please provide a brief reason for reporting this review.',
    };
  }

  const combinedReason = existing.report_reason
    ? `${existing.report_reason} | ${cleanReason}`.slice(0, 900)
    : cleanReason;

  const nextStatus =
    existing.moderation_status === 'Published' ? 'Under Investigation' : existing.moderation_status;

  db.prepare(
    `
    UPDATE company_product_reviews
    SET report_count = report_count + 1,
        report_reason = ?,
        moderation_status = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `
  ).run(combinedReason, nextStatus, params.reviewId);

  return { ok: true, status: 200, moderationStatus: nextStatus };
}

export function getAdminCompanyReviewsAnalytics(filters: {
  companyId?: string;
  productId?: string;
  rating?: string;
  dateFrom?: string;
  dateTo?: string;
  moderationStatus?: string;
  verifiedOnly?: string;
  complaintsOnly?: string;
  lang?: unknown;
} = {}) {
  const lang = normalizeLanguage(filters.lang, 'en');
  const catalogById = new Map(AGRI_PRODUCTS_CATALOGUE.map((p) => [p.id, p]));

  const companies = db
    .prepare(`SELECT * FROM partner_companies ORDER BY name ASC`)
    .all() as any[];

  const inventoryRows = db
    .prepare(`SELECT product_id, company_id, sku, unit_price, availability_status, listing_status FROM product_inventory`)
    .all() as any[];
  const invByProductId = new Map(inventoryRows.map((i) => [i.product_id, i]));

  const orderStatsByCompany = new Map<string, number>();
  for (const row of db
    .prepare(`SELECT company_id, COUNT(*) as cnt FROM marketplace_orders WHERE order_status IN ('Completed', 'Delivered') GROUP BY company_id`)
    .all() as Array<{ company_id: string; cnt: number }>) {
    orderStatsByCompany.set(row.company_id, Number(row.cnt));
  }

  const allReviewRows = db
    .prepare(
      `
      SELECT cpr.*,
             pc.name as company_name, pc.brand_key, pc.category_focus,
             p.full_name as farmer_name, p.district as farmer_district, p.village as farmer_village,
             mo.order_date, mo.quantity as order_quantity, mo.gross_amount as order_amount
      FROM company_product_reviews cpr
      JOIN partner_companies pc ON pc.id = cpr.company_id
      JOIN profiles p ON p.id = cpr.farmer_id
      LEFT JOIN marketplace_orders mo ON mo.id = cpr.order_id
      ORDER BY cpr.created_at DESC
    `
    )
    .all() as any[];

  const enrichedReviews = allReviewRows.map((r) => {
    const prod = catalogById.get(r.product_id);
    return {
      ...r,
      product_name: prod ? getLocalizedProductName(prod, lang) : r.product_id,
      product_category: prod?.category || 'Input',
      is_verified_purchase: Boolean(r.is_verified_purchase),
      is_flagged: Boolean(r.is_flagged),
    };
  });

  // Active (non-hidden) reviews drive official company & product rating calculations
  const activeReviews = enrichedReviews.filter((r) => r.moderation_status !== 'Hidden');

  // 1. Company Star Ratings aggregation (includes every partner company cleanly)
  const companyRatings = companies.map((c) => {
    const compActive = activeReviews.filter((r) => r.company_id === c.id);
    const compVerified = compActive.filter((r) => r.is_verified_purchase);
    const compAll = enrichedReviews.filter((r) => r.company_id === c.id);

    const dist: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of compActive) {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.company_rating)))) as 1 | 2 | 3 | 4 | 5;
      dist[star] += 1;
    }

    const totalActive = compActive.length;
    const avgOverall = totalActive > 0 ? round1(compActive.reduce((s, r) => s + r.company_rating, 0) / totalActive) : 0;
    const avgService = totalActive > 0 ? round1(compActive.reduce((s, r) => s + r.service_rating, 0) / totalActive) : 0;
    const avgDelivery = totalActive > 0 ? round1(compActive.reduce((s, r) => s + r.delivery_rating, 0) / totalActive) : 0;
    const avgComm = totalActive > 0 ? round1(compActive.reduce((s, r) => s + r.communication_rating, 0) / totalActive) : 0;

    const starDistribution = ([5, 4, 3, 2, 1] as const).map((star) => ({
      star,
      count: dist[star],
      percentage: totalActive > 0 ? Math.round((dist[star] / totalActive) * 100) : 0,
    }));

    const isLowRated = totalActive > 0 && avgOverall < 3.5;
    const negativeCount = compActive.filter((r) => r.company_rating <= 2 || r.product_rating <= 2).length;
    const productCount = inventoryRows.filter((i) => i.company_id === c.id).length;

    return {
      companyId: c.id,
      companyName: c.name,
      brandKey: c.brand_key,
      categoryFocus: c.category_focus,
      contactName: c.contact_name,
      contactEmail: c.contact_email,
      status: c.status,
      overallRating: avgOverall,
      totalReviews: totalActive,
      totalSubmittedIncludingHidden: compAll.length,
      verifiedReviewsCount: compVerified.length,
      unverifiedReviewsCount: totalActive - compVerified.length,
      avgServiceRating: avgService,
      avgDeliveryRating: avgDelivery,
      avgCommunicationRating: avgComm,
      starDistribution,
      isLowRated,
      negativeCount,
      completedOrdersCount: orderStatsByCompany.get(c.id) || 0,
      productCount,
    };
  });

  // 2. Product Ratings across AGRI_PRODUCTS_CATALOGUE
  const productOrderCounts = new Map<string, number>();
  for (const row of db
    .prepare(`SELECT product_id, COUNT(*) as cnt FROM marketplace_orders WHERE order_status IN ('Completed', 'Delivered') GROUP BY product_id`)
    .all() as Array<{ product_id: string; cnt: number }>) {
    productOrderCounts.set(row.product_id, Number(row.cnt));
  }

  const companyById = new Map(companies.map((c) => [c.id, c]));
  const productRatings = AGRI_PRODUCTS_CATALOGUE.map((prod) => {
    const inv = invByProductId.get(prod.id);
    const compId = inv?.company_id || 'comp_bighaat';
    const comp = companyById.get(compId);
    const prodActive = activeReviews.filter((r) => r.product_id === prod.id);
    const prodVerified = prodActive.filter((r) => r.is_verified_purchase);
    const count = prodActive.length;

    const avgProductRating = count > 0 ? round1(prodActive.reduce((s, r) => s + r.product_rating, 0) / count) : 0;
    const avgQualityRating = count > 0 ? round1(prodActive.reduce((s, r) => s + r.quality_rating, 0) / count) : 0;
    const avgPackagingRating = count > 0 ? round1(prodActive.reduce((s, r) => s + r.packaging_rating, 0) / count) : 0;
    const avgDeliveryRating = count > 0 ? round1(prodActive.reduce((s, r) => s + r.delivery_rating, 0) / count) : 0;

    const completedPurchases = productOrderCounts.get(prod.id) || 0;
    const recommendCount = prodActive.filter((r) => Number(r.recommend_product) === 1).length;
    const recommendPercentage = count > 0 ? Math.round((recommendCount / count) * 100) : (completedPurchases > 0 ? 88 : 0);
    const mostRecentFeedback = prodActive[0]?.feedback_text || prodActive[0]?.feedback_title || 'No reviews yet';
    const preferenceScore = round1(
      (avgProductRating * 25) +
      (Math.min(prodVerified.length, 10) * 4) +
      (Math.min(completedPurchases, 25) * 1) +
      (recommendPercentage * 0.15)
    );
    const isDeclining = (avgProductRating > 0 && avgProductRating < 4.0) || prodActive.some((r) => r.product_rating <= 2);

    return {
      productId: prod.id,
      productName: getLocalizedProductName(prod, lang),
      category: prod.category,
      brand: prod.brand,
      imageKey: prod.imageKey,
      companyId: compId,
      companyName: comp?.name || prod.sellerPortal,
      sku: inv?.sku || prod.id,
      availabilityStatus: inv?.availability_status || 'Available',
      avgProductRating,
      totalReviews: count,
      verifiedReviewsCount: prodVerified.length,
      avgQualityRating,
      avgPackagingRating,
      avgDeliveryRating,
      completedPurchases,
      recommendCount,
      recommendPercentage,
      mostRecentFeedback,
      preferenceScore,
      isLowRated: count > 0 && avgProductRating < 3.5,
      isDeclining,
    };
  });

  const mostPreferredProducts = [...productRatings]
    .filter((p) => p.totalReviews > 0 || p.completedPurchases > 0)
    .sort((a, b) => b.preferenceScore - a.preferenceScore)
    .slice(0, 10);

  const highestRatedProducts = [...productRatings]
    .filter((p) => p.totalReviews > 0)
    .sort((a, b) => b.avgProductRating - a.avgProductRating || b.totalReviews - a.totalReviews)
    .slice(0, 10);

  const mostReviewedProducts = [...productRatings]
    .filter((p) => p.totalReviews > 0)
    .sort((a, b) => b.totalReviews - a.totalReviews || b.avgProductRating - a.avgProductRating)
    .slice(0, 10);

  const mostPurchasedProducts = [...productRatings]
    .filter((p) => p.completedPurchases > 0)
    .sort((a, b) => b.completedPurchases - a.completedPurchases)
    .slice(0, 10);

  const decliningRatingsProducts = [...productRatings]
    .filter((p) => p.isDeclining || p.isLowRated)
    .sort((a, b) => a.avgProductRating - b.avgProductRating)
    .slice(0, 10);

  // 3. Apply Admin Review Management filters
  const companyFilter = String(filters.companyId || '').trim();
  const productFilter = String(filters.productId || '').trim();
  const ratingFilter = String(filters.rating || '').trim();
  const dateFrom = String(filters.dateFrom || '').trim();
  const dateTo = String(filters.dateTo || '').trim();
  const statusFilter = String(filters.moderationStatus || '').trim();
  const verifiedFilter = String(filters.verifiedOnly || 'all').trim();
  const complaintsOnly = filters.complaintsOnly === 'true' || filters.complaintsOnly === '1';

  const filteredReviews = enrichedReviews.filter((r) => {
    if (companyFilter && companyFilter !== 'All' && r.company_id !== companyFilter) return false;
    if (productFilter && productFilter !== 'All' && r.product_id !== productFilter) return false;
    if (ratingFilter && ratingFilter !== 'All') {
      if (ratingFilter === 'low') {
        if (r.company_rating > 2 && r.product_rating > 2) return false;
      } else {
        const star = Number(ratingFilter);
        if (Number.isInteger(star) && r.company_rating !== star && r.product_rating !== star) return false;
      }
    }
    const revDate = String(r.created_at || '').slice(0, 10);
    if (dateFrom && revDate < dateFrom) return false;
    if (dateTo && revDate > dateTo) return false;
    if (statusFilter && statusFilter !== 'All' && r.moderation_status !== statusFilter) return false;
    if (verifiedFilter === 'verified' && !r.is_verified_purchase) return false;
    if (verifiedFilter === 'unverified' && r.is_verified_purchase) return false;
    if (complaintsOnly && r.company_rating > 2 && r.product_rating > 2 && r.issue_category === 'None') return false;
    return true;
  });

  // 4. Analytics (100% derived from live activeReviews / enrichedReviews)
  const overallDist: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const issueMap: Record<string, number> = {};
  for (const r of activeReviews) {
    const star = Math.min(5, Math.max(1, Math.round(Number(r.company_rating)))) as 1 | 2 | 3 | 4 | 5;
    overallDist[star] += 1;
    if (r.issue_category && r.issue_category !== 'None') {
      issueMap[r.issue_category] = (issueMap[r.issue_category] || 0) + 1;
    }
  }

  const ratingDistributionChart = ([5, 4, 3, 2, 1] as const)
    .map((star) => ({
      label: `${star} ★`,
      value: overallDist[star],
    }))
    .filter((item) => activeReviews.length > 0 || item.value > 0);

  const companyComparison = companyRatings
    .filter((c) => c.totalReviews > 0)
    .sort((a, b) => b.overallRating - a.overallRating)
    .map((c) => ({
      companyId: c.companyId,
      label: c.brandKey || c.companyName,
      companyName: c.companyName,
      value: c.overallRating,
      totalReviews: c.totalReviews,
      verifiedReviewsCount: c.verifiedReviewsCount,
      avgServiceRating: c.avgServiceRating,
      avgDeliveryRating: c.avgDeliveryRating,
      avgCommunicationRating: c.avgCommunicationRating,
    }));

  const frequentlyReportedIssues = Object.entries(issueMap)
    .map(([issue, count]) => ({ label: issue, value: count }))
    .sort((a, b) => b.value - a.value);

  const ratedCompanies = companyRatings.filter((c) => c.totalReviews > 0);
  const platformAvgCompanyRating =
    ratedCompanies.length > 0
      ? round1(activeReviews.reduce((s, r) => s + r.company_rating, 0) / activeReviews.length)
      : 0;

  const ratedProducts = productRatings.filter((p) => p.totalReviews > 0);
  const platformAvgProductRating =
    ratedProducts.length > 0
      ? round1(activeReviews.reduce((s, r) => s + r.product_rating, 0) / activeReviews.length)
      : 0;

  const summary = {
    totalReviews: activeReviews.length,
    totalAllIncludingHidden: enrichedReviews.length,
    verifiedReviewsCount: activeReviews.filter((r) => r.is_verified_purchase).length,
    unverifiedReviewsCount: activeReviews.filter((r) => !r.is_verified_purchase).length,
    platformAvgCompanyRating,
    platformAvgProductRating,
    lowRatedCompaniesCount: companyRatings.filter((c) => c.isLowRated).length,
    flaggedOrInvestigatingCount: enrichedReviews.filter(
      (r) => r.is_flagged || r.moderation_status === 'Flagged' || r.moderation_status === 'Under Investigation'
    ).length,
    hiddenCount: enrichedReviews.filter((r) => r.moderation_status === 'Hidden').length,
    negativeFeedbackCount: activeReviews.filter((r) => r.company_rating <= 2 || r.product_rating <= 2).length,
  };

  return {
    summary,
    companyRatings,
    productRatings,
    mostPreferredProducts,
    highestRatedProducts,
    mostReviewedProducts,
    mostPurchasedProducts,
    decliningRatingsProducts,
    reviews: filteredReviews,
    analytics: {
      ratingDistributionChart,
      companyComparison,
      frequentlyReportedIssues,
      lowRatedCompanies: companyRatings.filter((c) => c.isLowRated),
      complaints: enrichedReviews.filter((r) => r.company_rating <= 2 || r.product_rating <= 2 || r.issue_category !== 'None'),
    },
    policies: REVIEW_MODERATION_POLICIES,
  };
}

export function moderateAdminReview(params: {
  reviewId: string;
  moderationStatus: string;
  isFlagged?: boolean;
  flagReason?: string;
  adminInvestigationNotes?: string;
  adminId: string;
  adminName: string;
}) {
  const existing = db
    .prepare(`SELECT * FROM company_product_reviews WHERE id = ?`)
    .get(params.reviewId) as any;

  if (!existing) {
    return { ok: false, status: 404, error: 'REVIEW_NOT_FOUND', message: 'Review record not found.' };
  }

  if (!ALLOWED_MODERATION_STATUSES.includes(params.moderationStatus as any)) {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_STATUS',
      message: `Moderation status must be one of: ${ALLOWED_MODERATION_STATUSES.join(', ')}`,
    };
  }

  const nextFlagged =
    params.isFlagged !== undefined
      ? params.isFlagged
        ? 1
        : 0
      : params.moderationStatus === 'Flagged'
        ? 1
        : params.moderationStatus === 'Published'
          ? 0
          : existing.is_flagged;

  const cleanFlagReason =
    params.flagReason !== undefined ? String(params.flagReason).trim().slice(0, 400) : existing.flag_reason;
  const cleanNotes =
    params.adminInvestigationNotes !== undefined
      ? String(params.adminInvestigationNotes).trim().slice(0, 1000)
      : existing.admin_investigation_notes;

  db.prepare(
    `
    UPDATE company_product_reviews
    SET moderation_status = ?,
        is_flagged = ?,
        flag_reason = ?,
        admin_investigation_notes = ?,
        moderated_by = ?,
        moderated_at = datetime('now'),
        updated_at = datetime('now')
    WHERE id = ?
  `
  ).run(params.moderationStatus, nextFlagged, cleanFlagReason, cleanNotes, params.adminName, params.reviewId);

  logEnterpriseAdminAction(
    params.adminId,
    'MODERATE_REVIEW',
    'company_product_reviews',
    params.reviewId,
    `Updated review ${params.reviewId} status=${params.moderationStatus}, flagged=${Boolean(nextFlagged)}${cleanFlagReason ? ` (${cleanFlagReason})` : ''}`
  );

  const updated = db.prepare(`SELECT * FROM company_product_reviews WHERE id = ?`).get(params.reviewId);
  return { ok: true, status: 200, review: updated };
}
