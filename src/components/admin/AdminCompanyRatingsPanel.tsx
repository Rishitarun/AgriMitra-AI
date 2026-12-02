import React, { useState, useEffect, useCallback } from 'react';
import {
  Star,
  ShieldCheck,
  AlertTriangle,
  Flag,
  CheckCircle2,
  EyeOff,
  Search,
  Filter,
  Building2,
  Package,
  BarChart3,
  MessageSquareWarning,
  RefreshCw,
  X,
  Info,
  Award,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  fetchAdminCompanyReviewsApi,
  moderateAdminReviewApi,
} from '../../services/api';
import { SimpleBarChart, SimplePieChart } from '../AdminCharts';

import { getProductImageSrc } from '../../data/agriProductImages';

type SubView = 'directory' | 'products' | 'preferred' | 'reviews' | 'analytics';

const GoldStars: React.FC<{ rating: number; size?: 'sm' | 'md' | 'lg' }> = ({ rating, size = 'sm' }) => {
  const cls = size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  const rounded = Math.round(rating);
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`${cls} ${
            s <= rounded ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-100'
          }`}
        />
      ))}
    </div>
  );
};

export const AdminCompanyRatingsPanel: React.FC = () => {
  const { language, t } = useApp();

  const [subView, setSubView] = useState<SubView>('directory');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [banner, setBanner] = useState<string | null>(null);

  // Filters for Review Management tab
  const [filterCompanyId, setFilterCompanyId] = useState('All');
  const [filterProductId, setFilterProductId] = useState('All');
  const [filterRating, setFilterRating] = useState('All');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterModStatus, setFilterModStatus] = useState('All');
  const [filterVerified, setFilterVerified] = useState('all');
  const [filterComplaintsOnly, setFilterComplaintsOnly] = useState(false);

  // Filters for Product Catalogue Reviews tab
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [productCompanyFilter, setProductCompanyFilter] = useState('All');

  // Moderation modal state
  const [moderatingReview, setModeratingReview] = useState<any>(null);
  const [modStatus, setModStatus] = useState<'Published' | 'Under Investigation' | 'Flagged' | 'Hidden'>('Published');
  const [modFlagged, setModFlagged] = useState(false);
  const [modFlagReason, setModFlagReason] = useState('');
  const [modNotes, setModNotes] = useState('');
  const [savingMod, setSavingMod] = useState(false);
  const [showPolicies, setShowPolicies] = useState(false);

  const loadReviewsData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminCompanyReviewsApi({
        companyId: filterCompanyId,
        productId: filterProductId,
        rating: filterRating,
        dateFrom: filterDateFrom,
        dateTo: filterDateTo,
        moderationStatus: filterModStatus,
        verifiedOnly: filterVerified,
        complaintsOnly: filterComplaintsOnly,
        lang: language,
      });
      if (res.ok) {
        setData(res.data);
      } else {
        setBanner(res.data?.message || t.common.errorGeneric);
      }
    } finally {
      setLoading(false);
    }
  }, [
    filterCompanyId,
    filterProductId,
    filterRating,
    filterDateFrom,
    filterDateTo,
    filterModStatus,
    filterVerified,
    filterComplaintsOnly,
    language,
    t.common.errorGeneric,
  ]);

  useEffect(() => {
    loadReviewsData();
  }, [loadReviewsData]);

  const openModerationModal = (rev: any) => {
    setModeratingReview(rev);
    setModStatus(rev.moderation_status || 'Published');
    setModFlagged(Boolean(rev.is_flagged));
    setModFlagReason(rev.flag_reason || '');
    setModNotes(rev.admin_investigation_notes || '');
  };

  const handleSaveModeration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moderatingReview) return;
    setSavingMod(true);
    try {
      const res = await moderateAdminReviewApi(moderatingReview.id, {
        moderationStatus: modStatus,
        isFlagged: modFlagged || modStatus === 'Flagged',
        flagReason: modFlagReason,
        adminInvestigationNotes: modNotes,
      });
      if (res.ok) {
        setBanner(`Review ${moderatingReview.id.slice(0, 10)} updated to "${modStatus}".`);
        setModeratingReview(null);
        await loadReviewsData();
      } else {
        setBanner(res.data?.message || t.common.errorGeneric);
      }
    } finally {
      setSavingMod(false);
    }
  };

  const inspectCompanyReviews = (companyId: string) => {
    setFilterCompanyId(companyId);
    setFilterProductId('All');
    setSubView('reviews');
  };

  const inspectProductReviews = (productId: string) => {
    setFilterProductId(productId);
    setFilterCompanyId('All');
    setSubView('reviews');
  };

  const resetReviewFilters = () => {
    setFilterCompanyId('All');
    setFilterProductId('All');
    setFilterRating('All');
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterModStatus('All');
    setFilterVerified('all');
    setFilterComplaintsOnly(false);
  };

  const summary = data?.summary || {
    totalReviews: 0,
    verifiedReviewsCount: 0,
    unverifiedReviewsCount: 0,
    platformAvgCompanyRating: 0,
    platformAvgProductRating: 0,
    lowRatedCompaniesCount: 0,
    flaggedOrInvestigatingCount: 0,
    negativeFeedbackCount: 0,
  };

  const companyRatings: any[] = data?.companyRatings || [];
  const productRatings: any[] = data?.productRatings || [];
  const reviews: any[] = data?.reviews || [];
  const analytics = data?.analytics || {
    ratingDistributionChart: [],
    companyComparison: [],
    frequentlyReportedIssues: [],
    lowRatedCompanies: [],
    complaints: [],
  };
  const policies: any[] = data?.policies || [];

  const productCategories = ['All', ...Array.from(new Set(productRatings.map((p) => p.category)))];
  const filteredProducts = productRatings.filter((p) => {
    if (productCategoryFilter !== 'All' && p.category !== productCategoryFilter) return false;
    if (productCompanyFilter !== 'All' && p.companyId !== productCompanyFilter) return false;
    if (productSearch.trim()) {
      const hay = `${p.productName} ${p.companyName} ${p.category} ${p.sku}`.toLowerCase();
      if (!hay.includes(productSearch.trim().toLowerCase())) return false;
    }
    return true;
  });

  const modBadgeClass = (status: string) => {
    if (status === 'Published') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    if (status === 'Under Investigation') return 'bg-amber-50 text-amber-800 border-amber-200';
    if (status === 'Flagged') return 'bg-rose-50 text-rose-800 border-rose-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-950 flex items-center gap-2">
            <Star className="w-6 h-6 text-amber-400 fill-amber-400 shrink-0" />
            <span>{t.admin.enterprise.reviewsTitle}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{t.admin.enterprise.reviewsSub}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPolicies((prev) => !prev)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-emerald-700" />
            <span>Review Policies</span>
          </button>
          <button
            onClick={loadReviewsData}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.retry}</span>
          </button>
        </div>
      </div>

      {banner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between">
          <span>{banner}</span>
          <button onClick={() => setBanner(null)} className="font-bold hover:underline cursor-pointer">
            {t.common.close}
          </button>
        </div>
      )}

      {showPolicies && policies.length > 0 && (
        <div className="bg-white border border-emerald-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-emerald-950 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Transparent Farmer Review & Moderation Policies</span>
            </h2>
            <button onClick={() => setShowPolicies(false)} className="text-xs font-bold text-slate-500 hover:underline cursor-pointer">
              {t.common.close}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {policies.map((pol) => (
              <div key={pol.code} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <p className="font-bold text-emerald-950">
                  <span className="font-mono text-[10px] text-emerald-700 mr-1.5">{pol.code}</span>
                  {pol.title}
                </p>
                <p className="text-slate-600 mt-1">{pol.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500">Avg Partner Company Rating</p>
          <div className="flex items-center gap-2.5 mt-1.5">
            <span className="text-3xl font-extrabold text-emerald-950 font-mono tabular-nums">
              {summary.totalReviews > 0 ? summary.platformAvgCompanyRating.toFixed(1) : '—'}
            </span>
            {summary.totalReviews > 0 && <GoldStars rating={summary.platformAvgCompanyRating} size="md" />}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Product avg: {summary.totalReviews > 0 ? `${summary.platformAvgProductRating.toFixed(1)} ★` : 'No reviews yet'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500">Verified Farmer Reviews</p>
          <p className="text-3xl font-extrabold text-emerald-950 font-mono tabular-nums mt-1.5">
            {summary.verifiedReviewsCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Total active: {summary.totalReviews} · Non-order feedback: {summary.unverifiedReviewsCount}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500">Low-Rated Companies (&lt; 3.5★)</p>
          <p
            className={`text-3xl font-extrabold font-mono tabular-nums mt-1.5 ${
              summary.lowRatedCompaniesCount > 0 ? 'text-rose-700' : 'text-emerald-950'
            }`}
          >
            {summary.lowRatedCompaniesCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Negative reviews (≤ 2★): {summary.negativeFeedbackCount}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500">Flagged / Under Investigation</p>
          <p
            className={`text-3xl font-extrabold font-mono tabular-nums mt-1.5 ${
              summary.flaggedOrInvestigatingCount > 0 ? 'text-amber-700' : 'text-emerald-950'
            }`}
          >
            {summary.flaggedOrInvestigatingCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Policy moderation & dispute queue</p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-wrap gap-1.5">
        {[
          { id: 'directory' as SubView, label: `Partner Company Ratings (${companyRatings.length})`, icon: Building2 },
          { id: 'products' as SubView, label: `Product Reviews Dashboard (${productRatings.length})`, icon: Package },
          { id: 'preferred' as SubView, label: `Most Preferred Products (${(data?.mostPreferredProducts || []).length})`, icon: Star },
          { id: 'reviews' as SubView, label: `Detailed Review Management (${reviews.length})`, icon: MessageSquareWarning },
          { id: 'analytics' as SubView, label: 'Rating Analytics & Issues', icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubView(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBVIEW 1: PARTNER COMPANY DIRECTORY & STAR RATINGS */}
      {subView === 'directory' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {companyRatings.map((comp) => (
            <div
              key={comp.companyId}
              className={`bg-white border rounded-2xl p-5 space-y-4 ${
                comp.isLowRated ? 'border-rose-300' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-extrabold text-emerald-950 truncate">{comp.companyName}</h2>
                    {comp.isLowRated && (
                      <span className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold inline-flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Low-Rated Alert
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{comp.categoryFocus}</p>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="text-2xl font-extrabold text-emerald-950 font-mono tabular-nums">
                      {comp.totalReviews > 0 ? comp.overallRating.toFixed(1) : '—'}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">/ 5</span>
                  </div>
                  <GoldStars rating={comp.overallRating} size="sm" />
                </div>
              </div>

              {/* Verified count & orders */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {comp.verifiedReviewsCount} Verified Farmer Reviews
                  </span>
                  {comp.unverifiedReviewsCount > 0 && (
                    <span className="text-[11px] text-slate-500">
                      + {comp.unverifiedReviewsCount} non-order feedback
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500 font-mono">
                  {comp.productCount} products · {comp.completedOrdersCount} completed orders
                </span>
              </div>

              {/* 5-star to 1-star distribution */}
              <div className="space-y-1.5 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Star Rating Distribution
                </p>
                {comp.starDistribution.map((row: any) => (
                  <div key={row.star} className="flex items-center gap-2 text-xs">
                    <span className="w-8 font-mono font-bold text-slate-700 shrink-0">{row.star}★</span>
                    <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-300"
                        style={{ width: `${row.percentage}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-mono text-[11px] text-slate-600 tabular-nums shrink-0">
                      {row.count} ({row.percentage}%)
                    </span>
                  </div>
                ))}
              </div>

              {/* Sub-ratings: Service, Delivery, Communication */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                {[
                  { label: 'Service', val: comp.avgServiceRating },
                  { label: 'Delivery', val: comp.avgDeliveryRating },
                  { label: 'Communication', val: comp.avgCommunicationRating },
                ].map((sub) => (
                  <div key={sub.label} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase">{sub.label}</p>
                    <p className="text-sm font-extrabold text-emerald-950 font-mono mt-0.5 flex items-center justify-center gap-1">
                      {comp.totalReviews > 0 ? sub.val.toFixed(1) : '—'}
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-1 flex items-center justify-between text-xs">
                <span className="text-slate-500 truncate">
                  Contact: <span className="font-semibold text-slate-700">{comp.contactName}</span>
                </span>
                <button
                  onClick={() => inspectCompanyReviews(comp.companyId)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer"
                >
                  View Company Reviews ({comp.totalSubmittedIncludingHidden})
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBVIEW 2: PRODUCT RATINGS & REVIEWS DASHBOARD */}
      {subView === 'products' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search product, SKU, category..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-emerald-600"
              />
            </div>
            <select
              value={productCategoryFilter}
              onChange={(e) => setProductCategoryFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            >
              {productCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Product Categories' : cat}
                </option>
              ))}
            </select>
            <select
              value={productCompanyFilter}
              onChange={(e) => setProductCompanyFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="All">All Partner Companies</option>
              {companyRatings.map((c) => (
                <option key={c.companyId} value={c.companyId}>
                  {c.companyName}
                </option>
              ))}
            </select>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
              No matching products found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((prod) => {
                const img = getProductImageSrc(prod.imageKey);
                return (
                  <div
                    key={prod.productId}
                    className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-emerald-300 transition"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        {img && (
                          <img src={img} alt={prod.productName} className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold text-[10px]">
                            {prod.category}
                          </span>
                          <h3 className="font-extrabold text-slate-900 text-sm mt-1 truncate">{prod.productName}</h3>
                          <p className="text-xs font-semibold text-emerald-900 truncate">Manufacturer: {prod.companyName}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-500 block">Average Rating</span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {prod.totalReviews > 0 ? (
                              <>
                                <GoldStars rating={prod.avgProductRating} size="sm" />
                                <span className="font-mono font-bold text-emerald-950">{prod.avgProductRating.toFixed(1)}</span>
                              </>
                            ) : (
                              <span className="text-slate-400 font-semibold">No reviews yet</span>
                            )}
                          </div>
                        </div>

                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-500 block">Verified Reviews</span>
                          <span className="font-mono font-extrabold text-emerald-900 text-sm mt-0.5 block">
                            {prod.verifiedReviewsCount} <span className="text-[11px] text-slate-400 font-normal">({prod.totalReviews} total)</span>
                          </span>
                        </div>
                      </div>

                      <div className="text-xs space-y-1 text-slate-600 bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/80">
                        <p className="text-[10px] uppercase font-bold text-slate-400">Most Recent Farmer Feedback</p>
                        <p className="italic text-slate-800 line-clamp-2">"{prod.mostRecentFeedback}"</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                      <span className="text-slate-500 font-medium">
                        Recommended: <strong className="text-emerald-900">{prod.recommendPercentage}%</strong> ({prod.recommendCount || 0} farmers)
                      </span>
                      <button
                        onClick={() => inspectProductReviews(prod.productId)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Manage / Inspect ({prod.totalReviews})</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 3: MOST PREFERRED PRODUCTS */}
      {subView === 'preferred' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-black flex items-center gap-2">
              <Star className="w-6 h-6 text-amber-300 fill-amber-300" />
              <span>Most Preferred Products Ranking & Transparency</span>
            </h2>
            <p className="text-xs text-emerald-100 mt-1 max-w-3xl">
              Products are automatically ranked using a transparent formula combining average farmer star rating, verified review count, completed marketplace purchases, and farmer recommendation percentage. A minimum review threshold is applied to ensure reliable ranking without single-review bias.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-emerald-950 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Top 10 Most Preferred Products</span>
            </h3>

            {(data?.mostPreferredProducts || []).length === 0 ? (
              <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
                No product purchase or review data available for ranking yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(data.mostPreferredProducts || []).map((prod: any, idx: number) => {
                  const img = getProductImageSrc(prod.imageKey);
                  return (
                    <div key={prod.productId} className="bg-white border border-emerald-200 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-emerald-700 text-white font-black text-xs flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </div>
                      {img && (
                        <img src={img} alt={prod.productName} className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0" />
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase">{prod.category}</span>
                          <span className="text-[11px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                            Score: {prod.preferenceScore}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-slate-900 text-sm truncate">{prod.productName}</h4>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-950">
                            <GoldStars rating={prod.avgProductRating} size="sm" />
                            {prod.avgProductRating.toFixed(1)} ({prod.totalReviews} reviews)
                          </span>
                          <span>Purchases: <strong className="text-slate-900">{prod.completedPurchases}</strong></span>
                          <span>Recommended: <strong className="text-emerald-800">{prod.recommendPercentage}%</strong></span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBVIEW 3: ADMINISTRATOR REVIEW MANAGEMENT & MODERATION */}
      {subView === 'reviews' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-emerald-700" />
                <span>Filter Company & Product Reviews</span>
              </span>
              <button
                onClick={resetReviewFilters}
                className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <select
                value={filterCompanyId}
                onChange={(e) => setFilterCompanyId(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="All">All Partner Companies</option>
                {companyRatings.map((c) => (
                  <option key={c.companyId} value={c.companyId}>
                    {c.companyName}
                  </option>
                ))}
              </select>

              <select
                value={filterProductId}
                onChange={(e) => setFilterProductId(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="All">All Products</option>
                {productRatings.map((p) => (
                  <option key={p.productId} value={p.productId}>
                    {p.productName}
                  </option>
                ))}
              </select>

              <select
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="All">All Star Ratings</option>
                <option value="5">5 Stars Only</option>
                <option value="4">4 Stars Only</option>
                <option value="3">3 Stars Only</option>
                <option value="2">2 Stars Only</option>
                <option value="1">1 Star Only</option>
                <option value="low">Low Rated / Complaints (≤ 2★)</option>
              </select>

              <select
                value={filterModStatus}
                onChange={(e) => setFilterModStatus(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="All">All Moderation Statuses</option>
                <option value="Published">Published</option>
                <option value="Under Investigation">Under Investigation</option>
                <option value="Flagged">Flagged</option>
                <option value="Hidden">Hidden</option>
              </select>

              <select
                value={filterVerified}
                onChange={(e) => setFilterVerified(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="all">All Feedback Types</option>
                <option value="verified">Verified Purchases Only</option>
                <option value="unverified">Non-Order / General Feedback Only</option>
              </select>

              <input
                type="date"
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
                aria-label="From Date"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
              <input
                type="date"
                value={filterDateTo}
                onChange={(e) => setFilterDateTo(e.target.value)}
                aria-label="To Date"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />

              <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={filterComplaintsOnly}
                  onChange={(e) => setFilterComplaintsOnly(e.target.checked)}
                  className="accent-emerald-700"
                />
                <span>Complaints & Issues Only</span>
              </label>
            </div>
          </div>

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
              <Star className="w-8 h-8 text-amber-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No Farmer Reviews Match Current Filters</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                AgriMitra strictly displays real reviews submitted by verified farmers after completed purchases. No synthetic ratings or placeholder reviews are generated.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className={`bg-white border rounded-2xl p-5 space-y-3 ${
                    rev.is_flagged || rev.moderation_status === 'Flagged'
                      ? 'border-rose-300'
                      : rev.moderation_status === 'Under Investigation'
                        ? 'border-amber-300'
                        : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-emerald-950">{rev.farmer_name}</span>
                        <span className="text-xs text-slate-500">
                          · {rev.farmer_village ? `${rev.farmer_village}, ` : ''}
                          {rev.farmer_district}
                        </span>
                        {rev.is_verified_purchase ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Verified Purchase ({rev.order_id})
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-semibold">
                            General Feedback (Non-Order)
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${modBadgeClass(rev.moderation_status)}`}>
                          {rev.moderation_status}
                        </span>
                        {rev.report_count > 0 && (
                          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold inline-flex items-center gap-1">
                            <Flag className="w-3 h-3" /> Reported ({rev.report_count})
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600">
                        Company: <strong className="text-slate-900">{rev.company_name}</strong> · Product:{' '}
                        <strong className="text-slate-900">{rev.product_name}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-400">
                        {String(rev.created_at).slice(0, 16)}
                      </span>
                      <button
                        onClick={() => openModerationModal(rev)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                      >
                        Investigate / Moderate
                      </button>
                    </div>
                  </div>

                  {/* Separate Company & Product Ratings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase block">Company Rating</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <GoldStars rating={rev.company_rating} size="sm" />
                          <span className="font-mono font-bold text-emerald-950">{rev.company_rating}/5</span>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono">
                        Svc {rev.service_rating}★ · Del {rev.delivery_rating}★ · Comm {rev.communication_rating}★
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase block">Product Rating</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <GoldStars rating={rev.product_rating} size="sm" />
                          <span className="font-mono font-bold text-emerald-950">{rev.product_rating}/5</span>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono">
                        Qual {rev.quality_rating}★ · Pack {rev.packaging_rating}★ · Del {rev.delivery_rating}★
                      </div>
                    </div>
                  </div>

                  {/* Written feedback + Issue tag */}
                  <div className="text-xs space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {rev.feedback_title && (
                        <span className="font-bold text-slate-900">{rev.feedback_title}</span>
                      )}
                      {rev.issue_category && rev.issue_category !== 'None' && (
                        <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                          Reported Issue: {rev.issue_category}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-700 leading-relaxed">{rev.feedback_text}</p>
                  </div>

                  {(rev.report_reason || rev.flag_reason || rev.admin_investigation_notes) && (
                    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs space-y-1">
                      {rev.report_reason && (
                        <p className="text-rose-800">
                          <strong>User Report Reason:</strong> {rev.report_reason}
                        </p>
                      )}
                      {rev.flag_reason && (
                        <p className="text-amber-900">
                          <strong>Flag Reason:</strong> {rev.flag_reason}
                        </p>
                      )}
                      {rev.admin_investigation_notes && (
                        <p className="text-emerald-950">
                          <strong>Admin Investigation Notes ({rev.moderated_by || 'Admin'}):</strong>{' '}
                          {rev.admin_investigation_notes}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 4: RATING ANALYTICS & ISSUES */}
      {subView === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="text-sm font-extrabold text-emerald-950 mb-4">
                Partner Company Rating Comparison (Out of 5.0 ★)
              </h2>
              {analytics.companyComparison.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  No farmer reviews submitted yet to compare companies.
                </p>
              ) : (
                <div className="space-y-3">
                  {analytics.companyComparison.map((c: any) => (
                    <div key={c.companyId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800 truncate pr-2">{c.companyName}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <GoldStars rating={c.value} size="sm" />
                          <span className="font-mono font-bold text-emerald-950">
                            {c.value.toFixed(1)} ({c.verifiedReviewsCount} verified)
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${c.value < 3.5 ? 'bg-rose-600' : 'bg-amber-400'}`}
                          style={{ width: `${Math.round((c.value / 5) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="text-sm font-extrabold text-emerald-950 mb-4">
                Overall Star Rating Distribution (5★ to 1★)
              </h2>
              <SimplePieChart
                data={analytics.ratingDistributionChart || []}
                emptyText="No farmer ratings submitted yet"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="text-sm font-extrabold text-emerald-950 mb-4">
                Frequently Reported Issues Across Reviews
              </h2>
              <SimpleBarChart
                data={analytics.frequentlyReportedIssues || []}
                color="#b45309"
                emptyText="No delivery, packaging, or quality issues reported yet"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-extrabold text-emerald-950">
                Low-Rated Companies & Complaints Watchlist
              </h2>
              {(analytics.lowRatedCompanies || []).length === 0 ? (
                <div className="p-6 text-center bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500">
                  No partner companies currently fall below the 3.5★ quality threshold.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {analytics.lowRatedCompanies.map((c: any) => (
                    <div
                      key={c.companyId}
                      className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-rose-950">{c.companyName}</p>
                        <p className="text-rose-700">
                          Overall {c.overallRating.toFixed(1)}★ · {c.negativeCount} negative reviews (≤ 2★)
                        </p>
                      </div>
                      <button
                        onClick={() => inspectCompanyReviews(c.companyId)}
                        className="px-3 py-1.5 rounded-lg bg-rose-700 text-white font-semibold cursor-pointer"
                      >
                        Inspect
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADMIN INVESTIGATION & MODERATION MODAL */}
      {moderatingReview && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-emerald-200 max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-mono text-emerald-700 font-bold">
                  Review ID: {moderatingReview.id}
                </span>
                <h3 className="text-lg font-extrabold text-emerald-950">
                  Investigate & Moderate Review
                </h3>
                <p className="text-xs text-slate-500">
                  {moderatingReview.company_name} · {moderatingReview.product_name}
                </p>
              </div>
              <button
                onClick={() => setModeratingReview(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">{moderatingReview.farmer_name}</span>
                <GoldStars rating={moderatingReview.company_rating} size="sm" />
              </div>
              <p className="text-slate-600">{moderatingReview.feedback_text}</p>
            </div>

            <form onSubmit={handleSaveModeration} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Moderation Decision</label>
                <select
                  value={modStatus}
                  onChange={(e) => setModStatus(e.target.value as any)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                >
                  <option value="Published">Published (Verified & Policy Compliant)</option>
                  <option value="Under Investigation">Under Investigation (Pending Audit)</option>
                  <option value="Flagged">Flagged (Suspicious / Inappropriate)</option>
                  <option value="Hidden">Hidden (Policy Violation — Excluded from Score)</option>
                </select>
              </div>

              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={modFlagged || modStatus === 'Flagged'}
                  onChange={(e) => setModFlagged(e.target.checked)}
                  className="accent-rose-700"
                />
                <span>Mark review as flagged for suspicious or inappropriate content</span>
              </label>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Policy / Flag Reason (Optional)
                </label>
                <input
                  type="text"
                  value={modFlagReason}
                  onChange={(e) => setModFlagReason(e.target.value)}
                  placeholder="e.g. Abusive language, unverified duplicate spam, or supplier complaint escalation"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Administrator Investigation Notes
                </label>
                <textarea
                  rows={3}
                  value={modNotes}
                  onChange={(e) => setModNotes(e.target.value)}
                  placeholder="Record verification checks, company follow-up, or policy basis..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setModStatus('Hidden');
                    setModFlagged(true);
                  }}
                  className="inline-flex items-center gap-1 text-rose-700 font-semibold hover:underline cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" /> Quick Hide Violation
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModeratingReview(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={savingMod}
                    className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-60"
                  >
                    {savingMod ? t.common.saving : 'Save Moderation Decision'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
