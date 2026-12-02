import React, { useEffect, useState } from 'react';
import {
  ScanEye,
  Sprout,
  CloudRain,
  BotMessageSquare,
  Layers,
  Droplets,
  TrendingUp,
  Landmark,
  Users,
  LayoutDashboard,
  BarChart3,
  Bug,
  LineChart,
  Waves,
  Calculator,
  Mic,
  Sparkles,
  Calendar,
  Camera,
  BellRing,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Search,
  Loader2,
  CheckCircle2,
  X,
  Store,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_FEATURES } from '../data/mockData';
import { FeatureCardItem } from '../types';
import { getLocalizedFeature, featureMatchesSearch } from '../i18n/domainData';
import { searchAgronomyApi } from '../services/api';
import {
  ALL_PRODUCT_CATEGORIES,
  AgriProductCategory,
  CATEGORY_LABELS_7,
} from '../data/agriProducts';
import { RecommendedProductsSection } from './RecommendedProductsSection';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  ScanEye,
  Sprout,
  CloudRain,
  BotMessageSquare,
  Layers,
  Droplets,
  TrendingUp,
  Landmark,
  Users,
  LayoutDashboard,
  BarChart3,
  Bug,
  LineChart,
  Waves,
  Calculator,
  Mic,
  Sparkles,
  Calendar,
  Camera,
  BellRing,
  MapPin,
};

export const FeatureGrid: React.FC = () => {
  const { language, navigateTo, searchQuery, setSearchQuery, t } = useApp();

  const [searchInsights, setSearchInsights] = useState<{
    summary: string;
    detectedIntent: string;
    recommendedCategory: string;
    actionTips: string[];
  } | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<AgriProductCategory | 'ALL'>('ALL');
  const [showStorefront, setShowStorefront] = useState(false);

  const trimmedQuery = searchQuery.trim();

  useEffect(() => {
    if (trimmedQuery.length < 2) {
      setSearchInsights(null);
      setSearchLoading(false);
      return;
    }

    let cancelled = false;
    setSearchLoading(true);
    const timer = window.setTimeout(() => {
      searchAgronomyApi(trimmedQuery, language)
        .then((res) => {
          if (!cancelled && res?.insights) {
            setSearchInsights(res.insights);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setSearchLoading(false);
        });
    }, 450);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmedQuery, language]);

  const filteredFeatures = ALL_FEATURES.filter((f) =>
    featureMatchesSearch(f, searchQuery)
  );

  const sectionA = filteredFeatures.filter((f) => f.section === 'A');
  const sectionB = filteredFeatures.filter((f) => f.section === 'B');

  const renderCard = (feature: FeatureCardItem, idx: number) => {
    const IconComponent = ICON_MAP[feature.icon] || Sprout;
    const loc = getLocalizedFeature(feature, language);

    return (
      <div
        key={feature.id}
        onClick={() => navigateTo(feature.id)}
        className="group relative bg-white hover:bg-emerald-50/40 rounded-2xl p-5 sm:p-6 border border-emerald-100 hover:border-emerald-300 shadow-xs hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
      >
        {/* Subtle accent hover bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-green-400 opacity-0 group-hover:opacity-100 transition-opacity" />

        <div>
          {/* Header row: Icon & Badges */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100/70 group-hover:bg-emerald-600 text-emerald-800 group-hover:text-white flex items-center justify-center transition-colors duration-200 shadow-2xs">
              <IconComponent className="w-6 h-6 transition-transform group-hover:scale-110" />
            </div>

            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-slate-100 group-hover:bg-emerald-100 text-slate-600 group-hover:text-emerald-800 transition-colors">
                #{idx + 1}
              </span>
              {loc.badge && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  {loc.badge}
                </span>
              )}
            </div>
          </div>

          {/* Title & Category */}
          <div className="mb-2">
            <span className="text-[11px] font-medium text-emerald-600 uppercase tracking-wider block mb-1">
              {loc.category}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-emerald-950 transition-colors">
              {loc.title}
            </h3>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {loc.desc}
          </p>
        </div>

        {/* Card Footer with action link */}
        <div className="mt-5 pt-3 border-t border-slate-100 group-hover:border-emerald-100 flex items-center justify-between text-xs font-semibold text-emerald-700 group-hover:text-emerald-800">
          <span>{t.openFeature}</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 text-emerald-600" />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-12 pb-16">
      {trimmedQuery.length >= 2 && (
        <section className="bg-white rounded-3xl border-2 border-emerald-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-emerald-950">
                  {t.agronomySearch.panelTitle}: “{trimmedQuery}”
                </h3>
                {searchInsights?.detectedIntent && (
                  <span className="text-xs font-semibold text-emerald-700">
                    {t.agronomySearch.intentLabel}: {searchInsights.detectedIntent}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.agronomySearch.clearBtn}</span>
            </button>
          </div>

          {searchLoading ? (
            <div className="py-6 flex items-center gap-2.5 text-sm text-emerald-700 font-semibold">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t.agronomySearch.loadingText}</span>
            </div>
          ) : (
            searchInsights && (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-slate-700 leading-relaxed bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
                  {searchInsights.summary}
                </p>
                {searchInsights.actionTips && searchInsights.actionTips.length > 0 && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <h4 className="text-xs font-bold uppercase text-slate-600 mb-2">
                      {t.agronomySearch.tipsTitle}
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                      {searchInsights.actionTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )
          )}

          <RecommendedProductsSection
            query={trimmedQuery}
            pageContext="search"
            categoryFilter={selectedCategory}
            maxResults={6}
            title={t.agronomySearch.matchedInputsTitle}
          />
        </section>
      )}

      {/* VERIFIED AGRICULTURAL INPUTS & EQUIPMENT CATALOG FILTER BAR */}
      <section className="bg-white rounded-3xl border border-emerald-100 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-100 text-emerald-800 shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-emerald-950">
                {t.agronomySearch.browseCatalogTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.agronomySearch.browseCatalogSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowStorefront((prev) => !prev)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer self-start sm:self-auto"
          >
            {showStorefront || selectedCategory !== 'ALL'
              ? t.agronomySearch.clearBtn
              : t.recommendedProducts.sectionTitle}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('ALL');
              setShowStorefront(false);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              selectedCategory === 'ALL' && !showStorefront
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300'
            }`}
          >
            {t.agronomySearch.allCategoriesChip}
          </button>
          {ALL_PRODUCT_CATEGORIES.map((cat) => {
            const label = CATEGORY_LABELS_7[cat][language] || CATEGORY_LABELS_7[cat].en;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setShowStorefront(true);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                    : 'bg-emerald-50/60 text-emerald-900 border-emerald-200/70 hover:bg-emerald-100'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {(showStorefront || selectedCategory !== 'ALL') && (
          <RecommendedProductsSection
            query={trimmedQuery || 'tractor sprayer seed fertilizer drip pump'}
            pageContext="search"
            categoryFilter={selectedCategory}
            maxResults={9}
            title={
              selectedCategory === 'ALL'
                ? t.recommendedProducts.sectionTitle
                : CATEGORY_LABELS_7[selectedCategory][language] || CATEGORY_LABELS_7[selectedCategory].en
            }
          />
        )}
      </section>

      {/* SECTION A: CORE AGRICULTURE FEATURES */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 pb-3 border-b border-emerald-100/80 gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950 tracking-tight">
                {t.sectionACoreTitle}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {t.sectionACoreSubtitle}
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 bg-emerald-600 text-white rounded-full self-start sm:self-auto shadow-2xs">
            {sectionA.length} {t.header.coreFeaturesCount}
          </span>
        </div>

        {sectionA.length === 0 ? (
          <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-emerald-200">
            {t.header.noFeaturesFound}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {sectionA.map((feature, idx) => renderCard(feature, idx))}
          </div>
        )}
      </section>

      {/* SECTION B: ADVANCED AI AND SMART FARMING FEATURES */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 pb-3 border-b border-emerald-100/80 gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-700 text-white shadow-2xs">
                <Cpu className="w-5 h-5" />
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950 tracking-tight">
                {t.sectionBAdvTitle}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {t.sectionBAdvSubtitle}
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 bg-gradient-to-r from-emerald-700 to-green-600 text-white rounded-full self-start sm:self-auto shadow-2xs">
            {sectionB.length} {t.header.advFeaturesCount}
          </span>
        </div>

        {sectionB.length === 0 ? (
          <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-emerald-200">
            {t.header.noFeaturesFound}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {sectionB.map((feature, idx) => renderCard(feature, idx + 10))}
          </div>
        )}
      </section>
    </div>
  );
};
