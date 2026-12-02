import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { CameraCapture } from '../components/CameraCapture';
import { RecommendedProductsSection } from '../components/RecommendedProductsSection';
import { useApp } from '../context/AppContext';
import { monitorGrowthApi } from '../services/api';
import { translateDbTerm } from '../i18n/domainData';
import {
  LineChart,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';

const CROP_OPTIONS = ['Ragi', 'Tomato', 'Paddy', 'Maize'];

interface GrowthEntry {
  stage: string;
  date: string;
  health: number;
  note: string;
}

export const PlantGrowthMonitoringPage: React.FC = () => {
  const { language, t } = useApp();

  const [cropName, setCropName] = useState('Ragi');
  const [previousStage, setPreviousStage] = useState('Seedling');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [userHistory, setUserHistory] = useState<GrowthEntry[]>([]);

  const baselineHistory: GrowthEntry[] = [
    {
      stage: translateDbTerm('Tillering', language),
      date: `30 ${t.calendarPage.daysLabel}`,
      health: 89,
      note: `${t.growthPage.observations} • ${translateDbTerm('Optimal', language)}`,
    },
    {
      stage: translateDbTerm('Seedling', language),
      date: `15 ${t.calendarPage.daysLabel}`,
      health: 92,
      note: `${t.growthPage.stageLabel} • ${translateDbTerm('Optimal', language)}`,
    },
  ];

  const timelineHistory = [...userHistory, ...baselineHistory];

  const handleImageCaptured = (data: string, mime: string) => {
    setImageBase64(data);
    setMimeType(mime);
    setResult(null);
    setErrorMsg(null);
  };

  const handleAnalyzeGrowth = async () => {
    if (!imageBase64) {
      setErrorMsg(t.growthPage.captureFirst);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await monitorGrowthApi(imageBase64, mimeType, cropName, previousStage, language);
      if (data.error === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        setErrorMsg(t.noApiKeyWarning);
      } else if (data.error) {
        setErrorMsg(data.message || t.common.errorGeneric);
      } else {
        setResult(data);
        setUserHistory((prev) => [
          {
            stage: data.estimatedStage || t.growthPage.stageLabel,
            date: t.community.justNow,
            health: data.healthScore || 85,
            note: data.foliageVigor || t.growthPage.observations,
          },
          ...prev,
        ]);
      }
    } catch (e: any) {
      setErrorMsg(e.message || t.common.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.growthPage.title} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <LineChart className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.growthPage.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.growthPage.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.growthPage.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-4 mb-6 shadow-xs flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">{t.growthPage.cropLabel}:</span>
            <select
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-50 text-emerald-950 border border-emerald-200 rounded-xl"
            >
              {CROP_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {translateDbTerm(c, language)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">{t.growthPage.prevStageLabel}:</span>
            <select
              value={previousStage}
              onChange={(e) => setPreviousStage(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="Seedling">{translateDbTerm('Seedling', language)}</option>
              <option value="Tillering">{translateDbTerm('Tillering', language)}</option>
              <option value="Vegetative">{translateDbTerm('Vegetative', language)}</option>
              <option value="Flowering">{translateDbTerm('Flowering', language)}</option>
            </select>
          </div>
        </div>

        {/* Camera Capture */}
        <CameraCapture
          onImageCaptured={handleImageCaptured}
          title={t.growthPage.cameraTitle}
          subtitle={t.growthPage.cameraSub}
        />

        <div className="flex justify-center mb-8">
          <button
            onClick={handleAnalyzeGrowth}
            disabled={isLoading || !imageBase64}
            className={`flex items-center gap-2 px-8 py-3.5 rounded-2xl font-bold text-sm shadow-md transition cursor-pointer ${
              isLoading || !imageBase64
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{t.growthPage.analyzingBtn}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-emerald-200" />
                <span>{t.growthPage.analyzeBtn}</span>
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-5 mb-8 flex items-start gap-3 shadow-xs">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm">{errorMsg}</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs mb-8 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-emerald-50">
              <div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {translateDbTerm(cropName, language)} · {t.growthPage.stageLabel}
                </span>
                <h3 className="text-2xl font-black text-emerald-950 mt-1">
                  {result.estimatedStage}
                </h3>
              </div>

              <div className="bg-emerald-50 px-5 py-2.5 rounded-2xl border border-emerald-200 text-center">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">{t.growthPage.healthScore}</span>
                <span className="text-2xl font-black text-emerald-700">{result.healthScore || 88}/100</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold uppercase text-slate-600 mb-1">{t.growthPage.observations}</h4>
                <p className="text-xs sm:text-sm text-slate-800 font-medium">{result.foliageVigor}</p>
                <p className="text-xs text-slate-500 mt-2">{result.canopyCoverage}</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold uppercase text-slate-600 mb-1">{t.growthPage.nextMilestone}</h4>
                <p className="text-xs sm:text-sm text-slate-800 font-medium">{result.visibleGrowthChanges}</p>
                <p className="text-xs text-emerald-700 mt-2">{result.nutritionalIndicators}</p>
              </div>
            </div>

            {/* Next stage care */}
            {result.nextStageCareTips && (
              <div className="mt-6 p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                <h4 className="text-xs font-bold uppercase text-emerald-950 mb-2">
                  {t.growthPage.recommendations}
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {result.nextStageCareTips.map((tip: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <RecommendedProductsSection
              crop={cropName}
              query={`${cropName} ${result.estimatedStage || ''} ${result.nutritionalIndicators || ''} fertilizer`}
              pageContext="growth"
              pesticideNeeded={false}
            />
          </div>
        )}

        {/* Growth History Timeline */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
          <h3 className="text-base font-bold text-emerald-950 mb-4 pb-2 border-b border-emerald-50 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600" />
            {t.growthPage.stageLabel}
          </h3>

          <div className="space-y-4">
            {timelineHistory.map((h, i) => (
              <div
                key={i}
                className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-900 text-sm">{h.stage}</span>
                    <span className="text-[10px] text-slate-400">({h.date})</span>
                  </div>
                  <p className="text-slate-600">{h.note}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full text-xs">
                    {h.health}/100 {t.common.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
