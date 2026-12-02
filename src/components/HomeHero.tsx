import React from 'react';
import { useApp } from '../context/AppContext';
import { getLocalizedDistrict } from '../i18n/domainData';
import {
  ScanEye,
  CloudSun,
  TrendingUp,
  Landmark,
  BotMessageSquare,
  ChevronRight,
  Sparkles,
  Mic,
  AlertTriangle
} from 'lucide-react';

export const HomeHero: React.FC = () => {
  const { language, t, farmer, navigateTo } = useApp();

  return (
    <div className="mb-10">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 text-white p-6 sm:p-10 shadow-lg mb-8">
        {/* Decorative background glow */}
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-64 h-64 rounded-full bg-teal-400/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-emerald-200 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            {t.hero.greetingPrefix} {farmer.name}!
          </h1>

          <p className="text-emerald-100 text-sm sm:text-base mt-3 leading-relaxed max-w-2xl">
            {t.hero.subtitle}
          </p>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              onClick={() => navigateTo('disease-detection')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-emerald-950 font-bold text-xs sm:text-sm hover:bg-emerald-50 transition shadow-md cursor-pointer"
            >
              <ScanEye className="w-4 h-4 text-emerald-600" />
              <span>{t.hero.scanLeaf}</span>
            </button>

            <button
              onClick={() => navigateTo('voice-assistant')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-900/60 hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm border border-emerald-500/40 transition cursor-pointer"
            >
              <Mic className="w-4 h-4 text-amber-300" />
              <span>{t.hero.voiceAssistant}</span>
            </button>

            <button
              onClick={() => navigateTo('ai-assistant')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-bold text-xs sm:text-sm border border-white/20 transition cursor-pointer"
            >
              <BotMessageSquare className="w-4 h-4 text-emerald-200" />
              <span>{t.hero.aiChatbot}</span>
            </button>

            <button
              onClick={() => navigateTo('report-problem')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs sm:text-sm transition shadow-md cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 text-emerald-950" />
              <span>{t.hero.reportProblem}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Agricultural Updates Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Update 1: Weather alert */}
        <div
          onClick={() => navigateTo('weather-forecast')}
          className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-xs hover:border-emerald-300 transition cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <CloudSun className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-sky-800 uppercase tracking-wider block">
                {getLocalizedDistrict(farmer.district, language)} {t.hero.weatherSuffix}
              </span>
              <p className="text-xs font-bold text-slate-800 line-clamp-1">
                28°C • {t.hero.lightShowers}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>

        {/* Update 2: Market rate */}
        <div
          onClick={() => navigateTo('market-prices')}
          className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-xs hover:border-emerald-300 transition cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                {t.hero.apmcHighlights}
              </span>
              <p className="text-xs font-bold text-slate-800 line-clamp-1">
                {t.hero.apmcSummary}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>

        {/* Update 3: Government subsidy */}
        <div
          onClick={() => navigateTo('gov-schemes')}
          className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-xs hover:border-emerald-300 transition cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider block">
                {t.hero.raithaSiri}
              </span>
              <p className="text-xs font-bold text-slate-800 line-clamp-1">
                {t.hero.raithaSiriSummary}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>
      </div>
    </div>
  );
};
