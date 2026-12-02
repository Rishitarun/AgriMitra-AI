import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { CROP_TIMELINES_7 } from '../i18n/domainContent';
import { getLanguageMeta } from '../i18n/languages';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';

export const CropCalendarPage: React.FC = () => {
  const { language, t } = useApp();

  const [selectedCropId, setSelectedCropId] = useState<'ragi' | 'tomato' | 'paddy'>('ragi');
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [sowingDate, setSowingDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const timelineData =
    CROP_TIMELINES_7.find((c) => c.id === selectedCropId) || CROP_TIMELINES_7[0];

  const localeStr = getLanguageMeta(language).speechLang;

  const calculateTargetDate = (offset: number) => {
    const base = new Date(sowingDate);
    base.setDate(base.getDate() + offset);
    return base.toLocaleDateString(localeStr, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const toggleMilestone = (idx: number) => {
    const key = `${selectedCropId}-${idx}`;
    setCompletedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedCount = timelineData.milestones.filter(
    (_, idx) => completedMap[`${selectedCropId}-${idx}`]
  ).length;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Calendar className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.calendarPage.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.calendarPage.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.calendarPage.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Crop & Sowing Date Input Bar */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 mb-8 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t.calendarPage.selectCrop}
            </label>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value as 'ragi' | 'tomato' | 'paddy')}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden font-semibold text-emerald-950"
            >
              {CROP_TIMELINES_7.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.cropName[language]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t.reportPage.dateLabel}
            </label>
            <input
              type="date"
              value={sowingDate}
              onChange={(e) => setSowingDate(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden font-semibold text-slate-800"
            />
          </div>

          <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl px-4 py-2.5 text-xs">
            <span className="text-slate-500 block font-semibold">
              {t.calendarPage.duration} <strong className="text-emerald-900">{timelineData.durationDays} {t.calendarPage.daysLabel}</strong>
            </span>
            <span className="text-emerald-700 font-bold block mt-0.5">
              {completedCount}/{timelineData.milestones.length} {t.calendarPage.doneText}
            </span>
          </div>
        </div>

        {completedCount === timelineData.milestones.length && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{t.calendarPage.allCompleted}</span>
          </div>
        )}

        {/* Milestone Timeline */}
        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-emerald-200">
          {timelineData.milestones.map((m, idx) => {
            const dateStr = calculateTargetDate(m.offsetDays);
            const isSowing = m.offsetDays === 0;
            const isDone = !!completedMap[`${selectedCropId}-${idx}`];

            return (
              <div key={idx} className="relative">
                {/* Milestone Node */}
                <div
                  className={`absolute -left-6 sm:-left-8 top-1 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                    isDone
                      ? 'bg-emerald-600 text-white border-white'
                      : isSowing
                      ? 'bg-emerald-600 text-white border-white ring-4 ring-emerald-200'
                      : 'bg-white text-emerald-700 border-emerald-500'
                  }`}
                >
                  {isDone ? '✓' : idx + 1}
                </div>

                <div
                  className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-xs transition ${
                    isDone ? 'border-emerald-300 bg-emerald-50/20' : 'border-emerald-100 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-50">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          {m.offsetDays > 0 ? `+${m.offsetDays}` : m.offsetDays} {t.calendarPage.daysLabel}
                        </span>
                        {isSowing && (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                            {t.calendarPage.criticalBadge}
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900 mt-1">
                        {m.stageName[language]}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50/80 px-3 py-1 rounded-xl border border-emerald-200/50">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{dateStr}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleMilestone(idx)}
                        className={`px-3 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                          isDone
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 hover:bg-emerald-100 text-slate-700'
                        }`}
                      >
                        {isDone ? t.calendarPage.completedBadge : t.calendarPage.markComplete}
                      </button>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {m.description[language]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
