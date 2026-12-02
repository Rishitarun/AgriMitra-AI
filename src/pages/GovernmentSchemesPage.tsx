import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { MOCK_GOV_SCHEMES } from '../data/mockData';
import { getLocalizedScheme } from '../i18n/domainContent';
import {
  Landmark,
  ExternalLink,
  PhoneCall,
  CheckCircle2,
  FileText,
  Search,
  ShieldCheck,
} from 'lucide-react';

export const GovernmentSchemesPage: React.FC = () => {
  const { language, t } = useApp();

  const [filterCategory, setFilterCategory] = useState<'all' | 'state' | 'central'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSchemeId, setActiveSchemeId] = useState<string>(MOCK_GOV_SCHEMES[0].id);

  const filteredSchemes = MOCK_GOV_SCHEMES.filter((scheme) => {
    const matchesCat = filterCategory === 'all' || scheme.category === filterCategory;
    const q = searchTerm.toLowerCase();
    const loc = getLocalizedScheme(scheme, language);
    const matchesSearch =
      !q ||
      loc.name.toLowerCase().includes(q) ||
      loc.overview.toLowerCase().includes(q) ||
      loc.subsidyAmount.toLowerCase().includes(q) ||
      scheme.nameEn.toLowerCase().includes(q) ||
      scheme.nameKn.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const activeScheme =
    MOCK_GOV_SCHEMES.find((s) => s.id === activeSchemeId) || MOCK_GOV_SCHEMES[0];
  const activeLoc = getLocalizedScheme(activeScheme, language);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-200">
              <Landmark className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.schemes.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.schemes.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.schemes.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-4 mb-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterCategory === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
              }`}
            >
              {t.schemes.allSchemes}
            </button>
            <button
              onClick={() => setFilterCategory('state')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterCategory === 'state'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
              }`}
            >
              {t.schemes.stateSchemes}
            </button>
            <button
              onClick={() => setFilterCategory('central')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterCategory === 'central'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
              }`}
            >
              {t.schemes.centralSchemes}
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.schemes.searchPlaceholder}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
            />
          </div>
        </div>

        {/* Scheme Master-Detail View */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List of Schemes (Left Column) */}
          <div className="space-y-3">
            {filteredSchemes.length === 0 ? (
              <div className="bg-white rounded-2xl border border-emerald-100 p-6 text-center text-xs text-slate-500">
                {t.schemes.noMatches}
              </div>
            ) : (
              filteredSchemes.map((scheme) => {
                const isSelected = scheme.id === activeScheme.id;
                const loc = getLocalizedScheme(scheme, language);
                return (
                  <div
                    key={scheme.id}
                    onClick={() => setActiveSchemeId(scheme.id)}
                    className={`p-4 rounded-2xl border transition cursor-pointer ${
                      isSelected
                        ? 'bg-white border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                        : 'bg-white hover:bg-emerald-50/50 border-emerald-100 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                          scheme.category === 'state'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-sky-100 text-sky-900'
                        }`}
                      >
                        {scheme.category === 'state' ? t.schemes.stateBadge : t.schemes.centralBadge}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-emerald-950">{loc.name}</h4>
                    <p className="text-xs font-semibold text-emerald-700 mt-1">{loc.subsidyAmount}</p>
                  </div>
                );
              })
            )}
          </div>

          {/* Scheme Deep Details (Right 2 Columns) */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
              {/* Header */}
              <div className="pb-5 border-b border-emerald-50">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md ${
                    activeScheme.category === 'state'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-sky-100 text-sky-900'
                  }`}
                >
                  {activeScheme.category === 'state' ? t.schemes.stateTag : t.schemes.centralTag}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-emerald-950 mt-2">
                  {activeLoc.name}
                </h2>
                <div className="mt-2 p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-900">
                  {activeLoc.subsidyAmount}
                </div>
              </div>

              {/* Overview */}
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  {t.schemes.overview}
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {activeLoc.overview}
                </p>
              </div>

              {/* Eligibility Criteria */}
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  {t.schemes.eligibility}
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                  {activeLoc.eligibility.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Required Documents */}
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  {t.schemes.docs}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                  {activeLoc.requiredDocs.map((doc, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-emerald-50/40 rounded-xl border border-emerald-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      <span className="font-medium">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Application Process */}
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2">
                  {t.schemes.process}
                </h4>
                <ol className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {activeLoc.applicationProcess.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Official Link and Helpline */}
              <div className="mt-8 pt-5 border-t border-emerald-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <PhoneCall className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong className="text-slate-900">{t.schemes.helpline}</strong> {activeScheme.contactHelpline}
                  </span>
                </div>

                <a
                  href={activeScheme.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  <span>{t.schemes.visitPortal}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
