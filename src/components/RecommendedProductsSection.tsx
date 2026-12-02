import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Info,
  PackageCheck,
  ShieldAlert,
  ShoppingBag,
  Sprout,
  Tag,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AgriProductCategory,
  AgriProductItem,
  CATEGORY_LABELS_7,
  getLocalizedProductName,
  matchRecommendedProducts,
} from '../data/agriProducts';
import { getProductImageSrc } from '../data/agriProductImages';
import { recommendProductsApi } from '../services/api';

interface RecommendedProductsSectionProps {
  conditionType?: string;
  crop?: string;
  query?: string;
  detectedDisease?: string;
  pesticideNeeded?: boolean;
  pageContext:
    | 'disease'
    | 'pest'
    | 'crop-recommend'
    | 'fertilizer'
    | 'growth'
    | 'water-requirement'
    | 'chatbot'
    | 'search';
  categoryFilter?: AgriProductCategory | 'ALL';
  maxResults?: number;
  title?: string;
}

export const RecommendedProductsSection: React.FC<RecommendedProductsSectionProps> = ({
  conditionType,
  crop,
  query,
  detectedDisease,
  pesticideNeeded,
  pageContext,
  categoryFilter = 'ALL',
  maxResults = 3,
  title,
}) => {
  const { language, t } = useApp();
  const [products, setProducts] = useState<AgriProductItem[]>(() =>
    matchRecommendedProducts({
      conditionType,
      crop,
      query,
      detectedDisease,
      pesticideNeeded,
      pageContext,
      categoryFilter,
      maxResults,
    })
  );

  useEffect(() => {
    let active = true;
    const localMatched = matchRecommendedProducts({
      conditionType,
      crop,
      query,
      detectedDisease,
      pesticideNeeded,
      pageContext,
      categoryFilter,
      maxResults,
    });
    setProducts(localMatched);

    if (categoryFilter === 'ALL') {
      recommendProductsApi(
        {
          conditionType,
          crop,
          query,
          detectedDisease,
          pesticideNeeded,
          pageContext,
          maxResults,
        },
        language
      )
        .then((res) => {
          if (active && res && Array.isArray(res.products)) {
            setProducts(res.products);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [
    conditionType,
    crop,
    query,
    detectedDisease,
    pesticideNeeded,
    pageContext,
    categoryFilter,
    maxResults,
    language,
  ]);

  if (conditionType === 'Unclear') {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 sm:p-6 mt-6 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-950">
          <p className="font-bold">{title || t.recommendedProducts.sectionTitle}</p>
          <p className="mt-1">{t.recommendedProducts.unclearSkipNote}</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return null;
  }

  const showNoPesticideNotice =
    conditionType === 'Healthy' ||
    conditionType === 'Nutrient Deficiency' ||
    pesticideNeeded === false ||
    pageContext === 'fertilizer' ||
    pageContext === 'water-requirement';

  return (
    <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs mt-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-emerald-50">
        <div>
          <h4 className="text-base sm:text-lg font-black text-emerald-950 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-600" />
            {title || t.recommendedProducts.sectionTitle}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.recommendedProducts.subtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 self-start sm:self-auto">
          <PackageCheck className="w-3.5 h-3.5" />
          {products.length}
        </span>
      </div>

      {showNoPesticideNotice && (
        <div className="mt-4 p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
          {conditionType === 'Healthy' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          )}
          <span>
            {conditionType === 'Healthy'
              ? t.recommendedProducts.healthyNote
              : t.recommendedProducts.noPesticideNote}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
        {products.map((item) => {
          const localizedName = getLocalizedProductName(item, language);
          const catLabel =
            CATEGORY_LABELS_7[item.category][language] ||
            CATEGORY_LABELS_7[item.category].en;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between bg-slate-50/70 rounded-2xl border border-slate-200 hover:border-emerald-300 transition overflow-hidden shadow-2xs"
            >
              <div>
                {/* Image + Category + Availability */}
                <div className="relative bg-white p-3 h-44 flex items-center justify-center border-b border-slate-100">
                  <img
                    src={getProductImageSrc(item.imageKey)}
                    alt={localizedName}
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold">
                    {catLabel}
                  </span>
                  {item.equipmentType && (
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-900/85 text-white text-[10px] font-bold flex items-center gap-1">
                      <Wrench className="w-2.5 h-2.5" />
                      {item.equipmentType}
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wide block">
                        {item.brand}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 shrink-0">
                        {item.availabilityStatus}
                      </span>
                    </div>
                    <h5 className="text-sm font-black text-slate-900 leading-snug mt-1">
                      {localizedName}
                    </h5>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {item.localizedShortDesc?.[language] || item.shortDesc}
                    </p>
                  </div>

                  {item.specifications && item.specifications.length > 0 && (
                    <div className="text-[11px] text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="font-bold text-slate-800 block text-[10px] uppercase mb-1">
                        {t.recommendedProducts.specsLabel}
                      </span>
                      <ul className="space-y-0.5 list-disc list-inside text-[11px] text-slate-600">
                        {item.specifications.slice(0, 3).map((spec, idx) => (
                          <li key={idx}>{spec}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="text-xs text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200/80">
                    <span className="font-bold text-emerald-900 block text-[10px] uppercase">
                      {t.recommendedProducts.whyRecommended}
                    </span>
                    <p className="mt-0.5 leading-relaxed">{item.whyRecommended}</p>
                  </div>

                  <div className="text-[11px] text-slate-600 flex items-start gap-1.5">
                    <Sprout className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>{t.recommendedProducts.suitableCrops}:</strong>{' '}
                      {item.suitableCrops.join(', ')}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-700 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-100">
                    <strong className="text-emerald-950 block text-[10px] uppercase">
                      {t.recommendedProducts.dosageLabel}
                    </strong>
                    <p className="mt-0.5">{item.dosageAndUsage}</p>
                  </div>

                  <div className="text-[11px] text-amber-950 bg-amber-50 p-2.5 rounded-xl border border-amber-200/80 flex items-start gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-[10px] uppercase">
                        {t.recommendedProducts.safetyLabel}
                      </strong>
                      <span>{item.safetyPrecautions}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-2.5 border-t border-slate-200/70 bg-white flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-700 font-semibold">
                  <Tag className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{item.indicativePrice}</span>
                </div>
                <a
                  href={item.buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-xs"
                >
                  <span>
                    {t.agriAds.buyNowBtn} — {item.sellerPortal}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {item.alternativeSellers && item.alternativeSellers.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500 pt-0.5">
                    <span className="font-semibold">{t.recommendedProducts.altSellersLabel}</span>
                    {item.alternativeSellers.map((alt) => (
                      <a
                        key={alt.portal}
                        href={alt.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 text-emerald-800 font-semibold border border-slate-200 transition"
                      >
                        {alt.portal}
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
