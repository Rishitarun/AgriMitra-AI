/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { HomeHero } from './components/HomeHero';
import { AgriAdBanner } from './components/AgriAdBanner';
import { FeatureGrid } from './components/FeatureGrid';
import { AuthModal } from './components/AuthModal';

// Dedicated feature pages
import { PlantDiseasePage } from './pages/PlantDiseasePage';
import { CropRecommendationPage } from './pages/CropRecommendationPage';
import { WeatherForecastPage } from './pages/WeatherForecastPage';
import { AIChatbotPage } from './pages/AIChatbotPage';
import { PlantCalculatorPage } from './pages/PlantCalculatorPage';
import { FertilizerIrrigationPage } from './pages/FertilizerIrrigationPage';
import { MarketPricesPage } from './pages/MarketPricesPage';
import { GovernmentSchemesPage } from './pages/GovernmentSchemesPage';
import { FarmerCommunityPage } from './pages/FarmerCommunityPage';
import { FarmerDashboardPage } from './pages/FarmerDashboardPage';
import { YieldPredictionPage } from './pages/YieldPredictionPage';
import { PestDetectionPage } from './pages/PestDetectionPage';
import { PlantGrowthMonitoringPage } from './pages/PlantGrowthMonitoringPage';
import { WaterRequirementPage } from './pages/WaterRequirementPage';
import { CropProfitCalculatorPage } from './pages/CropProfitCalculatorPage';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';
import { FertilizerRecommendationPage } from './pages/FertilizerRecommendationPage';
import { CropCalendarPage } from './pages/CropCalendarPage';
import { BorewellDetectionPage } from './pages/BorewellDetectionPage';
import { SmartNotificationsPage } from './pages/SmartNotificationsPage';
import { LoginPortalPage } from './pages/LoginPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ReportProblemPage } from './pages/ReportProblemPage';
import { FarmerRatingsReviewsPage } from './pages/FarmerRatingsReviewsPage';
import { Sprout, Loader2 } from 'lucide-react';

const AppContent: React.FC = () => {
  const { currentPage, t, isAuthenticated, authLoading, authRole } = useApp();
  const [hasQuotaExceeded, setHasQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => {
      setHasQuotaExceeded(true);
    };

    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const quotaBanner = hasQuotaExceeded ? (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
      <span>
        {t.common.quotaWarning}{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          {t.common.quotaLinkText}
        </a>
      </span>
    </div>
  ) : null;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex flex-col items-center justify-center p-6">
        <div className="w-14 h-14 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-lg mb-4">
          <Sprout className="w-8 h-8" />
        </div>
        <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          <span>{t.appName} — {t.common.loadingApp}</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        {quotaBanner}
        <LoginPortalPage />
      </>
    );
  }

  if (authRole === 'admin') {
    return (
      <>
        {quotaBanner}
        <AdminDashboardPage />
      </>
    );
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'disease-detection':
        return <PlantDiseasePage />;
      case 'crop-recommendation':
        return <CropRecommendationPage />;
      case 'weather-forecast':
        return <WeatherForecastPage />;
      case 'ai-assistant':
        return <AIChatbotPage />;
      case 'plant-calculator':
        return <PlantCalculatorPage />;
      case 'fertilizer-irrigation':
        return <FertilizerIrrigationPage />;
      case 'market-prices':
        return <MarketPricesPage />;
      case 'gov-schemes':
        return <GovernmentSchemesPage />;
      case 'farmer-community':
        return <FarmerCommunityPage />;
      case 'farmer-dashboard':
        return <FarmerDashboardPage />;
      case 'yield-prediction':
        return <YieldPredictionPage />;
      case 'pest-detection':
        return <PestDetectionPage />;
      case 'growth-monitoring':
        return <PlantGrowthMonitoringPage />;
      case 'water-requirement':
        return <WaterRequirementPage />;
      case 'crop-profit':
        return <CropProfitCalculatorPage />;
      case 'voice-assistant':
        return <VoiceAssistantPage />;
      case 'fertilizer-recommendation':
        return <FertilizerRecommendationPage />;
      case 'crop-calendar':
        return <CropCalendarPage />;
      case 'borewell-detection':
        return <BorewellDetectionPage />;
      case 'smart-notifications':
        return <SmartNotificationsPage />;
      case 'report-problem':
        return <ReportProblemPage />;
      case 'ratings-reviews':
        return <FarmerRatingsReviewsPage />;
      case 'home':
      default:
        return (
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
            <HomeHero />
            <AgriAdBanner />
            <FeatureGrid />
          </main>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70 font-sans text-slate-800">
      {/* Mandatory Google Maps Demo Key Quota Banner */}
      {quotaBanner}

      {/* Global Header */}
      <Header />

      {/* Dynamic Main Body */}
      <div className="flex-1">{renderCurrentPage()}</div>

      {/* Farmer Login/Profile Modal */}
      <AuthModal />

      {/* Footer */}
      <footer className="bg-emerald-950 text-white py-12 border-t border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-emerald-900/80">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white">
                  {t.appName}
                </span>
                <span className="text-[10px] bg-emerald-800/80 text-emerald-200 px-2 py-0.5 rounded font-bold">
                  {t.footer.platformBadge}
                </span>
              </div>
              <p className="text-xs text-emerald-300/80 mt-1 max-w-md">
                {t.footerText}
              </p>
            </div>

            <div className="text-center md:text-right text-xs text-emerald-200/70">
              <p className="font-semibold text-emerald-100">
                {t.footer.motto}
              </p>
              <p className="text-[11px] mt-0.5">
                {t.footer.supportedLanguages}
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-emerald-400/60 gap-3">
            <p>© {new Date().getFullYear()} {t.appName}. {t.footer.rights}</p>
            <div className="flex items-center gap-4">
              <span>{t.footer.privacy}</span>
              <span>•</span>
              <span>{t.footer.guidance}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
