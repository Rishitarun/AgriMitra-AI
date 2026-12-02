import React, { useState, useEffect } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { CameraCapture } from '../components/CameraCapture';
import { useApp } from '../context/AppContext';
import { fetchMyProblemReportsApi, submitProblemReportApi } from '../services/api';
import { AgriculturalProblemReport, ProblemCategory } from '../types';
import { translateDbTerm, getLocalizedDistrict } from '../i18n/domainData';
import {
  FileWarning,
  CheckCircle2,
  Clock,
  AlertCircle,
  MapPin,
  Sprout,
  MessageSquare,
  Send,
  Camera,
} from 'lucide-react';

const PROBLEM_CATEGORIES: ProblemCategory[] = [
  'Plant Disease',
  'Pest Attack',
  'Soil Problems',
  'Water Shortage',
  'Fertilizer Problems',
  'Crop Growth Problems',
  'Weather Damage',
  'Market Problems',
  'Other Agricultural Problems',
];

const URGENCY_LEVELS: Array<'Low' | 'Medium' | 'High' | 'Critical'> = [
  'Low',
  'Medium',
  'High',
  'Critical',
];

export const ReportProblemPage: React.FC = () => {
  const { language, t, farmer } = useApp();

  const [category, setCategory] = useState<ProblemCategory>('Plant Disease');
  const [cropName, setCropName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(
    [
      farmer.village,
      getLocalizedDistrict(farmer.district, language),
      translateDbTerm(farmer.state || 'Karnataka', language),
    ]
      .filter(Boolean)
      .join(', ')
  );
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
  const [urgencyLevel, setUrgencyLevel] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  const [reports, setReports] = useState<AgriculturalProblemReport[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadReports = async () => {
    setIsLoadingList(true);
    try {
      const data = await fetchMyProblemReportsApi();
      if (data && Array.isArray(data.reports)) {
        setReports(data.reports);
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const res = await submitProblemReportApi({
        problemCategory: category,
        cropName,
        problemDescription: description,
        imageRef: imageBase64,
        location,
        reportDate,
        urgencyLevel,
      });

      if (!res.ok) {
        setErrorMsg(res.data?.message || t.common.errorGeneric);
      } else {
        setSuccessMsg(t.reportPage.submitSuccess);
        setCropName('');
        setDescription('');
        setImageBase64(null);
        setShowCamera(false);
        await loadReports();
      }
    } catch {
      setErrorMsg(t.common.networkError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'In Progress':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      case 'Under Review':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.reportPage.title} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header Banner */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <FileWarning className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
                {t.reportPage.badge}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
                {t.reportPage.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.reportPage.subtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submission Form */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-extrabold text-emerald-950 mb-5 pb-3 border-b border-emerald-50">
              {t.reportPage.newTab}
            </h2>

            {successMsg && (
              <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.reportPage.categoryLabel}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProblemCategory)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                  >
                    {PROBLEM_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {translateDbTerm(c, language)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.reportPage.cropLabel}
                  </label>
                  <div className="relative">
                    <Sprout className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                      placeholder={t.reportPage.cropPlaceholder}
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.reportPage.descLabel}
                </label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.reportPage.descPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.reportPage.locationLabel}
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder={t.reportPage.locationPlaceholder}
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.reportPage.dateLabel}
                    </label>
                    <input
                      type="date"
                      required
                      value={reportDate}
                      onChange={(e) => setReportDate(e.target.value)}
                      className="w-full px-2.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.reportPage.urgencyLabel}
                    </label>
                    <select
                      value={urgencyLevel}
                      onChange={(e) => setUrgencyLevel(e.target.value as 'Low' | 'Medium' | 'High' | 'Critical')}
                      className="w-full px-2.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    >
                      {URGENCY_LEVELS.map((u) => (
                        <option key={u} value={u}>
                          {translateDbTerm(u, language)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Photo Upload / Camera Toggle */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700">
                    {t.reportPage.photoLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowCamera(!showCamera)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{showCamera ? t.common.close : t.reportPage.uploadPhoto}</span>
                  </button>
                </div>

                {showCamera && (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <CameraCapture
                      onImageCaptured={(b64, mime) => {
                        const dataUrl = b64.startsWith('data:') ? b64 : `data:${mime || 'image/jpeg'};base64,${b64}`;
                        setImageBase64(dataUrl);
                      }}
                    />
                  </div>
                )}

                {imageBase64 && !showCamera && (
                  <div className="mt-2 flex items-center gap-3 p-2 bg-emerald-50 rounded-xl border border-emerald-200">
                    <img src={imageBase64} alt={t.reportPage.photoAttached} className="w-12 h-12 rounded-lg object-cover" />
                    <span className="text-xs font-medium text-emerald-900 flex-1">{t.reportPage.photoAttached}</span>
                    <button
                      type="button"
                      onClick={() => setImageBase64(null)}
                      className="text-xs text-red-700 font-semibold hover:underline cursor-pointer"
                    >
                      {t.reportPage.removePhoto}
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSubmitting ? t.reportPage.submittingBtn : t.reportPage.submitBtn}
                </span>
              </button>
            </form>
          </div>

          {/* Farmer's Submitted Reports List */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-emerald-50">
              <h2 className="text-lg font-extrabold text-emerald-950">
                {t.reportPage.historyTab}
              </h2>
              <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                {reports.length}
              </span>
            </div>

            {isLoadingList ? (
              <div className="py-12 text-center text-xs text-slate-400">{t.common.loadingApp}</div>
            ) : reports.length === 0 ? (
              <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 px-4">
                <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">{t.reportPage.emptyHistory}</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[680px] overflow-y-auto pr-1">
                {reports.map((rep) => (
                  <div key={rep.id} className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-emerald-800">
                          {translateDbTerm(rep.problem_category, language)}
                        </span>
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span className="text-xs font-semibold text-slate-700">
                          {translateDbTerm(rep.crop_name, language)}
                        </span>
                      </div>
                      <span className={`px-2.5 py-0.5 text-xs font-bold rounded-md border ${getStatusBadgeStyle(rep.status)}`}>
                        {translateDbTerm(rep.status, language)}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{rep.problem_description}</p>

                    {rep.image_ref && (
                      <img
                        src={rep.image_ref}
                        alt={rep.crop_name}
                        className="w-28 h-20 object-cover rounded-xl border border-slate-200"
                      />
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-mono tabular-nums">
                      <span>{rep.location}</span>
                      <span>·</span>
                      <span>{t.reportPage.submittedOn} {rep.report_date}</span>
                      <span>·</span>
                      <span>{t.reportPage.urgencyLabel}: {translateDbTerm(rep.urgency_level, language)}</span>
                    </div>

                    {rep.admin_response && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950 flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold block mb-0.5">{t.reportPage.adminResponse}</span>
                          <span>{rep.admin_response}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
