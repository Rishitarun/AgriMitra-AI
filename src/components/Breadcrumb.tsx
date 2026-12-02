import React from 'react';
import { ChevronRight, Home, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_FEATURES } from '../data/mockData';
import { getLocalizedFeature } from '../i18n/domainData';

interface BreadcrumbProps {
  currentFeatureTitle?: string;
  currentFeatureTitleEn?: string;
  currentFeatureTitleKn?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  currentFeatureTitle,
  currentFeatureTitleEn,
  currentFeatureTitleKn,
}) => {
  const { language, currentPage, navigateTo, t } = useApp();

  const feature = ALL_FEATURES.find((f) => f.id === currentPage);
  const title =
    currentFeatureTitle ||
    (feature
      ? getLocalizedFeature(feature, language).title
      : currentPage === 'report-problem'
      ? t.reportPage.title
      : currentPage === 'ratings-reviews'
      ? t.header.ratingsReviews
      : language === 'kn'
      ? currentFeatureTitleKn || t.appName
      : currentFeatureTitleEn || t.appName);

  return (
    <div className="bg-emerald-50/60 border-b border-emerald-100/80 py-2.5 px-4 sm:px-6 mb-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Breadcrumb Links */}
        <nav className="flex items-center space-x-1.5 sm:space-x-2 text-xs sm:text-sm text-slate-600">
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-1 hover:text-emerald-700 font-medium transition cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t.breadcrumbHome}</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="font-semibold text-emerald-950 truncate max-w-[200px] sm:max-w-md">
            {title}
          </span>
        </nav>

        {/* Back to Home Button */}
        <button
          onClick={() => navigateTo('home')}
          className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-200 transition shadow-2xs cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.backToHome}</span>
        </button>
      </div>
    </div>
  );
};
