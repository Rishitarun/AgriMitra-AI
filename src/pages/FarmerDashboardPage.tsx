import React, { useState, useEffect, useCallback } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { fetchFarmerHistoryApi } from '../services/api';
import {
  getDashboardTasks,
  getLocalizedDistrict,
  translateCropsList,
  translateDbTerm,
  WEATHER_CONDITIONS_7,
} from '../i18n/domainData';
import {
  MapPin,
  ScanEye,
  Calculator,
  CloudSun,
  TrendingUp,
  CheckCircle2,
  Calendar,
  Edit3,
  AlertTriangle,
  Bug,
  Sprout,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { FarmerPurchaseReviewsSection } from '../components/FarmerPurchaseReviewsSection';

export const FarmerDashboardPage: React.FC = () => {
  const {
    language,
    t,
    farmer,
    setIsAuthModalOpen,
    navigateTo,
    diseaseHistory,
    farmerHistory,
  } = useApp();

  const [dbProblems, setDbProblems] = useState<any[]>(farmerHistory.reports || []);
  const [dbDiseases, setDbDiseases] = useState<any[]>(farmerHistory.diseases || []);
  const [dbPests, setDbPests] = useState<any[]>(farmerHistory.pests || []);
  const [dbCrops, setDbCrops] = useState<any[]>(farmerHistory.crops || []);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const res = await fetchFarmerHistoryApi();
      if (res && res.ok) {
        setDbProblems(res.reports || []);
        setDbDiseases(res.diseases || []);
        setDbPests(res.pests || []);
        setDbCrops(res.crops || []);
      } else if (res?.error) {
        setHistoryError(res.error);
      }
    } catch (err: any) {
      setHistoryError(err?.message || t.common.errorGeneric);
    } finally {
      setHistoryLoading(false);
    }
  }, [t.common.errorGeneric]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const [doneTaskIds, setDoneTaskIds] = useState<Record<string, boolean>>({ t2: true });
  const tasks = getDashboardTasks(language).map((item) => ({
    ...item,
    done: doneTaskIds[item.id] ?? item.done,
  }));

  const toggleTask = (id: string) => {
    setDoneTaskIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Farmer Profile Hero */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-md mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-emerald-600/60">
            <div className="flex items-center gap-4">
              {farmer.profilePhotoUrl ? (
                <img
                  src={farmer.profilePhotoUrl}
                  alt={farmer.name}
                  className="w-16 h-16 rounded-3xl object-cover border border-white/30"
                />
              ) : (
                <div className="w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center font-black text-2xl border border-white/20">
                  {farmer.name.charAt(0)}
                </div>
              )}
              <div>
                <span className="text-xs uppercase tracking-wider text-emerald-200 font-bold block">
                  {t.dashboard.registeredBadge}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black mt-0.5">{farmer.name}</h1>
                <p className="text-xs text-emerald-100 flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {farmer.village ? `${farmer.village}, ` : ''}
                  {farmer.taluk ? `${farmer.taluk}, ` : ''}
                  {getLocalizedDistrict(farmer.district, language)}, {translateDbTerm(farmer.state, language)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                onClick={loadHistory}
                className="flex items-center gap-1.5 px-3 py-2 bg-white/15 hover:bg-white/25 backdrop-blur-md rounded-xl text-xs font-bold transition cursor-pointer border border-white/20"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${historyLoading ? 'animate-spin' : ''}`} />
                <span>{t.retry}</span>
              </button>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-xs font-bold transition cursor-pointer border border-white/20"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t.dashboard.editProfile}</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-xs">
            <div>
              <span className="text-emerald-200 block text-[10px] uppercase font-bold">
                {t.dashboard.farmLand}
              </span>
              <span className="text-xl sm:text-2xl font-black">
                {farmer.landAreaAcre} {translateDbTerm(farmer.landUnit, language)}
              </span>
            </div>
            <div>
              <span className="text-emerald-200 block text-[10px] uppercase font-bold">
                {t.auth.soilType}
              </span>
              <span className="text-sm font-bold truncate block">
                {translateDbTerm(farmer.soilType, language)}
              </span>
            </div>
            <div>
              <span className="text-emerald-200 block text-[10px] uppercase font-bold">
                {t.auth.irrigationSource}
              </span>
              <span className="text-sm font-bold truncate block">
                {translateDbTerm(farmer.waterSource, language)}
              </span>
            </div>
            <div>
              <span className="text-emerald-200 block text-[10px] uppercase font-bold">
                {t.dashboard.mainCrops}
              </span>
              <span className="text-sm font-bold truncate block">
                {translateCropsList(farmer.primaryCrops, language)}
              </span>
            </div>
          </div>
        </div>

        {historyError && (
          <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{historyError}</span>
          </div>
        )}

        {/* Action Widgets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Weather Glance */}
          <div
            onClick={() => navigateTo('weather-forecast')}
            className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs hover:border-emerald-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {getLocalizedDistrict(farmer.district, language)} {t.hero.weatherSuffix}
              </span>
              <CloudSun className="w-5 h-5 text-amber-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900">28°C</span>
              <span className="text-xs text-emerald-600 font-semibold">
                {WEATHER_CONDITIONS_7.PartlyCloudy[language]}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-2">{t.hero.lightShowers}</p>
          </div>

          {/* Market Price Glance */}
          <div
            onClick={() => navigateTo('market-prices')}
            className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs hover:border-emerald-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {t.hero.apmcHighlights}
              </span>
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">₹2,200</span>
              <span className="text-xs text-emerald-600 font-bold">
                +6.8% ({translateDbTerm('Tomato', language)}/{t.profitPage.quintalUnit})
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-2">{t.hero.apmcSummary}</p>
          </div>

          {/* Plant Calculator & Borewell Explorer Quick Glance */}
          <div
            onClick={() => navigateTo('plant-calculator')}
            className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs hover:border-emerald-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {t.plantCalc.title}
              </span>
              <Calculator className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-700">
                {t.plantCalc.quickStat}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-2 line-clamp-1">
              {t.plantCalc.subtitle}
            </p>
          </div>
        </div>

        {/* Farm Activities & Task Tracker + Recent Disease Scans */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Farm Task Tracker */}
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-emerald-50">
              <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                {t.dashboard.tasksTitle}
              </h3>
              <span className="text-[11px] text-slate-400">
                {tasks.filter((item) => item.done).length}/{tasks.length} {t.calendarPage.doneText}
              </span>
            </div>

            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
                    task.done
                      ? 'bg-emerald-50/40 border-emerald-200 text-slate-400 line-through'
                      : 'bg-slate-50 hover:bg-emerald-50/20 border-slate-200 text-slate-800'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition ${
                      task.done
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {task.done && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs sm:text-sm font-medium">{task.title}</p>
                    <span className="text-[10px] text-slate-400 font-normal">{task.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Disease Detection History */}
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-emerald-50">
              <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2">
                <ScanEye className="w-5 h-5 text-emerald-600" />
                {t.dashboard.recentDisTitle} ({dbDiseases.length || diseaseHistory.length})
              </h3>
              <button
                onClick={() => navigateTo('disease-detection')}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                + {t.dashboard.scansLabel}
              </button>
            </div>

            {diseaseHistory.length === 0 && dbDiseases.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-xs text-slate-500 mb-3">{t.dashboard.noDisScans}</p>
                <button
                  onClick={() => navigateTo('disease-detection')}
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t.openFeature}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {(dbDiseases.length > 0
                  ? dbDiseases.map((d) => ({
                      detectedDisease: d.detected_disease,
                      cropName: d.crop_name,
                      analyzedAt: d.detection_date?.slice(0, 10) || '-',
                      confidenceLevel: d.confidence_level || 'High',
                    }))
                  : diseaseHistory
                )
                  .slice(0, 4)
                  .map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900 block">{item.detectedDisease}</span>
                        <span className="text-[11px] text-slate-500">
                          {translateDbTerm(item.cropName, language)} • {item.analyzedAt}
                        </span>
                      </div>
                      <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md text-[10px]">
                        {translateDbTerm(item.confidenceLevel, language)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Pest & Crop Recommendation DB History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Pest Scans */}
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-emerald-50">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                <Bug className="w-4 h-4 text-emerald-600" />
                {t.admin.tabs.pest} ({dbPests.length})
              </h3>
              <button
                onClick={() => navigateTo('pest-detection')}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                + {t.dashboard.scansLabel}
              </button>
            </div>
            {dbPests.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">{t.admin.noRecords}</p>
            ) : (
              <div className="space-y-2.5">
                {dbPests.slice(0, 4).map((p) => (
                  <div key={p.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <p className="font-bold text-slate-900">{p.pest_name}</p>
                    <p className="text-[11px] text-slate-500">
                      {translateDbTerm(p.crop_name, language)} • {String(p.detection_date || '').slice(0, 10)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Crop Recommendations */}
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-emerald-50">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                <Sprout className="w-4 h-4 text-emerald-600" />
                {t.cropRec.title} ({dbCrops.length})
              </h3>
              <button
                onClick={() => navigateTo('crop-recommendation')}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                + {t.openFeature}
              </button>
            </div>
            {dbCrops.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">{t.admin.noRecords}</p>
            ) : (
              <div className="space-y-2.5">
                {dbCrops.slice(0, 4).map((c) => (
                  <div key={c.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <p className="font-bold text-emerald-900">{c.recommended_crops}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {getLocalizedDistrict(c.location, language)} • {String(c.recommendation_date || '').slice(0, 10)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submitted Agricultural Problems Tracker */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2 border-b border-emerald-50">
            <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              {t.dashboard.recentProbsTitle} ({dbProblems.length})
            </h3>
            <button
              onClick={() => navigateTo('report-problem')}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              + {t.dashboard.reportProblem}
            </button>
          </div>

          {dbProblems.length === 0 ? (
            <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
              {t.dashboard.noProbs}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dbProblems.slice(0, 6).map((p) => (
                <div key={p.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase">
                      {translateDbTerm(p.problem_category, language)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        p.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.status === 'In Progress' || p.status === 'Under Review'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {translateDbTerm(p.status, language)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{translateDbTerm(p.crop_name, language)}</p>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{p.problem_description}</p>
                  {p.admin_response && (
                    <div className="mt-2.5 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                      <span className="font-bold block text-[10px] text-emerald-700 uppercase">
                        {t.reportPage.adminResponse}
                      </span>
                      {p.admin_response}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Completed Purchases & Company/Product Reviews */}
        <FarmerPurchaseReviewsSection />
      </div>
    </div>
  );
};
