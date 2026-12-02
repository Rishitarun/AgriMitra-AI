import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { RecommendedProductsSection } from '../components/RecommendedProductsSection';
import { useApp } from '../context/AppContext';
import { FERT_IRR_CROPS_7 } from '../i18n/domainContent';
import {
  Droplets,
  CheckCircle2,
  Bell,
  Clock,
  Layers,
  Info,
} from 'lucide-react';

export const FertilizerIrrigationPage: React.FC = () => {
  const { language, t } = useApp();

  const [selectedCropId, setSelectedCropId] = useState<'ragi' | 'tomato' | 'paddy'>('ragi');
  const [reminderSet, setReminderSet] = useState<string | null>(null);

  const cropInfo =
    FERT_IRR_CROPS_7.find((c) => c.id === selectedCropId) || FERT_IRR_CROPS_7[0];

  const handleSetReminder = (stageName: string) => {
    setReminderSet(stageName);
    setTimeout(() => setReminderSet(null), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-200">
              <Droplets className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.fertIrr.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.fertIrr.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.fertIrr.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Crop Selector */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 mb-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Layers className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-bold text-slate-800">
              {t.fertIrr.selectCrop}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {FERT_IRR_CROPS_7.map((crop) => (
              <button
                key={crop.id}
                onClick={() => setSelectedCropId(crop.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  selectedCropId === crop.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                }`}
              >
                {crop.name[language]}
              </button>
            ))}
          </div>
        </div>

        {reminderSet && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl p-4 mb-6 flex items-center gap-2 shadow-xs animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">
              {reminderSet}: {t.fertIrr.reminderAdded}
            </span>
          </div>
        )}

        {/* Growth Stages Timeline */}
        <div className="space-y-6">
          {cropInfo.stages.map((st, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs hover:border-emerald-300 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {st.stage[language]}
                    </h3>
                    <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      {st.days[language]}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleSetReminder(st.stage[language])}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200 transition cursor-pointer self-start sm:self-auto"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{t.fertIrr.setReminder}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Fertilizer Dosage */}
                <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
                  <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider block mb-1">
                    🌿 {t.fertIrr.fertDosage}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-1">
                    {st.fertilizers[language]}
                  </p>
                </div>

                {/* Irrigation Water */}
                <div className="bg-sky-50/50 p-4 rounded-2xl border border-sky-100">
                  <span className="text-xs font-bold text-sky-900 uppercase tracking-wider block mb-1">
                    💧 {t.fertIrr.waterReq}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-1">
                    {st.irrigation[language]}
                  </p>
                </div>
              </div>

              {/* Cultivation Tip */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-600">
                <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">{t.fertIrr.fieldTip}</strong>{' '}
                  {st.tips[language]}
                </span>
              </div>
            </div>
          ))}
        </div>

        <RecommendedProductsSection
          conditionType="Nutrient Deficiency"
          crop={cropInfo.name.en}
          query={`${cropInfo.name.en} fertilizer organic`}
          pageContext="fertilizer"
          pesticideNeeded={false}
        />
      </div>
    </div>
  );
};
