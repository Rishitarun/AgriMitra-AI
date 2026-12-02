import React, { useState, useEffect, useCallback } from 'react';
import {
  Star,
  ShoppingBag,
  CheckCircle2,
  Edit3,
  Clock,
  ShieldCheck,
  RefreshCw,
  Lock,
  PackageCheck,
  Flag,
  X,
  Info,
} from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { AGRI_PRODUCTS_CATALOGUE } from '../data/agriProducts';
import { getProductImageSrc } from '../data/agriProductImages';
import {
  fetchFarmerReviewableOrdersApi,
  submitFarmerReviewApi,
  updateFarmerReviewApi,
  reportReviewApi,
  broadcastReviewsUpdated,
  fetchFarmerPesticideReviewableOrdersApi,
  submitPesticideReviewApi,
} from '../services/api';

const InteractiveStarPicker: React.FC<{
  label: string;
  helper?: string;
  value: number;
  onChange: (val: number) => void;
}> = ({ label, helper, value, onChange }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200">
    <div>
      <span className="text-xs font-bold text-slate-800 block">{label}</span>
      {helper && <span className="text-[11px] text-slate-500">{helper}</span>}
    </div>
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="p-1 rounded-lg hover:bg-amber-50 transition-transform hover:scale-110 cursor-pointer"
          aria-label={`${label}: ${star} out of 5 stars`}
        >
          <Star
            className={`w-5 h-5 ${
              star <= value ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-100'
            }`}
          />
        </button>
      ))}
      <span className="ml-1.5 font-mono text-xs font-bold text-emerald-950 w-8 text-right">
        {value}/5
      </span>
    </div>
  </div>
);

const ReadOnlyGoldStars: React.FC<{ rating: number }> = ({ rating }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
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

export const FarmerRatingsReviewsPage: React.FC = () => {
  const { authUser, language, t, setIsAuthModalOpen } = useApp();

  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [eligibleOrders, setEligibleOrders] = useState<any[]>([]);
  const [myReviews, setMyReviews] = useState<any[]>([]);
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
  const [editPolicySummary, setEditPolicySummary] = useState<string>(
    'Published, unflagged reviews can be edited within 7 days of submission. Reviews flagged or under investigation are locked by policy.'
  );

  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal state: either creating for a delivered order OR editing an existing review
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [editingReview, setEditingReview] = useState<any>(null);

  const [companyRating, setCompanyRating] = useState(5);
  const [productRating, setProductRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [serviceRating, setServiceRating] = useState(5);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [qualityRating, setQualityRating] = useState(5);
  const [packagingRating, setPackagingRating] = useState(5);
  const [showAdvancedRatings, setShowAdvancedRatings] = useState(false);

  const [issueCategory, setIssueCategory] = useState('None');
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [whySelected, setWhySelected] = useState('');
  const [expectationsMet, setExpectationsMet] = useState('Fully met expectations');
  const [effectivenessRating, setEffectivenessRating] = useState(5);
  const [recommendProduct, setRecommendProduct] = useState(true);
  const [photoUrl, setPhotoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [activeReviewSection, setActiveReviewSection] = useState<'product' | 'pesticide'>('product');
  const [pesticideOrders, setPesticideOrders] = useState<any[]>([]);
  const [myPesticideReviews, setMyPesticideReviews] = useState<any[]>([]);
  const [problemTypes, setProblemTypes] = useState<string[]>([
    'Pest attack',
    'Fungal disease',
    'Bacterial disease',
    'Leaf damage',
    'Insect infestation',
    'Nutrient deficiency',
    'Weed problem',
    'Other',
  ]);
  const [helpfulnessOptions, setHelpfulnessOptions] = useState<string[]>([
    'Very helpful',
    'Helpful',
    'Partially helpful',
    'Not helpful',
    'Unable to determine',
  ]);
  const [recommendationOptions, setRecommendationOptions] = useState<string[]>(['Yes', 'Maybe', 'No']);
  const [commonCrops, setCommonCrops] = useState<string[]>([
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
  ]);

  // Pesticide review modal state
  const [showPesticideModal, setShowPesticideModal] = useState(false);
  const [selectedPesticideOrder, setSelectedPesticideOrder] = useState<any>(null);
  const [pestCropName, setPestCropName] = useState('Tomato');
  const [pestProblemType, setPestProblemType] = useState('Fungal disease');
  const [pestDiseaseName, setPestDiseaseName] = useState('');
  const [pestSymptoms, setPestSymptoms] = useState('');
  const [pestUsedForProblem, setPestUsedForProblem] = useState(true);
  const [pestUsageDuration, setPestUsageDuration] = useState('1 week');
  const [pestFollowedInstructions, setPestFollowedInstructions] = useState(true);
  const [pestChangesObserved, setPestChangesObserved] = useState('');
  const [pestQualityRating, setPestQualityRating] = useState(5);
  const [pestEffectivenessRating, setPestEffectivenessRating] = useState(5);
  const [pestPackagingRating, setPestPackagingRating] = useState(5);
  const [pestSatisfactionRating, setPestSatisfactionRating] = useState(5);
  const [pestHelpfulness, setPestHelpfulness] = useState('Helpful');
  const [pestRecommend, setPestRecommend] = useState('Yes');
  const [pestFeedbackText, setPestFeedbackText] = useState('');
  const [pestPhotoUrl, setPestPhotoUrl] = useState('');
  const [submittingPesticide, setSubmittingPesticide] = useState(false);

  // Report Modal
  const [reportingReview, setReportingReview] = useState<any>(null);
  const [reportReason, setReportReason] = useState('');
  const [reporting, setReporting] = useState(false);

  const loadData = useCallback(async () => {
    if (!authUser) return;
    setLoading(true);
    try {
      const res = await fetchFarmerReviewableOrdersApi(language);
      if (res.ok) {
        setOrders(res.data.orders || []);
        setEligibleOrders(
          res.data.eligibleOrders || (res.data.orders || []).filter((o: any) => o.deliveryStatus === 'Delivered')
        );
        setMyReviews(res.data.myReviews || []);
        setCommunityReviews(res.data.communityReviews || []);
        setCompanies(res.data.companies || []);
        setCatalogOptions(res.data.catalogOptions || []);
        if (Array.isArray(res.data.issueCategories)) {
          setIssueCategories(res.data.issueCategories);
        }
        if (res.data.editPolicy?.summary) {
          setEditPolicySummary(res.data.editPolicy.summary);
        }
      } else {
        setErrorMsg(res.data?.message || t.common.errorGeneric);
      }

      const pestRes = await fetchFarmerPesticideReviewableOrdersApi(language);
      if (pestRes.ok) {
        setPesticideOrders(pestRes.data.pesticideOrders || []);
        setMyPesticideReviews(pestRes.data.myPesticideReviews || []);
        if (pestRes.data.problemTypes) setProblemTypes(pestRes.data.problemTypes);
        if (pestRes.data.helpfulnessOptions) setHelpfulnessOptions(pestRes.data.helpfulnessOptions);
        if (pestRes.data.recommendationOptions) setRecommendationOptions(pestRes.data.recommendationOptions);
        if (pestRes.data.commonCrops) setCommonCrops(pestRes.data.commonCrops);
      }
    } finally {
      setLoading(false);
    }
  }, [authUser, language, t.common.errorGeneric]);

  const openPesticideReviewModal = (order: any) => {
    if (!order.isDelivered || order.alreadyReviewed) return;
    setSelectedPesticideOrder(order);
    setPestCropName('Tomato');
    setPestProblemType('Fungal disease');
    setPestDiseaseName('');
    setPestSymptoms('');
    setPestUsedForProblem(true);
    setPestUsageDuration('1 week');
    setPestFollowedInstructions(true);
    setPestChangesObserved('');
    setPestQualityRating(5);
    setPestEffectivenessRating(5);
    setPestPackagingRating(5);
    setPestSatisfactionRating(5);
    setPestHelpfulness('Helpful');
    setPestRecommend('Yes');
    setPestFeedbackText('');
    setPestPhotoUrl('');
    setErrorMsg(null);
    setShowPesticideModal(true);
  };

  const handlePesticideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPesticideOrder) return;
    setSubmittingPesticide(true);
    setErrorMsg(null);
    try {
      const res = await submitPesticideReviewApi({
        orderId: selectedPesticideOrder.orderId,
        cropName: pestCropName,
        problemType: pestProblemType,
        diseasePestName: pestDiseaseName,
        symptomsObserved: pestSymptoms,
        usedForProblem: pestUsedForProblem,
        usageDuration: pestUsageDuration,
        followedInstructions: pestFollowedInstructions,
        changesObserved: pestChangesObserved,
        qualityRating: pestQualityRating,
        effectivenessRating: pestEffectivenessRating,
        packagingRating: pestPackagingRating,
        satisfactionRating: pestSatisfactionRating,
        helpfulness: pestHelpfulness,
        recommendProblem: pestRecommend,
        feedbackText: pestFeedbackText,
        photoUrl: pestPhotoUrl,
      });
      if (res.ok) {
        setShowPesticideModal(false);
        setBanner(`Pesticide Problem Review submitted for Order #${selectedPesticideOrder.orderId}. Administrator Pesticide Analytics updated.`);
        broadcastReviewsUpdated();
        await loadData();
      } else {
        setErrorMsg(res.data?.message || t.common.errorGeneric);
      }
    } finally {
      setSubmittingPesticide(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openWriteReviewModal = (order: any) => {
    if (order.deliveryStatus !== 'Delivered' || order.alreadyReviewed) return;
    setModalMode('create');
    setSelectedOrder(order);
    setEditingReview(null);
    setCompanyRating(5);
    setProductRating(5);
    setDeliveryRating(5);
    setServiceRating(5);
    setCommunicationRating(5);
    setQualityRating(5);
    setPackagingRating(5);
    setEffectivenessRating(5);
    setWhySelected('');
    setExpectationsMet('Fully met expectations');
    setRecommendProduct(true);
    setPhotoUrl('');
    setShowAdvancedRatings(false);
    setIssueCategory('None');
    setFeedbackTitle('');
    setFeedbackText('');
    setErrorMsg(null);
    setShowModal(true);
  };

  const openEditReviewModal = (rev: any) => {
    if (!rev.canEdit) return;
    setModalMode('edit');
    setEditingReview(rev);
    setSelectedOrder({
      orderId: rev.order_id,
      companyId: rev.company_id,
      companyName: rev.company_name,
      productId: rev.product_id,
      productName: rev.product_name,
    });
    setCompanyRating(Number(rev.company_rating || 5));
    setProductRating(Number(rev.product_rating || 5));
    setDeliveryRating(Number(rev.delivery_rating || 5));
    setServiceRating(Number(rev.service_rating || rev.company_rating || 5));
    setCommunicationRating(Number(rev.communication_rating || rev.company_rating || 5));
    setQualityRating(Number(rev.quality_rating || rev.product_rating || 5));
    setPackagingRating(Number(rev.packaging_rating || rev.product_rating || 5));
    setEffectivenessRating(Number(rev.effectiveness_rating || 5));
    setWhySelected(rev.why_selected || '');
    setExpectationsMet(rev.expectations_met || 'Fully met expectations');
    setRecommendProduct(rev.recommend_product !== undefined ? Boolean(rev.recommend_product) : true);
    setPhotoUrl(rev.photo_url || '');
    setShowAdvancedRatings(false);
    setIssueCategory(rev.issue_category || 'None');
    setFeedbackTitle(rev.feedback_title || '');
    setFeedbackText(rev.feedback_text || '');
    setErrorMsg(null);
    setShowModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      if (modalMode === 'edit' && editingReview) {
        const res = await updateFarmerReviewApi(editingReview.id, {
          companyRating,
          productRating,
          deliveryRating,
          serviceRating: showAdvancedRatings ? serviceRating : companyRating,
          communicationRating: showAdvancedRatings ? communicationRating : companyRating,
          qualityRating: showAdvancedRatings ? qualityRating : productRating,
          packagingRating: showAdvancedRatings ? packagingRating : productRating,
          effectivenessRating,
          whySelected,
          expectationsMet,
          recommendProduct,
          photoUrl,
          feedbackTitle,
          feedbackText,
          issueCategory,
        });
        if (res.ok) {
          setShowModal(false);
          setBanner('Your review was updated and synchronized with Company Ratings & Reviews.');
          broadcastReviewsUpdated();
          await loadData();
        } else {
          setErrorMsg(res.data?.message || t.common.errorGeneric);
        }
      } else if (selectedOrder) {
        const res = await submitFarmerReviewApi({
          orderId: selectedOrder.orderId,
          companyId: selectedOrder.companyId,
          productId: selectedOrder.productId,
          companyRating,
          productRating,
          deliveryRating,
          serviceRating: showAdvancedRatings ? serviceRating : companyRating,
          communicationRating: showAdvancedRatings ? communicationRating : companyRating,
          qualityRating: showAdvancedRatings ? qualityRating : productRating,
          packagingRating: showAdvancedRatings ? packagingRating : productRating,
          effectivenessRating,
          whySelected,
          expectationsMet,
          recommendProduct,
          photoUrl,
          feedbackTitle,
          feedbackText,
          issueCategory,
        });
        if (res.ok) {
          setShowModal(false);
          setBanner(
            `Verified purchase review submitted for Order #${selectedOrder.orderId}. Administrator Company Ratings have been updated.`
          );
          broadcastReviewsUpdated();
          await loadData();
        } else {
          setErrorMsg(res.data?.message || t.common.errorGeneric);
        }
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
        await loadData();
      } else {
        setErrorMsg(res.data?.message || t.common.errorGeneric);
      }
    } finally {
      setReporting(false);
    }
  };

  const pendingReviewOrdersCount = eligibleOrders.filter((o) => !o.alreadyReviewed).length;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.header.ratingsReviews} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Hero Card */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-emerald-200 font-bold mb-1">
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                Verified Purchase Review Portal
              </span>
              <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
                <Star className="w-7 h-7 text-amber-300 fill-amber-300 shrink-0" />
                <span>{t.header.ratingsReviews}</span>
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1.5 max-w-2xl">
                Rate partner companies, purchased agricultural products, and delivery experience from your successfully delivered orders. Your verified feedback updates AgriMitra Company Ratings automatically.
              </p>
            </div>

            <button
              onClick={loadData}
              className="self-start sm:self-auto flex items-center gap-1.5 px-4 py-2 bg-white/15 hover:bg-white/25 backdrop-blur-md rounded-xl text-xs font-bold border border-white/20 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{t.retry}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 mt-6 border-t border-emerald-600/60 text-xs">
            <div>
              <span className="text-emerald-200 block text-[10px] uppercase font-bold">
                Eligible Delivered Orders
              </span>
              <span className="text-2xl font-black">{eligibleOrders.length}</span>
            </div>
            <div>
              <span className="text-emerald-200 block text-[10px] uppercase font-bold">
                Awaiting Your Review
              </span>
              <span className="text-2xl font-black text-amber-300">{pendingReviewOrdersCount}</span>
            </div>
            <div>
              <span className="text-emerald-200 block text-[10px] uppercase font-bold">
                Submitted Reviews
              </span>
              <span className="text-2xl font-black">{myReviews.length}</span>
            </div>
          </div>
        </div>

        {/* Review Edit Policy Notice */}
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">AgriMitra Review Policy: </span>
            <span>
              Only orders with <strong>Delivered</strong> status qualify for verified purchase reviews (1 review per order &amp; review type). {editPolicySummary}
            </span>
          </div>
        </div>

        {banner && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-semibold flex items-center justify-between">
            <span>{banner}</span>
            <button onClick={() => setBanner(null)} className="font-bold hover:underline cursor-pointer">
              {t.common.close}
            </button>
          </div>
        )}

        {!authUser ? (
          <div className="bg-white rounded-3xl border border-emerald-100 p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Sign in with your Farmer account to view your delivered orders and submit verified company and product reviews.
            </p>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="px-5 py-2.5 bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              Sign In to Continue
            </button>
          </div>
        ) : (
          <>
            {/* SECTION 1: MY ELIGIBLE ORDERS */}
            <section className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-emerald-50">
                <div>
                  <h2 className="text-lg font-extrabold text-emerald-950 flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-emerald-600" />
                    <span>My Eligible Orders ({eligibleOrders.length})</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    The Write a Review option is shown exclusively for successfully delivered orders.
                  </p>
                </div>
              </div>

              {loading && orders.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">{t.loading}</p>
              ) : orders.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                  No marketplace orders found for this farmer account yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {orders.map((ord) => {
                    const isDelivered = ord.deliveryStatus === 'Delivered';
                    return (
                      <div
                        key={ord.orderId}
                        className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                          isDelivered ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-50/40 border-slate-200/70 opacity-90'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-mono font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                                Order ID: {ord.orderId}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold inline-flex items-center gap-1 ${
                                  isDelivered
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {isDelivered ? (
                                  <PackageCheck className="w-3 h-3" />
                                ) : (
                                  <Clock className="w-3 h-3" />
                                )}
                                <span>Delivery Status: {ord.deliveryStatus}</span>
                              </span>
                            </div>

                            <p className="text-sm font-extrabold text-slate-900 pt-1">
                              {ord.productName}
                            </p>
                            <p className="text-xs font-semibold text-emerald-800">
                              Company: {ord.companyName}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs font-mono font-bold text-slate-800 block">
                              ₹{Number(ord.grossAmount).toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] text-slate-400">{ord.orderDate}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/80 text-xs">
                          <span className="text-slate-500">
                            Qty: <strong className="text-slate-800">{ord.quantity}</strong> · {ord.district}
                          </span>

                          {/* Strictly show Write a Review ONLY for Delivered orders */}
                          {isDelivered ? (
                            ord.alreadyReviewed ? (
                              <div className="flex items-center gap-2">
                                <ReadOnlyGoldStars rating={ord.existingReview?.companyRating || 5} />
                                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Review Submitted
                                </span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openWriteReviewModal(ord)}
                                className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                              >
                                <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                                <span>Write a Review</span>
                              </button>
                            )
                          ) : (
                            <span className="text-[11px] font-semibold text-slate-500 inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              Review available after delivery
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* SECTION 2: PREVIOUSLY SUBMITTED REVIEWS */}
            <section className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs space-y-5">
              <div className="pb-3 border-b border-emerald-50">
                <h2 className="text-lg font-extrabold text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Previously Submitted Reviews ({myReviews.length})</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your submitted ratings and written feedback are stored securely and reflected in Admin Company Ratings.
                </p>
              </div>

              {myReviews.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                  You have not submitted any reviews yet. Click <strong>Write a Review</strong> on a delivered order above to share your experience.
                </div>
              ) : (
                <div className="space-y-4">
                  {myReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200/80">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-extrabold text-emerald-950">
                              {rev.company_name}
                            </span>
                            {rev.is_verified_purchase && (
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3" /> Verified Purchase
                                {rev.order_id ? ` · ${rev.order_id}` : ''}
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                rev.moderation_status === 'Published'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : rev.moderation_status === 'Under Investigation'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-rose-50 text-rose-800 border-rose-200'
                              }`}
                            >
                              {rev.moderation_status}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-700">
                            Product: {rev.product_name}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-slate-500">
                            Submitted: {String(rev.created_at).slice(0, 16)}
                          </span>
                          {rev.canEdit ? (
                            <button
                              type="button"
                              onClick={() => openEditReviewModal(rev)}
                              className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit Review</span>
                            </button>
                          ) : (
                            <span
                              title={rev.editLockedReason || 'Editing locked by policy'}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 text-[10px] font-semibold inline-flex items-center gap-1"
                            >
                              <Lock className="w-3 h-3" /> Edit Locked
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                          <span className="font-semibold text-slate-600">Company Rating</span>
                          <span className="inline-flex items-center gap-1.5">
                            <ReadOnlyGoldStars rating={rev.company_rating} />
                            <strong className="font-mono text-emerald-950">{rev.company_rating}/5</strong>
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                          <span className="font-semibold text-slate-600">Product Rating</span>
                          <span className="inline-flex items-center gap-1.5">
                            <ReadOnlyGoldStars rating={rev.product_rating} />
                            <strong className="font-mono text-emerald-950">{rev.product_rating}/5</strong>
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                          <span className="font-semibold text-slate-600">Delivery Experience</span>
                          <span className="inline-flex items-center gap-1.5">
                            <ReadOnlyGoldStars rating={rev.delivery_rating} />
                            <strong className="font-mono text-emerald-950">{rev.delivery_rating}/5</strong>
                          </span>
                        </div>
                      </div>

                      <div className="text-xs space-y-1">
                        {rev.feedback_title && (
                          <p className="font-bold text-slate-900">{rev.feedback_title}</p>
                        )}
                        <p className="text-slate-700 leading-relaxed">{rev.feedback_text}</p>
                        {rev.edited_at && (
                          <p className="text-[10px] text-slate-400">
                            Edited on {String(rev.edited_at).slice(0, 16)} (Edits: {rev.edit_count})
                          </p>
                        )}
                        {!rev.canEdit && rev.editLockedReason && (
                          <p className="text-[11px] text-amber-800">{rev.editLockedReason}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* SECTION 3: COMMUNITY VERIFIED REVIEWS */}
            {communityReviews.length > 0 && (
              <section className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs space-y-4">
                <h2 className="text-base font-extrabold text-emerald-950 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-700" />
                  <span>Recent Farmer Community Reviews ({communityReviews.length})</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {communityReviews.slice(0, 8).map((rev) => (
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
                      <div className="flex flex-wrap items-center gap-3 text-[11px]">
                        <span className="inline-flex items-center gap-1">
                          Company: <ReadOnlyGoldStars rating={rev.company_rating} />
                        </span>
                        <span className="inline-flex items-center gap-1">
                          Product: <ReadOnlyGoldStars rating={rev.product_rating} />
                        </span>
                        <span className="inline-flex items-center gap-1">
                          Delivery: <ReadOnlyGoldStars rating={rev.delivery_rating} />
                        </span>
                      </div>
                      <p className="text-slate-600 line-clamp-2">{rev.feedback_text}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* WRITE / EDIT REVIEW MODAL */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-emerald-200 max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-mono font-bold text-emerald-700">
                  {modalMode === 'edit'
                    ? `Edit Verified Review · Order #${selectedOrder.orderId || ''}`
                    : `Verified Delivered Order #${selectedOrder.orderId}`}
                </span>
                <h3 className="text-lg font-extrabold text-emerald-950">
                  {modalMode === 'edit' ? 'Update Your Review' : 'Write a Verified Review'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="space-y-4 text-xs">
              {/* Product Image & Auto-populated Company & Purchased Product */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                {(() => {
                  const catalogProd = AGRI_PRODUCTS_CATALOGUE.find((p) => p.id === selectedOrder.productId);
                  const pImg = catalogProd ? getProductImageSrc(catalogProd.imageKey) : '';
                  return pImg ? (
                    <img src={pImg} alt={selectedOrder.productName} className="w-14 h-14 rounded-xl object-cover border border-emerald-300 shrink-0" />
                  ) : null;
                })()}
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">Verified Delivered Order #{selectedOrder.orderId}</span>
                  <h4 className="font-extrabold text-emerald-950 text-sm truncate">{selectedOrder.productName}</h4>
                  <p className="text-slate-600 text-[11px]">Manufacturer / Company: <strong className="text-emerald-900">{selectedOrder.companyName}</strong></p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Why did you select this product?</label>
                  <input
                    type="text"
                    value={whySelected}
                    onChange={(e) => setWhySelected(e.target.value)}
                    placeholder="e.g. Recommended by neighbor, soil test recommendation"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Did it meet your expectations?</label>
                  <select
                    value={expectationsMet}
                    onChange={(e) => setExpectationsMet(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Fully met expectations">Fully met expectations</option>
                    <option value="Partially met expectations">Partially met expectations</option>
                    <option value="Did not meet expectations">Did not meet expectations</option>
                    <option value="Exceeded expectations">Exceeded expectations</option>
                  </select>
                </div>
              </div>

              {/* Primary Interactive Star Ratings */}
              <div className="space-y-2.5">
                <InteractiveStarPicker
                  label="Overall Product Rating *"
                  helper="Overall satisfaction with this product"
                  value={productRating}
                  onChange={setProductRating}
                />
                <InteractiveStarPicker
                  label="Overall Company Rating *"
                  helper="Service, support & reliability"
                  value={companyRating}
                  onChange={setCompanyRating}
                />
                <InteractiveStarPicker
                  label="Delivery Experience Rating *"
                  helper="Timeliness & condition on arrival"
                  value={deliveryRating}
                  onChange={setDeliveryRating}
                />
                <InteractiveStarPicker
                  label="Effectiveness / Personal Experience Rating *"
                  helper="Based on your farm application experience"
                  value={effectivenessRating}
                  onChange={setEffectivenessRating}
                />
                <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-amber-950 leading-snug">
                  <span className="font-bold">Important Notice:</span> Farmer ratings reflect individual personal experience and satisfaction. They do not constitute scientific proof of pesticide safety or agricultural effectiveness.
                </div>
              </div>

              {/* Optional sub-rating details */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowAdvancedRatings((p) => !p)}
                  className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  {showAdvancedRatings
                    ? 'Hide Detailed Sub-Ratings'
                    : '+ Optional: Rate Quality, Packaging, Service & Communication individually'}
                </button>
                {showAdvancedRatings && (
                  <div className="mt-2 space-y-2">
                    <InteractiveStarPicker label="Product Quality Rating" value={qualityRating} onChange={setQualityRating} />
                    <InteractiveStarPicker label="Packaging Condition Rating" value={packagingRating} onChange={setPackagingRating} />
                    <InteractiveStarPicker label="Customer Service" value={serviceRating} onChange={setServiceRating} />
                    <InteractiveStarPicker label="Company Communication" value={communicationRating} onChange={setCommunicationRating} />
                  </div>
                )}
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
                    placeholder="e.g. Excellent crop yield response"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Written Review / Experience * (Write your experience with this product)
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Share detailed experience regarding application, packaging, and results..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Optional Photo URL (Product / Package)</label>
                  <input
                    type="url"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="https://example.com/product-photo.jpg"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="flex items-center gap-2 pt-4">
                  <input
                    type="checkbox"
                    id="recommendChk"
                    checked={recommendProduct}
                    onChange={(e) => setRecommendProduct(e.target.checked)}
                    className="w-4 h-4 text-emerald-700 rounded border-slate-300 accent-emerald-700"
                  />
                  <label htmlFor="recommendChk" className="font-bold text-slate-800 cursor-pointer">
                    I recommend this product to other farmers
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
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
                  {submitting
                    ? t.common.saving
                    : modalMode === 'edit'
                      ? 'Save Review Changes'
                      : 'Submit Review'}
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
              <button
                type="button"
                onClick={() => setReportingReview(null)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
              <p className="text-slate-600">
                Review by <strong>{reportingReview.farmer_name}</strong> for{' '}
                <strong>{reportingReview.company_name}</strong>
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
