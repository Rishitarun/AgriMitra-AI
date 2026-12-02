import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  FileWarning,
  ScanEye,
  Bug,
  Layers,
  Megaphone,
  Bell,
  FileSpreadsheet,
  UserCog,
  LogOut,
  Sprout,
  Search,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Download,
  Eye,
  Send,
  ShieldCheck,
  RefreshCw,
  MapPin,
  FileSignature,
  Bot,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  fetchAdminOverviewApi,
  fetchAdminFarmersApi,
  fetchAdminFarmerDetailApi,
  updateFarmerStatusApi,
  fetchAdminProblemsApi,
  fetchAdminProblemDetailApi,
  updateAdminProblemApi,
  fetchAdminDiseaseMonitoringApi,
  fetchAdminPestMonitoringApi,
  fetchAdminSoilMonitoringApi,
  fetchAdminAnalyticsApi,
  broadcastAdminNotificationApi,
  fetchAdminNotificationsApi,
  exportAdminReportsCsvApi,
  updateProfileApi,
} from '../services/api';
import { KARNATAKA_DISTRICTS } from '../data/mockData';
import { SimpleBarChart, SimplePieChart, SimpleLineChart } from '../components/AdminCharts';
import { LanguageSelector } from '../components/LanguageSelector';
import { translateDbTerm, getLocalizedDistrict } from '../i18n/domainData';
import { AdminDemandPredictionPanel } from '../components/admin/AdminDemandPredictionPanel';
import { AdminAgreementsPanel } from '../components/admin/AdminAgreementsPanel';
import { AdminBusinessAssistantPanel } from '../components/admin/AdminBusinessAssistantPanel';
import { AdminCompanyRatingsPanel } from '../components/admin/AdminCompanyRatingsPanel';

type AdminTab =
  | 'overview'
  | 'farmers'
  | 'problems'
  | 'disease'
  | 'pest'
  | 'soil'
  | 'communication'
  | 'notifications'
  | 'exports'
  | 'profile'
  | 'demand'
  | 'agreements'
  | 'assistant'
  | 'company-reviews';

const PROBLEM_FILTER_VALUES = [
  'All',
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

export const AdminDashboardPage: React.FC = () => {
  const { authUser, logout, language, t } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Overview state
  const [overview, setOverview] = useState<any>(null);

  // Farmers state
  const [farmers, setFarmers] = useState<any[]>([]);
  const [farmerSearch, setFarmerSearch] = useState('');
  const [farmerDistrict, setFarmerDistrict] = useState('');
  const [farmerVillage, setFarmerVillage] = useState('');
  const [selectedFarmerDetail, setSelectedFarmerDetail] = useState<any>(null);

  // Problems state
  const [problems, setProblems] = useState<any[]>([]);
  const [probCategory, setProbCategory] = useState('All');
  const [probStatus, setProbStatus] = useState('All');
  const [selectedProblem, setSelectedProblem] = useState<any>(null);
  const [problemNotes, setProblemNotes] = useState<any[]>([]);
  const [editStatus, setEditStatus] = useState('Under Review');
  const [editPriority, setEditPriority] = useState('Normal');
  const [editResponse, setEditResponse] = useState('');
  const [newAdminNote, setNewAdminNote] = useState('');
  const [savingProblem, setSavingProblem] = useState(false);

  // Monitoring lists
  const [diseaseRecords, setDiseaseRecords] = useState<any[]>([]);
  const [pestRecords, setPestRecords] = useState<any[]>([]);
  const [soilRecords, setSoilRecords] = useState<any[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Analytics
  const [analytics, setAnalytics] = useState<any>(null);
  const [analyticsDateFrom, setAnalyticsDateFrom] = useState('');
  const [analyticsDateTo, setAnalyticsDateTo] = useState('');

  // Communication
  const [commTargetMode, setCommTargetMode] = useState<'all' | 'selected'>('all');
  const [selectedRecipientIds, setSelectedRecipientIds] = useState<string[]>([]);
  const [commCategory, setCommCategory] = useState('weather');
  const [commTitleEn, setCommTitleEn] = useState('');
  const [commTitleKn, setCommTitleKn] = useState('');
  const [commMsgEn, setCommMsgEn] = useState('');
  const [commMsgKn, setCommMsgKn] = useState('');
  const [commBanner, setCommBanner] = useState<string | null>(null);

  // Notifications & Logs
  const [adminNotifs, setAdminNotifs] = useState<any[]>([]);
  const [adminLogs, setAdminLogs] = useState<any[]>([]);

  // Exports
  const [exportCategory, setExportCategory] = useState('All');
  const [exportLocation, setExportLocation] = useState('');
  const [exportDateFrom, setExportDateFrom] = useState('');
  const [exportDateTo, setExportDateTo] = useState('');

  // Profile
  const [adminName, setAdminName] = useState(authUser?.full_name || '');
  const [adminMobile, setAdminMobile] = useState(authUser?.mobile_number || '');
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);
  const [adminError, setAdminError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    const res = await fetchAdminOverviewApi();
    if (res.ok) {
      setOverview(res.data);
      setAdminError(null);
    } else {
      setAdminError(res.data?.message || t.common.errorGeneric);
    }
  }, [t.common.errorGeneric]);

  const loadFarmers = useCallback(async () => {
    const res = await fetchAdminFarmersApi({
      search: farmerSearch,
      district: farmerDistrict,
      village: farmerVillage,
    });
    if (res.ok) {
      setFarmers(res.data.farmers || []);
    } else {
      setAdminError(res.data?.message || t.common.errorGeneric);
    }
  }, [farmerSearch, farmerDistrict, farmerVillage, t.common.errorGeneric]);

  const loadProblems = useCallback(async () => {
    const res = await fetchAdminProblemsApi({
      category: probCategory,
      status: probStatus,
    });
    if (res.ok) {
      setProblems(res.data.problems || []);
    } else {
      setAdminError(res.data?.message || t.common.errorGeneric);
    }
  }, [probCategory, probStatus, t.common.errorGeneric]);

  const loadMonitoring = useCallback(async () => {
    const [d, p, s] = await Promise.all([
      fetchAdminDiseaseMonitoringApi(),
      fetchAdminPestMonitoringApi(),
      fetchAdminSoilMonitoringApi(),
    ]);
    if (d.ok) setDiseaseRecords(d.data.records || []);
    if (p.ok) setPestRecords(p.data.records || []);
    if (s.ok) setSoilRecords(s.data.records || []);
    if (!d.ok || !p.ok || !s.ok) {
      setAdminError(t.common.errorGeneric);
    }
  }, [t.common.errorGeneric]);

  const loadAnalytics = useCallback(async () => {
    const res = await fetchAdminAnalyticsApi(language, analyticsDateFrom, analyticsDateTo);
    if (res.ok) setAnalytics(res.data);
    else setAdminError(res.data?.message || t.common.errorGeneric);
  }, [language, analyticsDateFrom, analyticsDateTo, t.common.errorGeneric]);

  const loadNotificationsAndLogs = useCallback(async () => {
    const res = await fetchAdminNotificationsApi();
    if (res.ok) {
      setAdminNotifs(res.data.notifications || []);
      setAdminLogs(res.data.activityLogs || []);
    } else {
      setAdminError(res.data?.message || t.common.errorGeneric);
    }
  }, [t.common.errorGeneric]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (activeTab === 'farmers' || activeTab === 'communication') loadFarmers();
    if (activeTab === 'problems' || activeTab === 'exports') loadProblems();
    if (activeTab === 'disease' || activeTab === 'pest' || activeTab === 'soil') loadMonitoring();
    if (activeTab === 'exports') loadAnalytics();
    if (activeTab === 'notifications') loadNotificationsAndLogs();
  }, [activeTab, loadFarmers, loadProblems, loadMonitoring, loadAnalytics, loadNotificationsAndLogs]);

  const openFarmerDetail = async (id: string) => {
    const res = await fetchAdminFarmerDetailApi(id);
    if (res.ok) setSelectedFarmerDetail(res.data);
  };

  const handleToggleFarmerStatus = async (id: string, current: string) => {
    const next = current === 'active' ? 'suspended' : 'active';
    await updateFarmerStatusApi(id, next);
    await loadFarmers();
    if (selectedFarmerDetail?.farmer?.id === id) {
      await openFarmerDetail(id);
    }
  };

  const openProblemDetail = async (id: string) => {
    const res = await fetchAdminProblemDetailApi(id);
    if (res.ok) {
      setSelectedProblem(res.data.report);
      setProblemNotes(res.data.notes || []);
      setEditStatus(res.data.report.status);
      setEditPriority(res.data.report.priority);
      setEditResponse(res.data.report.admin_response || '');
      setNewAdminNote('');
    }
  };

  const handleUpdateProblem = async (markResolved = false) => {
    if (!selectedProblem) return;
    setSavingProblem(true);
    try {
      const targetStatus = markResolved ? 'Resolved' : editStatus;
      const res = await updateAdminProblemApi(selectedProblem.id, {
        status: targetStatus,
        priority: editPriority,
        adminResponse: editResponse,
        noteText: newAdminNote,
      });
      if (res.ok) {
        setSelectedProblem({ ...selectedProblem, ...res.data.report });
        setProblemNotes(res.data.notes || []);
        setEditStatus(res.data.report.status);
        setNewAdminNote('');
        await loadProblems();
        await loadOverview();
      }
    } finally {
      setSavingProblem(false);
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommBanner(null);
    const res = await broadcastAdminNotificationApi({
      targetMode: commTargetMode,
      recipientUserIds: selectedRecipientIds,
      category: commCategory,
      titleEn: commTitleEn,
      titleKn: commTitleKn || commTitleEn,
      messageEn: commMsgEn,
      messageKn: commMsgKn || commMsgEn,
    });
    if (res.ok) {
      setCommBanner(t.admin.commSuccess);
      setCommTitleEn('');
      setCommTitleKn('');
      setCommMsgEn('');
      setCommMsgKn('');
      setSelectedRecipientIds([]);
    } else {
      setCommBanner(res.data?.message || t.common.errorGeneric);
    }
  };

  const handleExportCsv = async () => {
    try {
      const csvText = await exportAdminReportsCsvApi({
        category: exportCategory,
        location: exportLocation,
        dateFrom: exportDateFrom,
        dateTo: exportDateTo,
      });
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `agrimitra_problem_reports_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateProfileApi({ fullName: adminName, mobileNumber: adminMobile });
    if (res.ok) {
      setProfileSavedMsg(t.admin.adminProfileUpdated);
      setTimeout(() => setProfileSavedMsg(null), 2500);
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: `1. ${t.admin.tabs.overview}`, icon: LayoutDashboard },
    { id: 'farmers', label: `2. ${t.admin.tabs.farmers}`, icon: Users },
    { id: 'problems', label: `3. ${t.admin.tabs.problems}`, icon: FileWarning },
    { id: 'disease', label: `4. ${t.admin.tabs.disease}`, icon: ScanEye },
    { id: 'pest', label: `5. ${t.admin.tabs.pest}`, icon: Bug },
    { id: 'soil', label: `6. ${t.admin.tabs.soil}`, icon: Layers },
    { id: 'communication', label: `7. ${t.admin.tabs.communication}`, icon: Megaphone },
    { id: 'notifications', label: `8. ${t.admin.tabs.notifications}`, icon: Bell },
    { id: 'exports', label: `9. ${t.admin.tabs.exports}`, icon: FileSpreadsheet },
    { id: 'profile', label: `10. ${t.admin.tabs.profile}`, icon: UserCog },
    { id: 'demand', label: `11. ${t.admin.tabs.demand}`, icon: MapPin },
    { id: 'agreements', label: `12. ${t.admin.tabs.agreements}`, icon: FileSignature },
    { id: 'assistant', label: `13. ${t.admin.tabs.assistant}`, icon: Bot },
    { id: 'company-reviews', label: `14. ${t.admin.tabs.companyReviews}`, icon: Star },
  ];

  const getStatusClass = (status: string) => {
    if (status === 'Resolved') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    if (status === 'In Progress') return 'bg-sky-50 text-sky-800 border-sky-200';
    if (status === 'Under Review') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-800 border-slate-200';
  };

  const getCategoryOptionLabel = (val: string) =>
    val === 'All' ? t.admin.allCategories : translateDbTerm(val, language);

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-emerald-950 text-white shrink-0 border-r border-emerald-900">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-emerald-900">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-base tracking-tight block truncate">{t.appName}</span>
            <span className="text-[11px] text-emerald-300 block truncate">{t.admin.consoleTitle}</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer text-left ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'text-emerald-100/80 hover:bg-emerald-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-emerald-900">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-emerald-200 hover:bg-red-950/60 hover:text-white transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>15. {t.admin.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-emerald-950 text-white flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-emerald-900">
              <span className="font-extrabold text-base truncate">{t.admin.consoleTitle}</span>
              <button onClick={() => setMobileNavOpen(false)} className="p-1.5 rounded-lg hover:bg-emerald-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-left ${
                      active ? 'bg-emerald-700 text-white' : 'text-emerald-100/80 hover:bg-emerald-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-emerald-900">
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-emerald-200 hover:bg-red-900/50"
              >
                <LogOut className="w-4 h-4" />
                <span>15. {t.admin.signOut}</span>
              </button>
            </div>
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label={t.openFeature}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-slate-500 truncate">
              <span>{t.admin.consoleTitle}</span>
              <span className="mx-2 text-slate-300">/</span>
              <span className="text-emerald-950 font-bold">
                {navItems.find((n) => n.id === activeTab)?.label.replace(/^\d+\.\s*/, '')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <LanguageSelector variant="header" />
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-700">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span className="font-semibold max-w-[160px] truncate">{authUser?.full_name}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {adminError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{adminError}</span>
              </div>
              <button onClick={() => setAdminError(null)} className="font-bold hover:underline cursor-pointer">
                {t.common.close}
              </button>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-emerald-950">{t.admin.tabs.overview}</h1>
                  <p className="text-xs text-slate-500 mt-0.5">{t.admin.consoleSub}</p>
                </div>
                <button
                  onClick={loadOverview}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.retry}</span>
                </button>
              </div>

              {overview?.stats && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { label: t.admin.kpiFarmers, val: overview.stats.totalFarmers, sub: t.admin.farmersDirectory },
                    { label: t.admin.kpiActive, val: overview.stats.totalActiveUsers, sub: t.admin.active },
                    { label: t.admin.kpiTotalProblems, val: overview.stats.totalProblems, sub: t.admin.problemsTitle },
                    { label: t.admin.kpiPending, val: overview.stats.pendingProblems, sub: translateDbTerm('Submitted', language) },
                    {
                      label: `${translateDbTerm('Under Review', language)} / ${translateDbTerm('In Progress', language)}`,
                      val: overview.stats.underReviewProblems + overview.stats.inProgressProblems,
                      sub: `${translateDbTerm('Under Review', language)}: ${overview.stats.underReviewProblems} · ${translateDbTerm('In Progress', language)}: ${overview.stats.inProgressProblems}`,
                    },
                    { label: t.admin.kpiResolved, val: overview.stats.resolvedProblems, sub: translateDbTerm('Resolved', language) },
                    { label: t.admin.tabs.disease, val: overview.stats.totalDiseaseRequests, sub: t.admin.kpiAiScans },
                    { label: t.admin.tabs.pest, val: overview.stats.totalPestRequests, sub: t.admin.kpiAiScans },
                    { label: t.admin.tabs.soil, val: overview.stats.totalSoilRequests, sub: t.admin.kpiAiScans },
                  ].map((card) => (
                    <div key={card.label} className="bg-white border border-slate-200 rounded-2xl p-5">
                      <p className="text-xs font-semibold text-slate-500">{card.label}</p>
                      <p className="text-3xl font-extrabold text-emerald-950 font-mono tabular-nums mt-2">{card.val}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{card.sub}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Agricultural Problems */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                    <h2 className="text-sm font-bold text-emerald-950">{t.admin.recentReports}</h2>
                    <button
                      onClick={() => setActiveTab('problems')}
                      className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      {t.viewAll}
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {(overview?.recentProblems || []).map((p: any) => (
                      <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {translateDbTerm(p.problem_category, language)} · {translateDbTerm(p.crop_name, language)}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {p.farmer_name} · {p.location}
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 text-[11px] font-semibold rounded border shrink-0 ${getStatusClass(p.status)}`}>
                          {translateDbTerm(p.status, language)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Admin Activity */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                    <h2 className="text-sm font-bold text-emerald-950">{t.admin.recentAuditLogs}</h2>
                    <button
                      onClick={() => setActiveTab('notifications')}
                      className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      {t.viewAll}
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {(overview?.recentLogs || []).map((l: any) => (
                      <div key={l.id} className="py-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-emerald-900">{l.action_type}</span>
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            {String(l.created_at).slice(0, 16)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{l.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. FARMER MANAGEMENT */}
          {activeTab === 'farmers' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-emerald-950">{t.admin.farmersDirectory}</h1>
                <p className="text-xs text-slate-500 mt-0.5">{t.admin.tabs.farmers}</p>
              </div>

              {/* Search & Filters */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="relative sm:col-span-2">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={farmerSearch}
                    onChange={(e) => setFarmerSearch(e.target.value)}
                    placeholder={t.admin.searchFarmers}
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-emerald-600"
                  />
                </div>
                <select
                  value={farmerDistrict}
                  onChange={(e) => setFarmerDistrict(e.target.value)}
                  className="px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-emerald-600"
                >
                  <option value="">{t.admin.allDistricts}</option>
                  {KARNATAKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {getLocalizedDistrict(d, language)}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={farmerVillage}
                  onChange={(e) => setFarmerVillage(e.target.value)}
                  placeholder={t.admin.filterVillage}
                  className="px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-emerald-600"
                />
              </div>

              {/* Farmers Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-emerald-950 text-white">
                      <tr>
                        <th className="py-3 px-4 font-semibold">{t.admin.colReportId}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colName}</th>
                        <th className="py-3 px-4 font-semibold">{t.auth.emailLabel}</th>
                        <th className="py-3 px-4 font-semibold">{t.auth.mobile}</th>
                        <th className="py-3 px-4 font-semibold">{t.auth.village}</th>
                        <th className="py-3 px-4 font-semibold">{t.auth.district}</th>
                        <th className="py-3 px-4 font-semibold">{t.auth.state}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colDate}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colStatus}</th>
                        <th className="py-3 px-4 font-semibold text-right">{t.admin.colActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {farmers.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="py-8 text-center text-slate-400">
                            {t.admin.noRecords}
                          </td>
                        </tr>
                      ) : (
                        farmers.map((f) => (
                          <tr key={f.id} className="hover:bg-emerald-50/40 transition-colors">
                            <td className="py-3 px-4 font-mono text-slate-500">{f.id.slice(0, 12)}</td>
                            <td className="py-3 px-4 font-bold text-slate-900">{f.full_name}</td>
                            <td className="py-3 px-4 text-slate-600">{f.email}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-slate-700">{f.mobile_number}</td>
                            <td className="py-3 px-4 text-slate-700">{f.village || '—'}</td>
                            <td className="py-3 px-4 text-slate-700">{getLocalizedDistrict(f.district, language)}</td>
                            <td className="py-3 px-4 text-slate-700">{translateDbTerm(f.state, language)}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{String(f.created_at).slice(0, 10)}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded font-semibold border ${
                                  f.account_status === 'active'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-red-50 text-red-700 border-red-200'
                                }`}
                              >
                                {f.account_status === 'active' ? t.admin.active : t.admin.suspended}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                onClick={() => openFarmerDetail(f.id)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold cursor-pointer"
                              >
                                {t.admin.viewDetail}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Farmer Detail Drawer/Modal */}
              {selectedFarmerDetail && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl border border-emerald-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
                    <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-xl font-extrabold text-emerald-950">
                          {selectedFarmerDetail.farmer.full_name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {selectedFarmerDetail.farmer.email} · {selectedFarmerDetail.farmer.mobile_number}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedFarmerDetail(null)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <div>
                        <span className="text-slate-400 block">{t.admin.colLocation}</span>
                        <span className="font-semibold text-slate-800">
                          {[
                            selectedFarmerDetail.farmer.village,
                            getLocalizedDistrict(selectedFarmerDetail.farmer.district, language),
                            translateDbTerm(selectedFarmerDetail.farmer.state, language),
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">{t.auth.farmName}</span>
                        <span className="font-semibold text-slate-800">{selectedFarmerDetail.farmer.farm_name || '—'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">{t.auth.landArea}</span>
                        <span className="font-semibold text-slate-800 font-mono">
                          {selectedFarmerDetail.farmer.total_land_area}{' '}
                          {translateDbTerm(selectedFarmerDetail.farmer.land_measurement_unit, language)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">{t.auth.soilType}</span>
                        <span className="font-semibold text-slate-800">
                          {translateDbTerm(selectedFarmerDetail.farmer.soil_type, language)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">{t.auth.irrigationSource}</span>
                        <span className="font-semibold text-slate-800">
                          {translateDbTerm(selectedFarmerDetail.farmer.irrigation_availability, language)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">{t.auth.mainCrops}</span>
                        <span className="font-semibold text-slate-800">{selectedFarmerDetail.farmer.main_crops}</span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider mb-2">
                        {t.admin.usageStats}
                      </h4>
                      <div className="grid grid-cols-5 gap-2 text-center">
                        {[
                          { k: t.admin.tabs.disease, v: selectedFarmerDetail.usageStats.diseaseCount },
                          { k: t.admin.tabs.pest, v: selectedFarmerDetail.usageStats.pestCount },
                          { k: t.admin.tabs.soil, v: selectedFarmerDetail.usageStats.soilCount },
                          { k: t.admin.colCrop, v: selectedFarmerDetail.usageStats.cropCount },
                          { k: t.admin.commonQuestionsTitle, v: selectedFarmerDetail.usageStats.questionCount },
                        ].map((s) => (
                          <div key={s.k} className="p-2.5 bg-emerald-50/60 border border-emerald-100 rounded-xl">
                            <span className="text-lg font-extrabold text-emerald-900 font-mono tabular-nums block">{s.v}</span>
                            <span className="text-[10px] text-slate-600 line-clamp-2">{s.k}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider mb-2">
                        {t.admin.submittedReports} ({selectedFarmerDetail.problems.length})
                      </h4>
                      {selectedFarmerDetail.problems.length === 0 ? (
                        <p className="text-xs text-slate-400">{t.admin.noRecords}</p>
                      ) : (
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {selectedFarmerDetail.problems.map((p: any) => (
                            <div key={p.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs flex justify-between gap-3">
                              <div>
                                <p className="font-bold text-slate-900">
                                  {translateDbTerm(p.problem_category, language)} · {translateDbTerm(p.crop_name, language)}
                                </p>
                                <p className="text-slate-600 mt-0.5 line-clamp-2">{p.problem_description}</p>
                              </div>
                              <span className={`px-2 py-0.5 h-fit rounded border font-semibold ${getStatusClass(p.status)}`}>
                                {translateDbTerm(p.status, language)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                      <button
                        onClick={() => handleToggleFarmerStatus(selectedFarmerDetail.farmer.id, selectedFarmerDetail.farmer.account_status)}
                        className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                      >
                        {selectedFarmerDetail.farmer.account_status === 'active' ? t.admin.suspend : t.admin.activate}
                      </button>
                      <button
                        onClick={() => setSelectedFarmerDetail(null)}
                        className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        {t.common.close}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. FARMERS' AGRICULTURAL PROBLEMS */}
          {activeTab === 'problems' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-emerald-950">{t.admin.problemsTitle}</h1>
                <p className="text-xs text-slate-500 mt-0.5">{t.admin.problemsSub}</p>
              </div>

              {/* Category Filter Tabs */}
              <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center gap-1.5">
                {PROBLEM_FILTER_VALUES.map((catVal) => (
                  <button
                    key={catVal}
                    onClick={() => setProbCategory(catVal)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      probCategory === catVal
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    {getCategoryOptionLabel(catVal)}
                  </button>
                ))}
                <div className="ml-auto">
                  <select
                    value={probStatus}
                    onChange={(e) => setProbStatus(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold outline-hidden"
                  >
                    <option value="All">{t.admin.allStatuses}</option>
                    <option value="Submitted">{translateDbTerm('Submitted', language)}</option>
                    <option value="Under Review">{translateDbTerm('Under Review', language)}</option>
                    <option value="In Progress">{translateDbTerm('In Progress', language)}</option>
                    <option value="Resolved">{translateDbTerm('Resolved', language)}</option>
                  </select>
                </div>
              </div>

              {/* Problems Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-emerald-950 text-white">
                      <tr>
                        <th className="py-3 px-4 font-semibold">{t.admin.colReportId}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colFarmer}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colLocation}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colCrop}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colCategory}</th>
                        <th className="py-3 px-4 font-semibold">{t.reportPage.descLabel}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colUploadedImg}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colUrgency}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colDate}</th>
                        <th className="py-3 px-4 font-semibold">{t.admin.colStatusProb}</th>
                        <th className="py-3 px-4 font-semibold text-right">{t.admin.colActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {problems.length === 0 ? (
                        <tr>
                          <td colSpan={11} className="py-10 text-center text-slate-400">
                            {t.admin.noRecords}
                          </td>
                        </tr>
                      ) : (
                        problems.map((p) => (
                          <tr key={p.id} className="hover:bg-emerald-50/40">
                            <td className="py-3 px-4 font-mono text-slate-500">{p.id.slice(0, 10)}</td>
                            <td className="py-3 px-4 font-bold text-slate-900">{p.farmer_name}</td>
                            <td className="py-3 px-4 text-slate-600">{p.location}</td>
                            <td className="py-3 px-4 font-semibold text-slate-800">{translateDbTerm(p.crop_name, language)}</td>
                            <td className="py-3 px-4 text-emerald-900 font-medium">{translateDbTerm(p.problem_category, language)}</td>
                            <td className="py-3 px-4 text-slate-600 max-w-[220px] truncate">{p.problem_description}</td>
                            <td className="py-3 px-4">
                              {p.image_ref ? (
                                <img
                                  src={p.image_ref}
                                  alt={p.crop_name}
                                  onClick={() => setPreviewImage(p.image_ref)}
                                  className="w-10 h-10 rounded-lg object-cover border border-slate-200 cursor-pointer"
                                />
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-semibold">{translateDbTerm(p.urgency_level, language)}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{p.report_date}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded border font-semibold whitespace-nowrap ${getStatusClass(p.status)}`}>
                                {translateDbTerm(p.status, language)}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => openProblemDetail(p.id)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer whitespace-nowrap"
                              >
                                {t.admin.inspectUpdate}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Problem Inspection & Action Modal */}
              {selectedProblem && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl border border-emerald-200 max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-5">
                    <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                      <div>
                        <span className="text-xs font-mono text-slate-400">{selectedProblem.id}</span>
                        <h3 className="text-xl font-extrabold text-emerald-950">
                          {translateDbTerm(selectedProblem.problem_category, language)} — {translateDbTerm(selectedProblem.crop_name, language)}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {t.admin.submittedBy} {selectedProblem.farmer_name} ({selectedProblem.farmer_mobile}) · {selectedProblem.location} · {selectedProblem.report_date}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedProblem(null)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                      <p className="text-sm text-slate-800 leading-relaxed">{selectedProblem.problem_description}</p>
                      {selectedProblem.image_ref && (
                        <img
                          src={selectedProblem.image_ref}
                          alt={selectedProblem.crop_name}
                          className="max-h-64 rounded-xl border border-slate-200 object-contain"
                        />
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">{t.admin.changeStatus}</label>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                        >
                          <option value="Submitted">{translateDbTerm('Submitted', language)}</option>
                          <option value="Under Review">{translateDbTerm('Under Review', language)}</option>
                          <option value="In Progress">{translateDbTerm('In Progress', language)}</option>
                          <option value="Resolved">{translateDbTerm('Resolved', language)}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">{t.admin.assignPriority}</label>
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                        >
                          <option value="Low">{translateDbTerm('Low', language)}</option>
                          <option value="Normal">{translateDbTerm('Normal', language)}</option>
                          <option value="High">{translateDbTerm('High', language)}</option>
                          <option value="Urgent">{translateDbTerm('Urgent', language)}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {t.admin.sendResponseLabel}
                      </label>
                      <textarea
                        rows={3}
                        value={editResponse}
                        onChange={(e) => setEditResponse(e.target.value)}
                        placeholder={t.admin.responsePlaceholder}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {t.admin.adminNoteLabel}
                      </label>
                      <input
                        type="text"
                        value={newAdminNote}
                        onChange={(e) => setNewAdminNote(e.target.value)}
                        placeholder={t.admin.notePlaceholder}
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                      />
                    </div>

                    {problemNotes.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-600 uppercase">{t.admin.notesHistory}</h4>
                        {problemNotes.map((n) => (
                          <div key={n.id} className="p-2.5 bg-emerald-50/50 border border-emerald-100 rounded-xl text-xs">
                            <span className="font-bold text-emerald-900">{n.admin_name}: </span>
                            <span className="text-slate-700">{n.note_text}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => handleUpdateProblem(false)}
                        disabled={savingProblem}
                        className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                      >
                        {savingProblem ? t.common.saving : t.admin.saveNotify}
                      </button>
                      {selectedProblem.status !== 'Resolved' && (
                        <button
                          onClick={() => handleUpdateProblem(true)}
                          disabled={savingProblem}
                          className="px-4 py-2.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer"
                        >
                          {t.admin.markResolved}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. DISEASE DETECTION MONITORING */}
          {activeTab === 'disease' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-emerald-950">{t.admin.diseaseTitle}</h1>
                <p className="text-xs text-slate-500 mt-0.5">{t.admin.diseaseSub}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-emerald-950 text-white">
                      <tr>
                        <th className="py-3 px-4">{t.admin.colFarmer}</th>
                        <th className="py-3 px-4">{t.admin.colDistrictVillage}</th>
                        <th className="py-3 px-4">{t.admin.colCrop}</th>
                        <th className="py-3 px-4">{t.admin.colUploadedImg}</th>
                        <th className="py-3 px-4">{t.admin.colDetectedDisease}</th>
                        <th className="py-3 px-4">{t.admin.colConfidence}</th>
                        <th className="py-3 px-4">{t.admin.colDetectionDate}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {diseaseRecords.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400">
                            {t.admin.noRecords}
                          </td>
                        </tr>
                      ) : (
                        diseaseRecords.map((r) => (
                          <tr key={r.id} className="hover:bg-emerald-50/40">
                            <td className="py-3 px-4 font-bold text-slate-900">{r.farmer_name}</td>
                            <td className="py-3 px-4 text-slate-600">
                              {getLocalizedDistrict(r.farmer_district, language)} · {r.farmer_village}
                            </td>
                            <td className="py-3 px-4 font-semibold">{translateDbTerm(r.crop_name, language)}</td>
                            <td className="py-3 px-4">
                              {r.image_ref ? (
                                <button
                                  onClick={() => setPreviewImage(r.image_ref)}
                                  className="flex items-center gap-1.5 text-emerald-700 font-semibold hover:underline cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>{t.admin.inspectPhoto}</span>
                                </button>
                              ) : (
                                <span className="text-slate-400">{t.admin.storedScan}</span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-semibold text-emerald-900">{r.detected_disease}</td>
                            <td className="py-3 px-4 font-mono tabular-nums">{r.confidence_level || '—'}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{String(r.detection_date).slice(0, 16)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 5. PEST MONITORING */}
          {activeTab === 'pest' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-emerald-950">{t.admin.pestTitle}</h1>
                <p className="text-xs text-slate-500 mt-0.5">{t.admin.pestSub}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-emerald-950 text-white">
                      <tr>
                        <th className="py-3 px-4">{t.admin.colFarmer}</th>
                        <th className="py-3 px-4">{t.auth.district}</th>
                        <th className="py-3 px-4">{t.admin.colAffectedCrops}</th>
                        <th className="py-3 px-4">{t.admin.colPestName}</th>
                        <th className="py-3 px-4">{t.admin.colAiAnalysis}</th>
                        <th className="py-3 px-4">{t.admin.colDetectionDate}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pestRecords.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-400">
                            {t.admin.noRecords}
                          </td>
                        </tr>
                      ) : (
                        pestRecords.map((r) => (
                          <tr key={r.id} className="hover:bg-emerald-50/40">
                            <td className="py-3 px-4 font-bold text-slate-900">{r.farmer_name}</td>
                            <td className="py-3 px-4 text-slate-600">{getLocalizedDistrict(r.farmer_district, language)}</td>
                            <td className="py-3 px-4 font-semibold">{translateDbTerm(r.crop_name, language)}</td>
                            <td className="py-3 px-4 font-bold text-amber-800">{r.pest_name}</td>
                            <td className="py-3 px-4 text-slate-600 max-w-md">{r.ai_analysis}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{String(r.detection_date).slice(0, 16)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 6. SOIL HEALTH REPORTS */}
          {activeTab === 'soil' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-emerald-950">{t.admin.soilTitle}</h1>
                <p className="text-xs text-slate-500 mt-0.5">{t.admin.soilSub}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-emerald-950 text-white">
                      <tr>
                        <th className="py-3 px-4">{t.admin.colFarmer}</th>
                        <th className="py-3 px-4">{t.auth.district}</th>
                        <th className="py-3 px-4">{t.admin.colSoilType}</th>
                        <th className="py-3 px-4">{t.admin.colPh}</th>
                        <th className="py-3 px-4">{t.admin.colNpk}</th>
                        <th className="py-3 px-4">{t.admin.colResult}</th>
                        <th className="py-3 px-4">{t.admin.colDate}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {soilRecords.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400">
                            {t.admin.noRecords}
                          </td>
                        </tr>
                      ) : (
                        soilRecords.map((r) => (
                          <tr key={r.id} className="hover:bg-emerald-50/40">
                            <td className="py-3 px-4 font-bold text-slate-900">{r.farmer_name}</td>
                            <td className="py-3 px-4 text-slate-600">{getLocalizedDistrict(r.farmer_district, language)}</td>
                            <td className="py-3 px-4 font-semibold">{translateDbTerm(r.soil_type, language)}</td>
                            <td className="py-3 px-4 font-mono tabular-nums font-bold">{r.soil_ph}</td>
                            <td className="py-3 px-4 font-mono tabular-nums">
                              {r.nitrogen_level} / {r.phosphorus_level} / {r.potassium_level}
                            </td>
                            <td className="py-3 px-4 text-slate-700">{r.soil_analysis_result}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{String(r.analysis_date).slice(0, 10)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. FARMER COMMUNICATION */}
          {activeTab === 'communication' && (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h1 className="text-2xl font-extrabold text-emerald-950">{t.admin.commTitle}</h1>
                <p className="text-xs text-slate-500 mt-0.5">{t.admin.commSub}</p>
              </div>

              {commBanner && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>{commBanner}</span>
                </div>
              )}

              <form onSubmit={handleSendBroadcast} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.admin.alertCategory}</label>
                    <select
                      value={commCategory}
                      onChange={(e) => setCommCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="weather">{t.admin.alertWeather}</option>
                      <option value="pest">{t.admin.alertPest}</option>
                      <option value="fertilizer">{t.admin.alertFertilizer}</option>
                      <option value="scheme">{t.admin.alertScheme}</option>
                      <option value="market">{t.admin.alertMarket}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.admin.recipients}</label>
                    <select
                      value={commTargetMode}
                      onChange={(e) => setCommTargetMode(e.target.value as 'all' | 'selected')}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="all">{t.admin.allFarmers}</option>
                      <option value="selected">{t.admin.selectedFarmers}</option>
                    </select>
                  </div>
                </div>

                {commTargetMode === 'selected' && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl max-h-40 overflow-y-auto space-y-1.5">
                    <p className="text-xs font-bold text-slate-600 mb-1">{t.admin.selectFarmersLabel}</p>
                    {farmers.map((f) => (
                      <label key={f.id} className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedRecipientIds.includes(f.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedRecipientIds([...selectedRecipientIds, f.id]);
                            else setSelectedRecipientIds(selectedRecipientIds.filter((id) => id !== f.id));
                          }}
                        />
                        <span>
                          {f.full_name} ({getLocalizedDistrict(f.district, language)} · {f.village})
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.admin.titleEn}</label>
                    <input
                      type="text"
                      required
                      value={commTitleEn}
                      onChange={(e) => setCommTitleEn(e.target.value)}
                      placeholder={t.admin.titleEn}
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.admin.titleKn}</label>
                    <input
                      type="text"
                      value={commTitleKn}
                      onChange={(e) => setCommTitleKn(e.target.value)}
                      placeholder={t.admin.titleKn}
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.admin.msgEn}</label>
                  <textarea
                    required
                    rows={3}
                    value={commMsgEn}
                    onChange={(e) => setCommMsgEn(e.target.value)}
                    placeholder={t.admin.msgEn}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.admin.msgKn}</label>
                  <textarea
                    rows={2}
                    value={commMsgKn}
                    onChange={(e) => setCommMsgKn(e.target.value)}
                    placeholder={t.admin.msgKn}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.admin.sendNotifBtn}</span>
                </button>
              </form>
            </div>
          )}

          {/* 9. NOTIFICATIONS & LOGS */}
          {activeTab === 'notifications' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <h2 className="text-base font-extrabold text-emerald-950 mb-4 pb-2 border-b border-slate-100">
                  {t.admin.dispatchedNotifs}
                </h2>
                <div className="space-y-3 max-h-[520px] overflow-y-auto">
                  {adminNotifs.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">{t.admin.noRecords}</p>
                  ) : (
                    adminNotifs.map((n) => (
                      <div key={n.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                        <div className="flex justify-between gap-2 font-bold text-emerald-950">
                          <span>{language === 'kn' && n.title_kn ? n.title_kn : n.title_en}</span>
                          <span className="text-slate-400 font-mono">{String(n.created_at).slice(0, 10)}</span>
                        </div>
                        <p className="text-slate-600 mt-1">{language === 'kn' && n.message_kn ? n.message_kn : n.message_en}</p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {t.admin.recipientPrefix} {n.recipient_name || t.admin.allFarmersBroadcast}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <h2 className="text-base font-extrabold text-emerald-950 mb-4 pb-2 border-b border-slate-100">
                  {t.admin.auditLogs}
                </h2>
                <div className="space-y-3 max-h-[520px] overflow-y-auto">
                  {adminLogs.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">{t.admin.noRecords}</p>
                  ) : (
                    adminLogs.map((l) => (
                      <div key={l.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="font-bold text-emerald-900">{l.action_type}</span>
                          <span className="font-mono text-slate-400 tabular-nums">{String(l.created_at).slice(0, 16)}</span>
                        </div>
                        <p className="text-slate-700 mt-0.5">{l.details}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {t.admin.byPrefix} {l.admin_name}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 10. REPORTS AND EXPORTS */}
          {activeTab === 'exports' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-emerald-950">{t.admin.exportsTitle}</h1>
                <p className="text-xs text-slate-500 mt-0.5">{t.admin.exportsSub}</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t.admin.colCategory}</label>
                  <select
                    value={exportCategory}
                    onChange={(e) => setExportCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {PROBLEM_FILTER_VALUES.map((c) => (
                      <option key={c} value={c}>
                        {getCategoryOptionLabel(c)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t.admin.colLocation}</label>
                  <input
                    type="text"
                    value={exportLocation}
                    onChange={(e) => setExportLocation(e.target.value)}
                    placeholder={t.admin.filterLocation}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t.admin.fromDate}</label>
                  <input
                    type="date"
                    value={exportDateFrom}
                    onChange={(e) => setExportDateFrom(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t.admin.toDate}</label>
                  <input
                    type="date"
                    value={exportDateTo}
                    onChange={(e) => setExportDateTo(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <button
                  onClick={handleExportCsv}
                  className="py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.admin.exportCsvBtn}</span>
                </button>
              </div>

              {analytics && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5">
                    <h3 className="text-sm font-bold text-emerald-950 mb-4">{t.admin.monthlyStats}</h3>
                    <SimpleBarChart
                      emptyText={t.admin.chartEmptyBar}
                      data={(analytics.byMonth || []).map((m: any) => ({ label: m.month, value: m.count }))}
                    />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-5">
                    <h3 className="text-sm font-bold text-emerald-950 mb-4">{t.admin.districtStats}</h3>
                    <SimpleBarChart
                      color="#065f46"
                      emptyText={t.admin.chartEmptyBar}
                      data={(analytics.byDistrict || []).map((d: any) => ({
                        label: getLocalizedDistrict(d.district, language),
                        value: d.count,
                      }))}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 11. ADMIN PROFILE */}
          {activeTab === 'profile' && (
            <div className="max-w-xl bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-white flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-xl font-extrabold text-emerald-950">{t.admin.profileTitle}</h1>
                  <p className="text-xs text-slate-500">
                    {t.admin.verifiedRole} {authUser?.role?.toUpperCase()} · {authUser?.email}
                  </p>
                </div>
              </div>

              {profileSavedMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold">
                  {profileSavedMsg}
                </div>
              )}

              <form onSubmit={handleSaveAdminProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.fullName}</label>
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.admin.officialMobile}</label>
                  <input
                    type="tel"
                    required
                    value={adminMobile}
                    onChange={(e) => setAdminMobile(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  {t.admin.updateAdminBtn}
                </button>
              </form>
            </div>
          )}

          {/* 11. REGIONAL AGRICULTURAL DEMAND PREDICTION */}
          {activeTab === 'demand' && <AdminDemandPredictionPanel />}

          {/* 12. DIGITAL AGREEMENT SIGNING */}
          {activeTab === 'agreements' && <AdminAgreementsPanel />}

          {/* 13. ADMIN AI BUSINESS ASSISTANT */}
          {activeTab === 'assistant' && <AdminBusinessAssistantPanel />}

          {/* 14. COMPANY RATINGS & FARMER REVIEWS */}
          {activeTab === 'company-reviews' && <AdminCompanyRatingsPanel />}
        </main>
      </div>

      {/* Image Lightbox Modal */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 cursor-pointer"
        >
          <img src={previewImage} alt={t.admin.inspectPhoto} className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl" />
        </div>
      )}
    </div>
  );
};
