import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Megaphone,
  Pause,
  Play,
  ShieldCheck,
  Tag,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AGRI_PRODUCTS_CATALOGUE,
  CATEGORY_LABELS_7,
  getLocalizedProductName,
  HOME_AD_PRODUCT_IDS,
} from '../data/agriProducts';
import { getProductImageSrc } from '../data/agriProductImages';

export const AgriAdBanner: React.FC = () => {
  const { language, t } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const adProducts = HOME_AD_PRODUCT_IDS.map((id) =>
    AGRI_PRODUCTS_CATALOGUE.find((item) => item.id === id)
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  useEffect(() => {
    if (isPaused || adProducts.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % adProducts.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPaused, adProducts.length]);

  if (adProducts.length === 0) return null;

  const current = adProducts[activeIndex % adProducts.length];
  const localizedName = getLocalizedProductName(current, language);
  const localizedCategory =
    CATEGORY_LABELS_7[current.category][language] || CATEGORY_LABELS_7[current.category].en;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + adProducts.length) % adProducts.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % adProducts.length);
  };

  return (
    <section
      aria-label={t.agriAds.carouselTitle}
      className="mb-10 bg-gradient-to-br from-emerald-950 via-emerald-900 to-green-900 rounded-3xl p-5 sm:p-7 text-white shadow-lg border border-emerald-700/60 overflow-hidden"
    >
      {/* Top Sponsored Strip & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-emerald-800/80">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/40 text-[11px] font-bold uppercase tracking-wider">
            <Megaphone className="w-3.5 h-3.5" />
            {t.agriAds.sponsoredLabel}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-emerald-100 hidden sm:inline">
            {t.agriAds.carouselTitle}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? t.agriAds.playBtn : t.agriAds.pauseBtn}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold transition cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? t.agriAds.playBtn : t.agriAds.pauseBtn}</span>
          </button>

          <button
            type="button"
            onClick={handlePrev}
            aria-label={t.agriAds.prevBtn}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label={t.agriAds.nextBtn}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Single Active Ad Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 lg:col-span-3">
          <div className="relative bg-white rounded-2xl p-3 shadow-md aspect-[4/3] flex items-center justify-center overflow-hidden">
            <img
              src={getProductImageSrc(current.imageKey)}
              alt={localizedName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-xl transition-all duration-300"
            />
            <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold shadow-xs">
              {localizedCategory}
            </span>
          </div>
        </div>

        <div className="md:col-span-8 lg:col-span-9 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-200 mb-2">
              <span className="inline-flex items-center gap-1 font-semibold bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                {current.brand}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-700">
                <Tag className="w-3.5 h-3.5 text-amber-300" />
                {current.indicativePrice}
              </span>
              {current.equipmentType && (
                <span className="inline-flex items-center gap-1 font-semibold bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-700">
                  <Wrench className="w-3.5 h-3.5 text-sky-300" />
                  {current.equipmentType}
                </span>
              )}
              <span className="inline-flex items-center font-semibold bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-700/70 text-[11px] text-emerald-200">
                {current.availabilityStatus}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
              {localizedName}
            </h3>

            {current.adTagline && (
              <p className="text-xs sm:text-sm font-semibold text-amber-200 mt-1">
                {current.adTagline}
              </p>
            )}

            <p className="text-xs sm:text-sm text-emerald-100/90 mt-2.5 leading-relaxed max-w-3xl">
              {current.localizedShortDesc?.[language] || current.shortDesc}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={current.buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold text-xs sm:text-sm shadow-md transition"
              >
                <span>{t.agriAds.buyNowBtn}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href={current.buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition"
              >
                <span>{t.agriAds.viewProductBtn}</span>
                <span className="text-emerald-200">({current.sellerPortal})</span>
              </a>
            </div>

            {/* Category Indicator Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {adProducts.map((prod, idx) => {
                const catName =
                  CATEGORY_LABELS_7[prod.category][language] ||
                  CATEGORY_LABELS_7[prod.category].en;
                const isActive = idx === activeIndex % adProducts.length;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    title={catName}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition cursor-pointer ${
                      isActive
                        ? 'bg-white text-emerald-950 shadow-xs'
                        : 'bg-emerald-800/70 text-emerald-200 hover:bg-emerald-700'
                    }`}
                  >
                    {idx + 1}. {catName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
