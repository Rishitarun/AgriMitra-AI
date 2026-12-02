import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { RecommendedProductsSection } from '../components/RecommendedProductsSection';
import { useApp } from '../context/AppContext';
import { recommendCropsApi } from '../services/api';
import { KARNATAKA_DISTRICTS } from '../data/mockData';
import { getLocalizedDistrict, translateDbTerm } from '../i18n/domainData';
import {
  Sprout,
  MapPin,
  Layers,
  Droplets,
  Calendar,
  Sparkles,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const SOIL_OPTIONS = [
  'Red Sandy Loam',
  'Black Cotton Soil',
  'Laterite Soil',
  'Alluvial Soil',
  'Clay Loam',
];

const WATER_OPTIONS = ['Rainfed', 'Borewell', 'Canal', 'Canal & Borewell', 'Drip Irrigation'];
const SEASON_OPTIONS = ['Kharif', 'Rabi', 'Summer'];

export const CropRecommendationPage: React.FC = () => {
  const { language, t, farmer } = useApp();

  const [district, setDistrict] = useState(farmer.district || 'Mandya');
  const [soilType, setSoilType] = useState('Red Sandy Loam');
  const [soilPh, setSoilPh] = useState('6.8');
  const [nitrogen, setNitrogen] = useState('Medium');
  const [phosphorus, setPhosphorus] = useState('Medium');
  const [potassium, setPotassium] = useState('High');
  const [waterAvailability, setWaterAvailability] = useState('Canal & Borewell');
  const [season, setSeason] = useState('Kharif');
  const [landArea, setLandArea] = useState(String(farmer.landAreaAcre || 2));

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await recommendCropsApi(
        {
          district,
          soilType,
          soilPh,
          nitrogen,
          phosphorus,
          potassium,
          waterAvailability,
          season,
          landArea,
        },
        language
      );

      if (data.error === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        setErrorMsg(t.noApiKeyWarning);
        setIsLoading(false);
        return;
      }

      if (data.crops && data.crops.length > 0) {
        setResult(data);
      } else {
        setErrorMsg(t.cropRec.fetchError);
      }
    } catch (err: any) {
      setErrorMsg(err.message || t.common.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.cropRec.title} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-200">
              <Sprout className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.cropRec.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.cropRec.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.cropRec.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleRecommend} className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <h3 className="text-base font-bold text-emerald-950 mb-4 pb-2 border-b border-emerald-50 flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-600" />
            {t.cropRec.formTitle}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            {/* District */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cropRec.district}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                >
                  {KARNATAKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {getLocalizedDistrict(d, language)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Soil Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cropRec.soilType}
              </label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                {SOIL_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {translateDbTerm(st, language)}
                  </option>
                ))}
              </select>
            </div>

            {/* Soil pH */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cropRec.soilPh} ({soilPh})
              </label>
              <input
                type="range"
                min="4.5"
                max="9.0"
                step="0.1"
                value={soilPh}
                onChange={(e) => setSoilPh(e.target.value)}
                className="w-full accent-emerald-600 mt-2"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>{t.cropRec.acidic}</span>
                <span className="font-bold text-emerald-700">{t.cropRec.neutral}</span>
                <span>{t.cropRec.alkaline}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            {/* Nitrogen */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cropRec.nitrogen}
              </label>
              <select
                value={nitrogen}
                onChange={(e) => setNitrogen(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                <option value="Low">{translateDbTerm('Low', language)} (&lt; 240 kg/ha)</option>
                <option value="Medium">{translateDbTerm('Medium', language)} (240 - 480 kg/ha)</option>
                <option value="High">{translateDbTerm('High', language)} (&gt; 480 kg/ha)</option>
              </select>
            </div>

            {/* Phosphorus */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cropRec.phosphorus}
              </label>
              <select
                value={phosphorus}
                onChange={(e) => setPhosphorus(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                <option value="Low">{translateDbTerm('Low', language)} (&lt; 11 kg/ha)</option>
                <option value="Medium">{translateDbTerm('Medium', language)} (11 - 22 kg/ha)</option>
                <option value="High">{translateDbTerm('High', language)} (&gt; 22 kg/ha)</option>
              </select>
            </div>

            {/* Potassium */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cropRec.potassium}
              </label>
              <select
                value={potassium}
                onChange={(e) => setPotassium(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                <option value="Low">{translateDbTerm('Low', language)} (&lt; 110 kg/ha)</option>
                <option value="Medium">{translateDbTerm('Medium', language)} (110 - 280 kg/ha)</option>
                <option value="High">{translateDbTerm('High', language)} (&gt; 280 kg/ha)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {/* Water Availability */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cropRec.waterAvail}
              </label>
              <div className="relative">
                <Droplets className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={waterAvailability}
                  onChange={(e) => setWaterAvailability(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                >
                  {WATER_OPTIONS.map((w) => (
                    <option key={w} value={w}>
                      {translateDbTerm(w, language)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Season */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cropRec.season}
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                >
                  {SEASON_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {translateDbTerm(s, language)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Land Area */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cropRec.landArea}
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                placeholder="2"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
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
                  <span>{t.cropRec.loadingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>{t.cropRec.submitBtn}</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Error message */}
        {errorMsg && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-5 mb-8 flex items-start gap-3 shadow-xs">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs sm:text-sm">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {result.soilSuitabilityNotes && (
              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs sm:text-sm text-emerald-950">
                <span className="font-bold block mb-1">
                  {t.cropRec.summaryTitle}
                </span>
                {result.soilSuitabilityNotes}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {result.crops?.map((crop: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {crop.variety}
                        </span>
                        <h3 className="text-xl font-extrabold text-emerald-950 mt-1">
                          {crop.cropName}
                        </h3>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">
                          {t.cropRec.suitability}
                        </span>
                        <span className="text-base font-black text-emerald-600">
                          {crop.suitabilityScore || 90}%
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-4">
                      {crop.reason}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl mb-4">
                      <div>
                        <span className="text-slate-400 block text-[10px]">{t.cropRec.seasonLbl}</span>
                        <span className="font-semibold text-slate-900">{crop.season}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">{t.cropRec.durationLbl}</span>
                        <span className="font-semibold text-slate-900">{crop.durationDays}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">{t.cropRec.waterLbl}</span>
                        <span className="font-semibold text-slate-900">{crop.waterRequirement}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">{t.cropRec.yieldLbl}</span>
                        <span className="font-semibold text-emerald-700">{crop.expectedYield}</span>
                      </div>
                    </div>

                    {crop.cultivationTips && crop.cultivationTips.length > 0 && (
                      <div>
                        <span className="text-[11px] font-bold text-emerald-900 block mb-1.5">
                          {t.cropRec.tipsTitle}
                        </span>
                        <ul className="space-y-1 text-xs text-slate-700">
                          {crop.cultivationTips.map((tip: string, i: number) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <RecommendedProductsSection
              crop={result.crops?.map((c: any) => c.cropName).join(' ')}
              query={`${soilType} ${season} seed fertilizer`}
              pageContext="crop-recommend"
              pesticideNeeded={false}
            />
          </div>
        )}
      </div>
    </div>
  );
};
