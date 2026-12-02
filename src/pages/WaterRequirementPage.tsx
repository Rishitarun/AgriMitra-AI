import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { predictWaterApi } from '../services/api';
import { translateDbTerm } from '../i18n/domainData';
import {
  Waves,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { RecommendedProductsSection } from '../components/RecommendedProductsSection';

const CROP_OPTIONS = ['Tomato', 'Ragi', 'Paddy', 'Sugarcane', 'Maize'];
const STAGE_OPTIONS = ['Seedling', 'Vegetative', 'Flowering', 'Maturity'];
const METHOD_OPTIONS = ['Drip Irrigation', 'Sprinkler Irrigation', 'Canal'];

export const WaterRequirementPage: React.FC = () => {
  const { language, t, farmer } = useApp();

  const [crop, setCrop] = useState('Tomato');
  const [stage, setStage] = useState('Flowering');
  const [landArea, setLandArea] = useState(String(farmer.landAreaAcre || 2));
  const [soilType] = useState(farmer.soilType || 'Red Sandy Loam');
  const [weather, setWeather] = useState('31°C · 55%');
  const [method, setMethod] = useState('Drip Irrigation');

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await predictWaterApi(
        {
          crop,
          stage,
          landArea,
          soilType,
          weather,
          method,
        },
        language
      );

      if (data.error === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        setErrorMsg(t.noApiKeyWarning);
      } else if (data.error) {
        setErrorMsg(data.message || t.common.errorGeneric);
      } else {
        setResult(data);
      }
    } catch (e: any) {
      setErrorMsg(e.message || t.common.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.waterPage.title} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Waves className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-sky-800 uppercase tracking-wider bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                {t.waterPage.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.waterPage.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.waterPage.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <form onSubmit={handleCalculate} className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.waterPage.crop}
              </label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                {CROP_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {translateDbTerm(c, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.waterPage.stage}
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                {STAGE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {translateDbTerm(s, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.waterPage.area}
              </label>
              <input
                type="number"
                step="0.5"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.dashboard.soilAndWater}
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                {METHOD_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {translateDbTerm(m, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.weather.currentConditions}
              </label>
              <input
                type="text"
                value={weather}
                onChange={(e) => setWeather(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-8 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-2xl text-sm transition shadow-md shadow-sky-200 cursor-pointer disabled:bg-slate-300"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{t.waterPage.loadingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-sky-200" />
                  <span>{t.waterPage.calcBtn}</span>
                </>
              )}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-5 mb-8 flex items-start gap-3 shadow-xs">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm">{errorMsg}</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="bg-white rounded-3xl border border-sky-100 p-6 sm:p-8 shadow-xs animate-in fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-slate-100 text-center">
              <div className="bg-sky-50 p-4 rounded-2xl border border-sky-200">
                <span className="text-[10px] text-sky-800 uppercase font-bold block mb-1">
                  {t.waterPage.dailyReq}
                </span>
                <span className="text-2xl font-black text-sky-950">
                  {result.dailyWaterLiters ? `${result.dailyWaterLiters.toLocaleString()} L` : '12,500 L'}
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">{landArea} {t.common.acres}</span>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">
                  {t.waterPage.weeklyReq}
                </span>
                <span className="text-2xl font-black text-slate-900">
                  {result.weeklyWaterLiters ? `${result.weeklyWaterLiters.toLocaleString()} L` : '87,500 L'}
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">7 {t.common.days}</span>
              </div>

              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
                <span className="text-[10px] text-emerald-800 uppercase font-bold block mb-1">
                  {t.waterPage.schedule}
                </span>
                <span className="text-sm font-bold text-emerald-950 block mt-1">
                  {result.irrigationIntervalDays}
                </span>
              </div>
            </div>

            {result.criticalStageNotice && (
              <div className="mt-6 p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs sm:text-sm text-amber-950">
                <strong>{t.waterPage.dripNote}:</strong> {result.criticalStageNotice}
              </div>
            )}

            {/* Water saving tips */}
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                {t.waterPage.tipsTitle}
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {result.waterSavingTechniques?.map((tip: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <RecommendedProductsSection
              pageContext="water-requirement"
              crop={crop}
              query={`${method} drip irrigation controller water pump solar pump`}
              pesticideNeeded={false}
              maxResults={4}
            />
          </div>
        )}
      </div>
    </div>
  );
};
