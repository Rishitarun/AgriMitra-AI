import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { CameraCapture } from '../components/CameraCapture';
import { RecommendedProductsSection } from '../components/RecommendedProductsSection';
import { useApp } from '../context/AppContext';
import { detectPestApi } from '../services/api';
import { LocalizedText, PestDetectionResult } from '../types';
import { pickLoc } from '../i18n/domainData';
import {
  Bug,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ShieldAlert,
  AlertCircle
} from 'lucide-react';

interface SamplePest {
  name: LocalizedText;
  img: string;
}

const SAMPLE_PESTS: SamplePest[] = [
  {
    name: {
      kn: 'ಸೈನಿಕ ಹುಳು (Spodoptera frugiperda)',
      en: 'Fall Armyworm (Spodoptera frugiperda)',
      hi: 'फॉल आर्मीवर्म (Spodoptera frugiperda)',
      te: 'ఫాల్ ఆర్మీవార్మ్ (Spodoptera frugiperda)',
      ta: 'படைப்புழு (Spodoptera frugiperda)',
      ml: 'ഫാൾ ആർമി വേം (Spodoptera frugiperda)',
      mr: 'लष्करी अळी (Spodoptera frugiperda)',
    },
    img: 'https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=400&auto=format&fit=crop&q=60',
  },
  {
    name: {
      kn: 'ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು (Scirpophaga incertulas)',
      en: 'Yellow Stem Borer (Scirpophaga incertulas)',
      hi: 'तना छेदक कीट (Scirpophaga incertulas)',
      te: 'కాండం తొలుచు పురుగు (Scirpophaga incertulas)',
      ta: 'தண்டு துளைப்பான் (Scirpophaga incertulas)',
      ml: 'തണ്ടുതുരപ്പൻ പുഴു (Scirpophaga incertulas)',
      mr: 'खोडकिडा (Scirpophaga incertulas)',
    },
    img: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=400&auto=format&fit=crop&q=60',
  },
];

export const PestDetectionPage: React.FC = () => {
  const { language, t } = useApp();

  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PestDetectionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageCaptured = (data: string, mime: string) => {
    setImageBase64(data);
    setMimeType(mime);
    setResult(null);
    setErrorMsg(null);
  };

  const handleSelectSample = async (sample: SamplePest) => {
    try {
      const res = await fetch(sample.img);
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        setImageBase64(base64data);
        setMimeType(blob.type || 'image/jpeg');
        setResult(null);
        setErrorMsg(null);
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      console.error(e);
    }
  };

  const runAnalysis = async () => {
    if (!imageBase64) {
      setErrorMsg(t.pest.captureFirst);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await detectPestApi(imageBase64, mimeType, language);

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
      <Breadcrumb currentFeatureTitle={t.pest.title} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <Bug className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-amber-800 uppercase tracking-wider bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                {t.pest.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.pest.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.pest.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Camera */}
        <CameraCapture
          onImageCaptured={handleImageCaptured}
          title={t.camera.title}
          subtitle={t.camera.subtitle}
        />

        {/* Quick sample and Analyze button */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 mb-8 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block mb-2">
            {t.pest.sampleTitle}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {SAMPLE_PESTS.map((sample, idx) => {
              const sampleName = pickLoc(sample.name, language);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectSample(sample)}
                  className="flex items-center gap-3 p-2.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 rounded-xl text-left transition cursor-pointer"
                >
                  <img
                    src={sample.img}
                    alt={sampleName}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <span className="text-xs font-bold text-slate-800 line-clamp-1">{sampleName}</span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-center">
            <button
              onClick={runAnalysis}
              disabled={isLoading || !imageBase64}
              className={`flex items-center gap-2 px-8 py-3.5 rounded-2xl font-bold text-sm shadow-md transition cursor-pointer ${
                isLoading || !imageBase64
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  : 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-200'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{t.pest.analyzingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-200" />
                  <span>{t.pest.analyzeBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-5 mb-8 flex items-start gap-3 shadow-xs">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm">{errorMsg}</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="bg-white rounded-3xl border border-emerald-200 shadow-sm p-6 sm:p-8 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-emerald-50">
              <div>
                <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  {result.scientificName || t.pest.badge}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-emerald-950 mt-1">
                  {result.pestName}
                </h2>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-2xl text-center self-start sm:self-auto">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">
                  {t.confidence}
                </span>
                <span className="text-xl font-black text-emerald-700">
                  {result.confidenceLevel || '90%'}
                </span>
              </div>
            </div>

            {/* Damage description */}
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                {t.pest.damageDesc}
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                {result.damageDescription}
              </p>
            </div>

            {/* Affected Crops */}
            {result.affectedCrops && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-700">
                  {t.pest.affectedCrops}
                </span>
                {result.affectedCrops.map((c, i) => (
                  <span key={i} className="px-2.5 py-1 bg-slate-100 rounded-lg font-medium text-slate-800">
                    {c}
                  </span>
                ))}
              </div>
            )}

            {/* Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-200">
                <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {t.pest.bioControl}
                </h4>
                <ul className="space-y-2 text-xs text-slate-800">
                  {result.biologicalControl?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  {t.pest.chemControl}
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {result.chemicalControl?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Preventive measures */}
            {result.preventiveMeasures && (
              <div className="mt-6 p-4 bg-white rounded-2xl border border-emerald-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-emerald-600" />
                  {t.preventionTitle}
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {result.preventiveMeasures.map((p, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <RecommendedProductsSection
              conditionType="Viral / Pest Infestation"
              crop={result.affectedCrops?.join(' ')}
              query={`${result.pestName} ${result.scientificName || ''}`}
              pageContext="pest"
              pesticideNeeded={true}
            />
          </div>
        )}
      </div>
    </div>
  );
};
