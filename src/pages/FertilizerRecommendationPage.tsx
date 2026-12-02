import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { RecommendedProductsSection } from '../components/RecommendedProductsSection';
import { useApp } from '../context/AppContext';
import { recommendFertilizerApi } from '../services/api';
import { translateDbTerm } from '../i18n/domainData';
import {
  Sparkles,
  Layers,
  CheckCircle2,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

const CROP_OPTIONS = ['Ragi', 'Tomato', 'Paddy', 'Maize', 'Sugarcane', 'Arecanut'];
const STAGE_OPTIONS = ['Initial / Basal', 'Tillering', 'Flowering', 'Fruiting / Grain Filling'];

export const FertilizerRecommendationPage: React.FC = () => {
  const { language, t } = useApp();

  const [crop, setCrop] = useState('Ragi');
  const [stage, setStage] = useState('Tillering');
  const [soilPh, setSoilPh] = useState('6.5');
  const [n, setN] = useState('Low');
  const [p, setP] = useState('Medium');
  const [k, setK] = useState('Medium');

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await recommendFertilizerApi({ crop, stage, soilPh, n, p, k }, language);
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
      <Breadcrumb currentFeatureTitle={t.fertAi.title} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Sparkles className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.fertAi.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.fertAi.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.fertAi.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <form onSubmit={handleRecommend} className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.fertAi.crop}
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
                {t.fertAi.stage}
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
                {t.fertAi.soilPh} ({soilPh})
              </label>
              <input
                type="range"
                min="5.0"
                max="8.5"
                step="0.1"
                value={soilPh}
                onChange={(e) => setSoilPh(e.target.value)}
                className="w-full accent-emerald-600 mt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.fertAi.nRating}
              </label>
              <select
                value={n}
                onChange={(e) => setN(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                <option value="Low">{translateDbTerm('Low', language)} (&lt; 240 kg/ha)</option>
                <option value="Medium">{translateDbTerm('Medium', language)} (240 - 480 kg/ha)</option>
                <option value="High">{translateDbTerm('High', language)} (&gt; 480 kg/ha)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.fertAi.pRating}
              </label>
              <select
                value={p}
                onChange={(e) => setP(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                <option value="Low">{translateDbTerm('Low', language)} (&lt; 11 kg/ha)</option>
                <option value="Medium">{translateDbTerm('Medium', language)} (11 - 22 kg/ha)</option>
                <option value="High">{translateDbTerm('High', language)} (&gt; 22 kg/ha)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.fertAi.kRating}
              </label>
              <select
                value={k}
                onChange={(e) => setK(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                <option value="Low">{translateDbTerm('Low', language)} (&lt; 110 kg/ha)</option>
                <option value="Medium">{translateDbTerm('Medium', language)} (110 - 280 kg/ha)</option>
                <option value="High">{translateDbTerm('High', language)} (&gt; 280 kg/ha)</option>
              </select>
            </div>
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
                  <span>{t.fertAi.loadingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>{t.fertAi.submitBtn}</span>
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
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs animate-in fade-in space-y-6">
            <div className="pb-4 border-b border-emerald-50">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.fertAi.diagnosisBadge}
              </span>
              <p className="text-sm font-semibold text-slate-800 mt-2">
                {result.nutrientStatus}
              </p>
            </div>

            {/* Primary Fertilizers Table/Cards */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600" />
                {t.fertAi.dosageTitle}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {result.primaryFertilizers?.map((fert: any, i: number) => (
                  <div key={i} className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                    <span className="text-xs font-bold text-emerald-900 block">{fert.name}</span>
                    <span className="text-xl font-black text-emerald-700 mt-1 block">{fert.dosage}</span>
                    <span className="text-[11px] text-slate-500 block mt-1">{t.fertAi.stagePrefix} {fert.stage}</span>
                    <p className="text-[11px] text-slate-600 mt-2 border-t border-emerald-100 pt-2">{fert.method}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Micronutrients & Organic */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold uppercase text-slate-900 mb-2">
                  {t.fertAi.microTitle}
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {result.micronutrientRecommendations?.map((m: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 bg-emerald-50/60 rounded-2xl border border-emerald-200">
                <h4 className="text-xs font-bold uppercase text-emerald-950 mb-2">
                  {t.fertAi.organicTitle}
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-800">
                  {result.organicAlternatives?.map((o: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Safety precautions */}
            {result.safetyPrecautions && (
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
                <h4 className="text-xs font-bold uppercase text-amber-900 mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  {t.fertAi.safetyTitle}
                </h4>
                <ul className="space-y-1 text-xs text-amber-950">
                  {result.safetyPrecautions.map((safe: string, i: number) => (
                    <li key={i}>• {safe}</li>
                  ))}
                </ul>
              </div>
            )}

            <RecommendedProductsSection
              conditionType="Nutrient Deficiency"
              crop={crop}
              query={`${crop} ${stage} N:${n} P:${p} K:${k} fertilizer`}
              pageContext="fertilizer"
              pesticideNeeded={false}
            />
          </div>
        )}
      </div>
    </div>
  );
};
