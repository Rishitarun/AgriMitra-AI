import React, { useState, useEffect, useCallback } from 'react';
import {
  Star,
  ShoppingBag,
  CheckCircle2,
  Flag,
  MessageSquarePlus,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  fetchFarmerReviewableOrdersApi,
  submitFarmerReviewApi,
  reportReviewApi,
  broadcastReviewsUpdated,
} from '../services/api';

const StarPicker: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
}> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between gap-2">
    <span className="text-xs font-semibold text-slate-700">{label}</span>
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="p-0.5 cursor-pointer transition-transform hover:scale-110"
          aria-label={`${label}: ${star} stars`}
        >
          <Star
            className={`w-4 h-4 ${
              star <= value ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-100'
            }`}
          />
        </button>
      ))}
      <span className="ml-1 font-mono text-[11px] font-bold text-slate-700 w-4 text-right">{value}</span>
    </div>
  </div>
);

const ReadOnlyGoldStars: React.FC<{ rating: number }> = ({ rating }) => (
  <span className="inline-flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <Star
        key={s}
        className={`w-3.5 h-3.5 ${
          s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-100'
        }`}
      />
    ))}
  </span>
);

export const FarmerPurchaseReviewsSection: React.FC = () => {
  const { authUser, language, t, setIsAuthModalOpen } = useApp();

  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [communityReviews, setCommunityReviews] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [catalogOptions, setCatalogOptions] = useState<any[]>([]);
  const [issueCategories, setIssueCategories] = useState<string[]>([
    'None',
    'Late Delivery',
    'Damaged Packaging',
    'Quality Mismatch',
    'Communication Delay',
    'Billing / Price Issue',
    'Expired / Near-Expiry Batch',
    'Other',
  ]);
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Review Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null); // null => general non-order feedback
  const [generalCompanyId, setGeneralCompanyId] = useState('');
  const [generalProductId, setGeneralProductId] = useState('');

  const [productRating, setProductRating] = useState(5);
  const [qualityRating, setQualityRating] = useState(5);
  const [packagingRating, setPackagingRating] = useState(5);
  const [companyRating, setCompanyRating] = useState(5);
  const [serviceRating, setServiceRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [issueCategory, setIssueCategory] = useState('None');
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Report Review Modal
  const [reportingReview, setReportingReview] = useState<any>(null);
  const [reportReason, setReportReason] = useState('');
  const [reporting, setReporting] = useState(false);

  const loadOrders = useCallback(async () => {
    if (!authUser) return;
    setLoading(true);
    try {
      const res = await fetchFarmerReviewableOrdersApi(language);
      if (res.ok) {
        setOrders(res.data.eligibleOrders || (res.data.orders || []).filter((o: any) => o.deliveryStatus === 'Delivered'));
        setCommunityReviews(res.data.communityReviews || []);
        setCompanies(res.data.companies || []);
        setCatalogOptions(res.data.catalogOptions || []);
        if (Array.isArray(res.data.issueCategories)) {
          setIssueCategories(res.data.issueCategories);
        }
        if (!generalCompanyId && res.data.companies?.length > 0) {
          setGeneralCompanyId(res.data.companies[0].id);
        }
        if (!generalProductId && res.data.catalogOptions?.length > 0) {
          setGeneralProductId(res.data.catalogOptions[0].productId);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [authUser, language, generalCompanyId, generalProductId]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrderReviewModal = (order: any) => {
    setSelectedOrder(order);
    setProductRating(5);
    setQualityRating(5);
    setPackagingRating(5);
    setCompanyRating(5);
    setServiceRating(5);
    setDeliveryRating(5);
    setCommunicationRating(5);
    setIssueCategory('None');
    setFeedbackTitle('');
    setFeedbackText('');
    setErrorMsg(null);
    setShowModal(true);
  };

  const openGeneralFeedbackModal = () => {
    setSelectedOrder(null);
    setProductRating(4);
    setQualityRating(4);
    setPackagingRating(4);
    setCompanyRating(4);
    setServiceRating(4);
    setDeliveryRating(4);
    setCommunicationRating(4);
    setIssueCategory('None');
    setFeedbackTitle('');
    setFeedbackText('');
    setErrorMsg(null);
    setShowModal(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await submitFarmerReviewApi({
        orderId: selectedOrder ? selectedOrder.orderId : null,
        companyId: selectedOrder ? selectedOrder.companyId : generalCompanyId,
        productId: selectedOrder ? selectedOrder.productId : generalProductId,
        productRating,
        companyRating,
        serviceRating,
        deliveryRating,
        communicationRating,
        qualityRating,
        packagingRating,
        feedbackTitle,
        feedbackText,
        issueCategory,
      });
      if (res.ok) {
        setShowModal(false);
        setBanner(
          selectedOrder
            ? `Thank you! Verified purchase review recorded for Order ${selectedOrder.orderId}.`
            : 'Thank you! Your general product & company feedback has been recorded.'
        );
        broadcastReviewsUpdated();
        await loadOrders();
      } else {
        setErrorMsg(res.data?.message || t.common.errorGeneric);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingReview) return;
    setReporting(true);
    try {
      const res = await reportReviewApi(reportingReview.id, reportReason);
      if (res.ok) {
        setReportingReview(null);
        setReportReason('');
        setBanner('Review reported and sent to AgriMitra Administrators for investigation.');
        broadcastReviewsUpdated();
        await loadOrders();
      } else {
        setErrorMsg(res.data?.message || t.common.errorGeneric);
      }
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2 border-b border-emerald-50">
        <div>
          <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-600" />
            <span>Completed Purchases &amp; Company/Product Reviews ({orders.length})</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Rate partner companies and agricultural inputs from your completed orders (1 review per purchase).
          </p>
        </div>

        {authUser && (
          <button
            type="button"
            onClick={openGeneralFeedbackModal}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-xl transition cursor-pointer inline-flex items-center gap-1.5"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Submit General Feedback</span>
          </button>
        )}
      </div>

      {banner && (
        <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between">
          <span>{banner}</span>
          <button onClick={() => setBanner(null)} className="font-bold hover:underline cursor-pointer">
            {t.common.close}
          </button>
        </div>
      )}

      {!authUser ? (
        <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
          <p className="text-xs text-slate-600">
            Sign in with your Farmer account to view completed marketplace purchases and submit verified company &amp; product reviews.
          </p>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-4 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Sign In to Review Purchases
          </button>
        </div>
      ) : loading && orders.length === 0 ? (
        <p className="text-xs text-slate-400 py-6 text-center">{t.loading}</p>
      ) : orders.length === 0 ? (
        <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
          No completed marketplace orders found yet for this account. You can still share general product or company feedback above.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((ord) => (
            <div key={ord.orderId} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">
                    Order #{ord.orderId} · {ord.orderDate}
                  </span>
                  <p className="text-sm font-bold text-slate-900 truncate">{ord.productName}</p>
                  <p className="text-xs text-emerald-800 font-semibold">{ord.companyName}</p>
                </div>
                <span className="text-xs font-mono font-bold text-slate-800 shrink-0">
                  ₹{Number(ord.grossAmount).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs">
                <span className="text-slate-500">
                  Qty: <strong className="text-slate-800">{ord.quantity}</strong> · {ord.orderStatus}
                </span>

                {ord.alreadyReviewed ? (
                  <div className="flex items-center gap-2">
                    <ReadOnlyGoldStars rating={ord.existingReview?.productRating || 5} />
                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Reviewed
                    </span>
                  </div>
                ) : (
                  <button
                    onClick={() => openOrderReviewModal(ord)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                    <span>Write Review</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Community Published Reviews (Allows farmers to report inappropriate/suspicious reviews) */}
      {authUser && communityReviews.length > 0 && (
        <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
          <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Recent Farmer Community Reviews ({communityReviews.length})</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {communityReviews.slice(0, 6).map((rev) => (
              <div key={rev.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900">{rev.farmer_name}</span>
                    {rev.is_verified_purchase && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReportingReview(rev);
                      setReportReason('');
                    }}
                    className="text-[11px] text-slate-500 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Flag className="w-3 h-3" /> Report
                  </button>
                </div>
                <p className="text-[11px] text-emerald-800 font-semibold truncate">
                  {rev.product_name} · {rev.company_name}
                </p>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="inline-flex items-center gap-1">
                    Product: <ReadOnlyGoldStars rating={rev.product_rating} />
                  </span>
                  <span className="inline-flex items-center gap-1">
                    Company: <ReadOnlyGoldStars rating={rev.company_rating} />
                  </span>
                </div>
                <p className="text-slate-600 line-clamp-2">{rev.feedback_text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBMIT REVIEW MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-emerald-200 max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-mono font-bold text-emerald-700">
                  {selectedOrder ? `Verified Order #${selectedOrder.orderId}` : 'General Non-Order Feedback'}
                </span>
                <h3 className="text-lg font-extrabold text-emerald-950">
                  {selectedOrder ? selectedOrder.productName : 'Rate Product & Partner Company'}
                </h3>
                {selectedOrder && (
                  <p className="text-xs text-slate-500">{selectedOrder.companyName}</p>
                )}
              </div>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
              {!selectedOrder && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Partner Company</label>
                    <select
                      value={generalCompanyId}
                      onChange={(e) => setGeneralCompanyId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Product</label>
                    <select
                      value={generalProductId}
                      onChange={(e) => setGeneralProductId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {catalogOptions.map((p) => (
                        <option key={p.productId} value={p.productId}>
                          {p.productName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Separate Product Ratings */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-[11px] font-bold text-emerald-900 uppercase">Product Rating &amp; Quality</p>
                <StarPicker label="Overall Product Rating" value={productRating} onChange={setProductRating} />
                <StarPicker label="Product Quality" value={qualityRating} onChange={setQualityRating} />
                <StarPicker label="Packaging Condition" value={packagingRating} onChange={setPackagingRating} />
              </div>

              {/* Separate Company Ratings */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-[11px] font-bold text-emerald-900 uppercase">Partner Company Rating</p>
                <StarPicker label="Overall Company Rating" value={companyRating} onChange={setCompanyRating} />
                <StarPicker label="Customer Service" value={serviceRating} onChange={setServiceRating} />
                <StarPicker label="Delivery Timeliness" value={deliveryRating} onChange={setDeliveryRating} />
                <StarPicker label="Communication" value={communicationRating} onChange={setCommunicationRating} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Issue Faced (Optional)</label>
                  <select
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {issueCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Review Title (Optional)</label>
                  <input
                    type="text"
                    value={feedbackTitle}
                    onChange={(e) => setFeedbackTitle(e.target.value)}
                    placeholder="e.g. Effective spray & timely delivery"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Written Feedback *</label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Share honest feedback about product effectiveness, packaging, and company delivery..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {submitting ? t.common.saving : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPORT SUSPICIOUS REVIEW MODAL */}
      {reportingReview && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-rose-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-rose-950 flex items-center gap-2">
                <Flag className="w-4 h-4 text-rose-700" />
                <span>Report Review for Admin Investigation</span>
              </h3>
              <button onClick={() => setReportingReview(null)} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
              <p className="text-slate-600">
                Review by <strong>{reportingReview.farmer_name}</strong> for <strong>{reportingReview.company_name}</strong>
              </p>
              <textarea
                rows={3}
                required
                minLength={4}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Explain why this review appears suspicious, fake, or inappropriate..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportingReview(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={reporting}
                  className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {reporting ? t.common.saving : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
