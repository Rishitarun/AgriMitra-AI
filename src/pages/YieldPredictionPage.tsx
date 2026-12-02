import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { predictYieldApi } from '../services/api';
import { translateDbTerm } from '../i18n/domainData';
import {
  BarChart3,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Thermometer,
  CloudRain,
  Droplets,
  AlertCircle
} from 'lucide-react';

const CROP_OPTIONS = ['Ragi', 'Tomato', 'Paddy', 'Maize', 'Sugarcane', 'Cotton'];
const SOIL_OPTIONS = ['Red Sandy Loam', 'Black Cotton Soil', 'Laterite Soil'];
const IRRIGATION_OPTIONS = ['Rainfed', 'Drip Irrigation', 'Canal', 'Sprinkler Irrigation'];

export const YieldPredictionPage: React.FC = () => {
  const { language, t, farmer } = useApp();

  const [crop, setCrop] = useState('Ragi');
  const [landArea, setLandArea] = useState(String(farmer.landAreaAcre || 2));
  const [soilType, setSoilType] = useState('Red Sandy Loam');
  const [rainfall, setRainfall] = useState('650');
  const [temperature, setTemperature] = useState('29');
  const [irrigation, setIrrigation] = useState('Drip Irrigation');
  const [fertilizer, setFertilizer] = useState(t.yieldPage.fertStd);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await predictYieldApi(
        {
          crop,
          landArea,
          soilType,
          rainfall,
          temperature,
          irrigation,
          fertilizer,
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
    } catch (err: any) {
      setErrorMsg(err.message || t.common.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.yieldPage.title} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-200">
              <BarChart3 className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.yieldPage.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.yieldPage.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.yieldPage.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <form onSubmit={handlePredict} className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.yieldPage.crop}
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
                {t.yieldPage.landArea}
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.yieldPage.soil}
              </label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                {SOIL_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {translateDbTerm(s, language)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.yieldPage.rainfall} (mm)
              </label>
              <div className="relative">
                <CloudRain className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  value={rainfall}
                  onChange={(e) => setRainfall(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.waterPage.temp}
              </label>
              <div className="relative">
                <Thermometer className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.yieldPage.irrigation}
              </label>
              <div className="relative">
                <Droplets className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={irrigation}
                  onChange={(e) => setIrrigation(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                >
                  {IRRIGATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {translateDbTerm(opt, language)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.yieldPage.fertUsed}
            </label>
            <input
              type="text"
              value={fertilizer}
              onChange={(e) => setFertilizer(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
            />
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-sm transition shadow-md shadow-emerald-200 cursor-pointer disabled:bg-slate-300"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{t.yieldPage.loadingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>{t.yieldPage.predictBtn}</span>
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

        {/* Prediction Results */}
        {result && (
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-emerald-50">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {translateDbTerm(crop, language)} ({landArea} {t.common.acres})
                </span>
                <h3 className="text-3xl font-black text-emerald-950 mt-2">
                  {result.estimatedYieldTotal}
                </h3>
                <p className="text-xs font-bold text-emerald-600 mt-1">
                  {t.yieldPage.estPerAcre}: {result.estimatedYieldPerAcre}
                </p>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 px-6 py-3 rounded-2xl text-center self-start sm:self-auto">
                <span className="text-[10px] text-slate-500 font-bold uppercase block">
                  {t.profitPage.grossRevenue}
                </span>
                <span className="text-xl sm:text-2xl font-black text-emerald-700">
                  {result.marketValueEstimate}
                </span>
              </div>
            </div>

            {/* Factors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {t.yieldPage.factorsTitle}
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {result.positiveFactors?.map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  {t.yieldPage.confidenceRange}
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {result.limitingFactors?.map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommendations */}
            <div className="mt-6 p-5 bg-slate-50 rounded-2xl border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                {t.yieldPage.tipsTitle}
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {result.recommendationsToImprove?.map((rec: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
