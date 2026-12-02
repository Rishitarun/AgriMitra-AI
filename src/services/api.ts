import { Language, WeatherData } from '../types';
import { DEFAULT_LANGUAGE } from '../i18n/languages';
import { DISTRICT_COORDINATES } from '../data/karnatakaDistrictCoords';
export { DISTRICT_COORDINATES };
import { getWeatherConditionByCode, WEATHER_ALERTS_7, WEATHER_CONDITIONS_7, WEEKDAYS_7 } from '../i18n/domainData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  sbRegisterFarmer,
  sbLogin,
  sbLogout,
  fetchSupabaseUserBundle,
  sbUpdateProfile,
  sbFetchFarmerHistory,
  sbSubmitProblemReport,
  sbRecordSoilAnalysis,
  sbRecordDiseaseDetection,
  sbRecordPestDetection,
  sbRecordCropRecommendation,
  sbRecordFarmerQuestion,
  sbFetchNotifications,
  sbMarkNotificationRead,
} from './supabaseService';
import {
  sbFetchAdminOverview,
  sbFetchAdminFarmers,
  sbFetchAdminFarmerDetail,
  sbUpdateFarmerStatus,
  sbFetchAdminProblems,
  sbFetchAdminProblemDetail,
  sbUpdateAdminProblem,
  sbFetchAdminMonitoring,
  sbFetchAdminAnalytics,
  sbBroadcastNotification,
  sbFetchAdminNotifications,
} from './supabaseAdminService';

export const AUTH_TOKEN_KEY = 'agrimitra_auth_token';

export function getAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function safeFetchJson(
  url: string,
  options?: RequestInit
): Promise<{ ok: boolean; status: number; data: any }> {
  try {
    const res = await fetch(url, options);
    const text = await res.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: res.ok ? 'OK' : `Server returned invalid response (${res.status})` };
    }
    return { ok: res.ok, status: res.status, data };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      data: {
        error: 'NETWORK_ERROR',
        message: err?.message || 'Unable to connect to AgriMitra server. Please check your connection.',
      },
    };
  }
}

async function getActiveSupabaseUserId(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data?.user?.id || null;
}

// Client-side API functions calling the server proxy endpoints (and syncing AI history to Supabase when enabled)

export async function detectPlantDiseaseApi(
  imageBase64: string,
  mimeType: string,
  userNotes?: string,
  lang: Language = DEFAULT_LANGUAGE
) {
  const { data } = await safeFetchJson('/api/gemini/disease-detect', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ imageBase64, mimeType, userNotes, lang }),
  });
  if (isSupabaseConfigured && data && !data.error && data.detectedDisease) {
    const uid = await getActiveSupabaseUserId();
    if (uid) {
      sbRecordDiseaseDetection(uid, data, imageBase64).catch(() => {});
    }
  }
  return data;
}

export async function detectPestApi(
  imageBase64: string,
  mimeType: string,
  lang: Language = DEFAULT_LANGUAGE
) {
  const { data } = await safeFetchJson('/api/gemini/pest-detect', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ imageBase64, mimeType, lang }),
  });
  if (isSupabaseConfigured && data && !data.error && data.pestName) {
    const uid = await getActiveSupabaseUserId();
    if (uid) {
      sbRecordPestDetection(uid, data, imageBase64).catch(() => {});
    }
  }
  return data;
}

export async function analyzeSoilVisualApi(
  imageBase64: string,
  mimeType: string,
  lang: Language = DEFAULT_LANGUAGE
) {
  const { data } = await safeFetchJson('/api/gemini/soil-image', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ imageBase64, mimeType, lang }),
  });
  if (isSupabaseConfigured && data && !data.error && data.visibleTexture) {
    const uid = await getActiveSupabaseUserId();
    if (uid) {
      sbRecordSoilAnalysis(uid, {
        soilType: data.visibleTexture,
        soilPh: 6.5,
        nitrogenLevel: 0,
        phosphorusLevel: 0,
        potassiumLevel: 0,
        organicCarbon: 0.5,
        ec: 0.4,
        soilAnalysisResult: `[Visual Soil Scan] ${data.moistureState || ''} — ${data.visualObservation || data.colorObservation || 'Visual analysis saved'}`.slice(0, 1000),
      }).catch(() => {});
    }
  }
  return data;
}

export async function monitorGrowthApi(
  imageBase64: string,
  mimeType: string,
  cropName: string,
  previousStage: string,
  lang: Language = DEFAULT_LANGUAGE
) {
  const { data } = await safeFetchJson('/api/gemini/growth-monitor', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ imageBase64, mimeType, cropName, previousStage, lang }),
  });
  return data;
}

export async function askChatbotApi(
  message: string,
  history: Array<{ role: 'user' | 'model'; text: string }>,
  lang: Language = DEFAULT_LANGUAGE,
  saveConsent: boolean = true,
  questionCategory: string = 'General Agronomy'
) {
  const { data } = await safeFetchJson('/api/gemini/chat', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ message, history, lang, saveConsent, questionCategory }),
  });
  if (isSupabaseConfigured && saveConsent && message && data && !data.error) {
    const uid = await getActiveSupabaseUserId();
    if (uid) {
      sbRecordFarmerQuestion(uid, questionCategory, message, String(data.reply || '')).catch(() => {});
    }
  }
  return data;
}

export async function recommendCropsApi(params: any, lang: Language = DEFAULT_LANGUAGE) {
  const { data } = await safeFetchJson('/api/gemini/crop-recommend', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ ...params, lang }),
  });
  if (isSupabaseConfigured && data && Array.isArray(data.crops) && data.crops.length > 0) {
    const uid = await getActiveSupabaseUserId();
    if (uid) {
      sbRecordCropRecommendation(uid, params, data).catch(() => {});
    }
  }
  return data;
}

export async function predictYieldApi(params: any, lang: Language = DEFAULT_LANGUAGE) {
  const { data } = await safeFetchJson('/api/gemini/yield-predict', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ ...params, lang }),
  });
  return data;
}

export async function predictWaterApi(params: any, lang: Language = DEFAULT_LANGUAGE) {
  const { data } = await safeFetchJson('/api/gemini/water-requirement', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ ...params, lang }),
  });
  return data;
}

export async function recommendFertilizerApi(params: any, lang: Language = DEFAULT_LANGUAGE) {
  const { data } = await safeFetchJson('/api/gemini/fertilizer-ai', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ ...params, lang }),
  });
  return data;
}

export async function textToSpeechApi(
  text: string,
  lang: Language = DEFAULT_LANGUAGE
): Promise<{ ok: boolean; audioBase64?: string; mimeType?: string; lang?: Language; error?: string; message?: string }> {
  const res = await safeFetchJson('/api/gemini/tts', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text, lang }),
  });
  if (!res.ok || res.data?.error) {
    return {
      ok: false,
      error: res.data?.error || 'TTS_FAILED',
      message: res.data?.message || 'Unable to generate speech audio.',
    };
  }
  return {
    ok: true,
    audioBase64: res.data.audioBase64,
    mimeType: res.data.mimeType || 'audio/wav',
    lang: res.data.lang || lang,
  };
}

export async function analyzeBorewellApi(
  payload: {
    locationQuery?: string;
    lat?: number;
    lng?: number;
    boundaryPolygon?: Array<{ lat: number; lng: number }>;
  },
  lang: Language = DEFAULT_LANGUAGE
) {
  const res = await safeFetchJson('/api/borewell/analyze', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ ...payload, lang }),
  });
  return res;
}

export async function recommendProductsApi(
  payload: {
    conditionType?: string;
    crop?: string;
    query?: string;
    detectedDisease?: string;
    pesticideNeeded?: boolean;
    pageContext?: 'disease' | 'pest' | 'crop-recommend' | 'fertilizer' | 'growth' | 'chatbot' | 'search' | 'water-requirement';
    maxResults?: number;
  },
  lang: Language = DEFAULT_LANGUAGE
) {
  const res = await safeFetchJson('/api/products/recommend', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ ...payload, lang }),
  });
  return res.data;
}

export async function searchAgronomyApi(query: string, lang: Language = DEFAULT_LANGUAGE) {
  const res = await safeFetchJson('/api/products/search-agronomy', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ query, lang }),
  });
  return res.data;
}

// ==================================================
// AUTHENTICATION & PROFILE API
// ==================================================

export async function loginApi(email: string, password: string, portal: 'farmer' | 'admin') {
  if (isSupabaseConfigured) {
    return sbLogin(email, password, portal);
  }
  return safeFetchJson('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, portal }),
  });
}

export async function registerFarmerApi(payload: Record<string, any>) {
  if (isSupabaseConfigured) {
    return sbRegisterFarmer(payload);
  }
  return safeFetchJson('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentUserApi(): Promise<{
  ok: boolean;
  status: number;
  user: any | null;
  message?: string;
}> {
  if (isSupabaseConfigured && supabase) {
    const { data: sessData, error: sessErr } = await supabase.auth.getSession();
    if (sessErr) {
      return { ok: false, status: 401, user: null, message: sessErr.message };
    }
    const uid = sessData.session?.user?.id;
    if (!uid) {
      return { ok: false, status: 401, user: null, message: 'No active session' };
    }
    try {
      const bundle = await fetchSupabaseUserBundle(uid);
      return { ok: true, status: 200, user: bundle };
    } catch (err: any) {
      return { ok: false, status: 403, user: null, message: err?.message || 'Failed to load profile' };
    }
  }

  const res = await safeFetchJson('/api/auth/me', { headers: getAuthHeaders() });
  if (!res.ok) {
    return { ok: false, status: res.status, user: null, message: res.data?.message || 'Session invalid or expired' };
  }
  return { ok: true, status: res.status, user: res.data?.user || null };
}

export async function updateProfileApi(payload: Record<string, any>) {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getUser();
    if (!data?.user) {
      return { ok: false, data: { error: 'UNAUTHORIZED', message: 'Session expired. Please log in again.' } };
    }
    const bundle = await fetchSupabaseUserBundle(data.user.id);
    return sbUpdateProfile(data.user.id, bundle.role, payload);
  }
  const res = await safeFetchJson('/api/auth/profile', {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, data: res.data };
}

export async function logoutApi() {
  if (isSupabaseConfigured) {
    await sbLogout();
    return;
  }
  await safeFetchJson('/api/auth/logout', { method: 'POST', headers: getAuthHeaders() });
}

export async function forgotPasswordApi(email: string) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: window.location.origin,
    });
    if (error) {
      return { ok: false, data: { message: error.message } };
    }
    return {
      ok: true,
      data: { message: 'Password reset link sent to your registered email address.' },
    };
  }
  const res = await safeFetchJson('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return { ok: res.ok, data: res.data };
}

export async function resetPasswordApi(email: string, resetCode: string, newPassword: string) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, data: { message: error.message } };
    return { ok: true, data: { success: true, message: 'Password updated successfully.' } };
  }
  const res = await safeFetchJson('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, resetCode, newPassword }),
  });
  return { ok: res.ok, data: res.data };
}

// ==================================================
// FARMER PROBLEM REPORTS, HISTORY & NOTIFICATIONS
// ==================================================

export async function fetchMyProblemReportsApi() {
  if (isSupabaseConfigured) {
    const uid = await getActiveSupabaseUserId();
    if (!uid) return { reports: [], error: 'UNAUTHORIZED' };
    const hist = await sbFetchFarmerHistory(uid);
    return { reports: hist.reports };
  }
  const res = await safeFetchJson('/api/farmer/problems', { headers: getAuthHeaders() });
  if (!res.ok) return { reports: [], error: res.data?.message || 'Failed to load reports' };
  return res.data;
}

export async function submitProblemReportApi(payload: Record<string, any>) {
  if (isSupabaseConfigured) {
    const uid = await getActiveSupabaseUserId();
    if (!uid) return { ok: false, data: { error: 'UNAUTHORIZED', message: 'Please log in to submit a report.' } };
    return sbSubmitProblemReport(uid, payload);
  }
  const res = await safeFetchJson('/api/farmer/problems', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, data: res.data };
}

export async function fetchSoilAnalysisHistoryApi() {
  if (isSupabaseConfigured) {
    const uid = await getActiveSupabaseUserId();
    if (!uid) return { ok: false, soils: [], error: 'UNAUTHORIZED' };
    const hist = await sbFetchFarmerHistory(uid);
    return { ok: true, soils: hist.soils };
  }
  const res = await safeFetchJson('/api/farmer/soil-analysis', { headers: getAuthHeaders() });
  if (!res.ok) return { ok: false, soils: [], error: res.data?.message || 'Failed to load soil reports' };
  return { ok: true, soils: res.data?.soils || [] };
}

export async function recordSoilAnalysisApi(payload: Record<string, any>) {
  if (isSupabaseConfigured) {
    const uid = await getActiveSupabaseUserId();
    if (!uid) return { ok: false, error: 'UNAUTHORIZED', message: 'Please log in to save soil reports.' };
    return sbRecordSoilAnalysis(uid, payload);
  }
  const res = await safeFetchJson('/api/farmer/soil-analysis', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, ...res.data };
}

export async function fetchFarmerHistoryApi() {
  if (isSupabaseConfigured) {
    const uid = await getActiveSupabaseUserId();
    if (!uid) return { ok: false, diseases: [], pests: [], soils: [], crops: [], reports: [], error: 'UNAUTHORIZED' };
    try {
      const hist = await sbFetchFarmerHistory(uid);
      return { ok: true, ...hist };
    } catch (err: any) {
      return { ok: false, diseases: [], pests: [], soils: [], crops: [], reports: [], error: err?.message || 'Failed to load history' };
    }
  }
  const res = await safeFetchJson('/api/farmer/history', { headers: getAuthHeaders() });
  if (!res.ok) {
    return { ok: false, diseases: [], pests: [], soils: [], crops: [], reports: [], error: res.data?.message || 'Failed to load farmer history' };
  }
  return { ok: true, ...res.data };
}

export async function fetchFarmerNotificationsApi() {
  if (isSupabaseConfigured) {
    const uid = await getActiveSupabaseUserId();
    if (!uid) return { notifications: [] };
    return sbFetchNotifications(uid);
  }
  const res = await safeFetchJson('/api/farmer/notifications', { headers: getAuthHeaders() });
  if (!res.ok) return { notifications: [], error: res.data?.message };
  return res.data;
}

export async function markNotificationReadApi(id: string) {
  if (isSupabaseConfigured) {
    return sbMarkNotificationRead(id);
  }
  const res = await safeFetchJson(`/api/farmer/notifications/${encodeURIComponent(id)}/read`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  });
  return res.data;
}

// ==================================================
// ADMIN DASHBOARD API (Server-Verified Admin Role)
// ==================================================

export async function fetchAdminOverviewApi() {
  if (isSupabaseConfigured) return sbFetchAdminOverview();
  return safeFetchJson('/api/admin/overview', { headers: getAuthHeaders() });
}

export async function fetchAdminFarmersApi(params: { search?: string; district?: string; village?: string } = {}) {
  if (isSupabaseConfigured) return sbFetchAdminFarmers(params);
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.district) qs.set('district', params.district);
  if (params.village) qs.set('village', params.village);
  const res = await safeFetchJson(`/api/admin/farmers?${qs.toString()}`, { headers: getAuthHeaders() });
  return { ok: res.ok, data: res.data };
}

export async function fetchAdminFarmerDetailApi(id: string) {
  if (isSupabaseConfigured) return sbFetchAdminFarmerDetail(id);
  const res = await safeFetchJson(`/api/admin/farmers/${encodeURIComponent(id)}`, { headers: getAuthHeaders() });
  return { ok: res.ok, data: res.data };
}

export async function updateFarmerStatusApi(id: string, accountStatus: 'active' | 'suspended') {
  if (isSupabaseConfigured) {
    const uid = await getActiveSupabaseUserId();
    if (!uid) return { ok: false, data: { message: 'Session expired' } };
    return sbUpdateFarmerStatus(uid, id, accountStatus);
  }
  const res = await safeFetchJson(`/api/admin/farmers/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ accountStatus }),
  });
  return { ok: res.ok, data: res.data };
}

export async function fetchAdminProblemsApi(params: { category?: string; status?: string; location?: string; dateFrom?: string; dateTo?: string } = {}) {
  if (isSupabaseConfigured) return sbFetchAdminProblems(params);
  const qs = new URLSearchParams();
  if (params.category) qs.set('category', params.category);
  if (params.status) qs.set('status', params.status);
  if (params.location) qs.set('location', params.location);
  if (params.dateFrom) qs.set('dateFrom', params.dateFrom);
  if (params.dateTo) qs.set('dateTo', params.dateTo);
  const res = await safeFetchJson(`/api/admin/problems?${qs.toString()}`, { headers: getAuthHeaders() });
  return { ok: res.ok, data: res.data };
}

export async function fetchAdminProblemDetailApi(id: string) {
  if (isSupabaseConfigured) return sbFetchAdminProblemDetail(id);
  const res = await safeFetchJson(`/api/admin/problems/${encodeURIComponent(id)}`, { headers: getAuthHeaders() });
  return { ok: res.ok, data: res.data };
}

export async function updateAdminProblemApi(id: string, payload: { status?: string; priority?: string; adminResponse?: string; noteText?: string }) {
  if (isSupabaseConfigured) {
    const uid = await getActiveSupabaseUserId();
    if (!uid) return { ok: false, data: { message: 'Session expired' } };
    return sbUpdateAdminProblem(uid, id, payload);
  }
  const res = await safeFetchJson(`/api/admin/problems/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, data: res.data };
}

export async function fetchAdminDiseaseMonitoringApi() {
  if (isSupabaseConfigured) return sbFetchAdminMonitoring('disease_detection_history', 'detection_date');
  const res = await safeFetchJson('/api/admin/disease-monitoring', { headers: getAuthHeaders() });
  return { ok: res.ok, data: res.data };
}

export async function fetchAdminPestMonitoringApi() {
  if (isSupabaseConfigured) return sbFetchAdminMonitoring('pest_detection_history', 'detection_date');
  const res = await safeFetchJson('/api/admin/pest-monitoring', { headers: getAuthHeaders() });
  return { ok: res.ok, data: res.data };
}

export async function fetchAdminSoilMonitoringApi() {
  if (isSupabaseConfigured) return sbFetchAdminMonitoring('soil_analysis_history', 'analysis_date');
  const res = await safeFetchJson('/api/admin/soil-monitoring', { headers: getAuthHeaders() });
  return { ok: res.ok, data: res.data };
}

export async function fetchAdminAnalyticsApi(lang: Language = DEFAULT_LANGUAGE, dateFrom = '', dateTo = '') {
  if (isSupabaseConfigured) return sbFetchAdminAnalytics(lang, dateFrom, dateTo);
  const qs = new URLSearchParams({ lang });
  if (dateFrom) qs.set('dateFrom', dateFrom);
  if (dateTo) qs.set('dateTo', dateTo);
  const res = await safeFetchJson(`/api/admin/analytics?${qs.toString()}`, { headers: getAuthHeaders() });
  return { ok: res.ok, data: res.data };
}

export async function broadcastAdminNotificationApi(payload: Record<string, any>) {
  if (isSupabaseConfigured) {
    const uid = await getActiveSupabaseUserId();
    if (!uid) return { ok: false, data: { message: 'Session expired' } };
    return sbBroadcastNotification(uid, payload);
  }
  const res = await safeFetchJson('/api/admin/notifications/broadcast', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, data: res.data };
}

export async function fetchAdminNotificationsApi() {
  if (isSupabaseConfigured) return sbFetchAdminNotifications();
  const res = await safeFetchJson('/api/admin/notifications', { headers: getAuthHeaders() });
  return { ok: res.ok, data: res.data };
}

export async function exportAdminReportsCsvApi(params: { category?: string; location?: string; dateFrom?: string; dateTo?: string } = {}) {
  if (isSupabaseConfigured) {
    const res = await sbFetchAdminProblems(params);
    if (!res.ok) throw new Error(res.data?.message || 'Export failed');
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Report ID', 'Farmer Name', 'Email', 'Mobile', 'Location', 'Crop', 'Category', 'Urgency', 'Priority', 'Status', 'Report Date', 'Description', 'Admin Response'];
    const lines = [headers.join(',')];
    for (const r of res.data.problems || []) {
      lines.push([
        esc(r.id),
        esc(r.farmer_name),
        esc(r.farmer_email),
        esc(r.farmer_mobile),
        esc(r.location),
        esc(r.crop_name),
        esc(r.problem_category),
        esc(r.urgency_level),
        esc(r.priority),
        esc(r.status),
        esc(r.report_date),
        esc(r.problem_description),
        esc(r.admin_response),
      ].join(','));
    }
    return lines.join('\n');
  }

  const qs = new URLSearchParams();
  if (params.category) qs.set('category', params.category);
  if (params.location) qs.set('location', params.location);
  if (params.dateFrom) qs.set('dateFrom', params.dateFrom);
  if (params.dateTo) qs.set('dateTo', params.dateTo);
  const res = await fetch(`/api/admin/reports/export?${qs.toString()}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Export failed');
  return res.text();
}

// ==================================================
// ADMIN ENTERPRISE MODULES API
// ==================================================

export async function fetchAdminDemandPredictionApi(params: {
  district?: string;
  category?: string;
  season?: string;
  lang?: Language;
} = {}) {
  const qs = new URLSearchParams();
  if (params.district) qs.set('district', params.district);
  if (params.category) qs.set('category', params.category);
  if (params.season) qs.set('season', params.season);
  if (params.lang) qs.set('lang', params.lang);
  return safeFetchJson(`/api/admin/demand-prediction?${qs.toString()}`, { headers: getAuthHeaders() });
}

export async function fetchAdminAgreementsApi() {
  return safeFetchJson('/api/admin/agreements', { headers: getAuthHeaders() });
}

export async function createAdminAgreementApi(payload: {
  companyId: string;
  agreementYear: number;
  annualFee: number;
  commissionPercent: number;
  referralFeePerOrder: number;
  termsSummary: string;
  effectiveFrom: string;
  effectiveTo: string;
}) {
  return safeFetchJson('/api/admin/agreements', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function signAdminAgreementApi(
  agreementId: string,
  payload: { signerRole: 'admin' | 'company'; signerName: string; signatureData: string }
) {
  return safeFetchJson(`/api/admin/agreements/${encodeURIComponent(agreementId)}/sign`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function updateAdminAgreementStatusApi(
  agreementId: string,
  payload: { status: string; reason?: string }
) {
  return safeFetchJson(`/api/admin/agreements/${encodeURIComponent(agreementId)}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function askAdminBusinessAssistantApi(payload: {
  question: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  lang?: Language;
}) {
  return safeFetchJson('/api/admin/business-assistant', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminInventoryIntelligenceApi(lang: Language = DEFAULT_LANGUAGE) {
  const qs = new URLSearchParams({ lang });
  return safeFetchJson(`/api/admin/inventory-intelligence?${qs.toString()}`, { headers: getAuthHeaders() });
}

export async function updateAdminInventoryApi(
  productId: string,
  payload: {
    stockQuantity?: number;
    reorderThreshold?: number;
    batchNumber?: string;
    expiryDate?: string | null;
    availabilityStatus?: string;
    listingStatus?: string;
    adminFlagReason?: string;
  }
) {
  return safeFetchJson(`/api/admin/inventory/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function notifyCompanyStockApi(productId: string, note?: string) {
  return safeFetchJson(`/api/admin/inventory/${encodeURIComponent(productId)}/notify-company`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ note }),
  });
}

export async function triggerAdminN8nEventApi(payload: {
  eventType: string;
  targetCompanyId?: string | null;
  payload?: Record<string, any>;
}) {
  return safeFetchJson('/api/admin/n8n/trigger', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminRevenueForecastApi() {
  return safeFetchJson('/api/admin/revenue-forecast', { headers: getAuthHeaders() });
}

// ==================================================
// COMPANY RATINGS & FARMER REVIEWS API
// ==================================================

export async function fetchFarmerReviewableOrdersApi(lang: Language = DEFAULT_LANGUAGE) {
  const qs = new URLSearchParams({ lang });
  return safeFetchJson(`/api/farmer/reviewable-orders?${qs.toString()}`, { headers: getAuthHeaders() });
}

export async function submitFarmerReviewApi(payload: {
  orderId?: string | null;
  companyId?: string;
  productId?: string;
  productRating: number;
  companyRating: number;
  serviceRating: number;
  deliveryRating: number;
  communicationRating: number;
  qualityRating: number;
  packagingRating: number;
  feedbackTitle?: string;
  feedbackText: string;
  issueCategory?: string;
  whySelected?: string;
  expectationsMet?: string;
  effectivenessRating?: number;
  recommendProduct?: boolean;
  photoUrl?: string;
}) {
  return safeFetchJson('/api/farmer/reviews', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export const REVIEWS_SYNC_CHANNEL = 'agrimitra_reviews_sync';

export function broadcastReviewsUpdated() {
  if (typeof window === 'undefined') return;
  try {
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel(REVIEWS_SYNC_CHANNEL);
      ch.postMessage({ type: 'REVIEWS_UPDATED', at: Date.now() });
      ch.close();
    }
  } catch {
    // ignore BroadcastChannel errors in restricted iframes
  }
}

export async function updateFarmerReviewApi(
  reviewId: string,
  payload: {
    productRating: number;
    companyRating: number;
    serviceRating?: number;
    deliveryRating: number;
    communicationRating?: number;
    qualityRating?: number;
    packagingRating?: number;
    feedbackTitle?: string;
    feedbackText: string;
    issueCategory?: string;
    whySelected?: string;
    expectationsMet?: string;
    effectivenessRating?: number;
    recommendProduct?: boolean;
    photoUrl?: string;
  }
) {
  return safeFetchJson(`/api/farmer/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function reportReviewApi(reviewId: string, reason: string) {
  return safeFetchJson(`/api/farmer/reviews/${encodeURIComponent(reviewId)}/report`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ reason }),
  });
}

export async function fetchFarmerPesticideReviewableOrdersApi(lang: string = 'en') {
  const qs = new URLSearchParams({ lang });
  return safeFetchJson(`/api/farmer/pesticide-reviewable-orders?${qs.toString()}`, { headers: getAuthHeaders() });
}

export async function submitPesticideReviewApi(payload: {
  orderId: string;
  cropName: string;
  problemType: string;
  diseasePestName: string;
  symptomsObserved: string;
  usedForProblem: boolean;
  usageDuration: string;
  followedInstructions: boolean;
  changesObserved: string;
  qualityRating: number;
  effectivenessRating: number;
  packagingRating: number;
  satisfactionRating: number;
  helpfulness: string;
  recommendProblem: string;
  feedbackText: string;
  photoUrl?: string;
}) {
  return safeFetchJson('/api/farmer/pesticide-reviews', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminPesticideReviewsApi(params: {
  pesticideId?: string;
  companyId?: string;
  cropName?: string;
  diseasePest?: string;
  minRating?: string;
  helpfulness?: string;
  lang?: string;
} = {}) {
  const qs = new URLSearchParams();
  if (params.pesticideId) qs.set('pesticideId', params.pesticideId);
  if (params.companyId) qs.set('companyId', params.companyId);
  if (params.cropName) qs.set('cropName', params.cropName);
  if (params.diseasePest) qs.set('diseasePest', params.diseasePest);
  if (params.minRating) qs.set('minRating', params.minRating);
  if (params.helpfulness) qs.set('helpfulness', params.helpfulness);
  if (params.lang) qs.set('lang', params.lang);
  return safeFetchJson(`/api/admin/pesticide-reviews?${qs.toString()}`, { headers: getAuthHeaders() });
}

export async function fetchAdminCompanyReviewsApi(params: {
  companyId?: string;
  productId?: string;
  rating?: string;
  dateFrom?: string;
  dateTo?: string;
  moderationStatus?: string;
  verifiedOnly?: string;
  complaintsOnly?: boolean;
  lang?: Language;
} = {}) {
  const qs = new URLSearchParams();
  if (params.companyId) qs.set('companyId', params.companyId);
  if (params.productId) qs.set('productId', params.productId);
  if (params.rating) qs.set('rating', params.rating);
  if (params.dateFrom) qs.set('dateFrom', params.dateFrom);
  if (params.dateTo) qs.set('dateTo', params.dateTo);
  if (params.moderationStatus) qs.set('moderationStatus', params.moderationStatus);
  if (params.verifiedOnly) qs.set('verifiedOnly', params.verifiedOnly);
  if (params.complaintsOnly) qs.set('complaintsOnly', 'true');
  if (params.lang) qs.set('lang', params.lang);
  return safeFetchJson(`/api/admin/company-reviews?${qs.toString()}`, { headers: getAuthHeaders() });
}

export async function moderateAdminReviewApi(
  reviewId: string,
  payload: {
    moderationStatus: 'Published' | 'Under Investigation' | 'Flagged' | 'Hidden';
    isFlagged?: boolean;
    flagReason?: string;
    adminInvestigationNotes?: string;
  }
) {
  return safeFetchJson(`/api/admin/company-reviews/${encodeURIComponent(reviewId)}/moderate`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

// Live Weather Fetcher using Open-Meteo public API
export async function fetchLiveWeather(district: string, lat?: number, lng?: number): Promise<WeatherData> {
  const coords = (lat && lng) ? { lat, lng } : (DISTRICT_COORDINATES[district] || { lat: 12.9716, lng: 77.5946 });

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather API failed');
    const data = await res.json();

    const current = data.current;
    const daily = data.daily;

    const weatherCode = current.weather_code || 0;
    const conditionByLang = getWeatherConditionByCode(weatherCode);

    const dayKeys = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const forecast = (daily.time || []).slice(0, 7).map((dateStr: string, idx: number) => {
      const d = new Date(dateStr);
      const dayKey = dayKeys[d.getDay()] || 'Mon';
      const dayMap = WEEKDAYS_7[dayKey] || WEEKDAYS_7.Mon;
      const code = daily.weather_code?.[idx] || 0;
      const dayCondMap = getWeatherConditionByCode(code);
      return {
        date: dateStr,
        dayEn: dayMap.en,
        dayKn: dayMap.kn,
        dayByLang: dayMap,
        maxTemp: Math.round(daily.temperature_2m_max?.[idx] || 30),
        minTemp: Math.round(daily.temperature_2m_min?.[idx] || 20),
        rainProb: daily.precipitation_probability_max?.[idx] || 10,
        condition: dayCondMap.en,
        conditionByLang: dayCondMap,
      };
    });

    const alerts: WeatherData['alerts'] = [];
    if (current.precipitation > 2 || (daily.precipitation_probability_max?.[0] > 70)) {
      alerts.push({
        type: 'warning',
        titleEn: WEATHER_ALERTS_7.heavyRain.title.en,
        titleKn: WEATHER_ALERTS_7.heavyRain.title.kn,
        titleByLang: WEATHER_ALERTS_7.heavyRain.title,
        descEn: WEATHER_ALERTS_7.heavyRain.desc.en,
        descKn: WEATHER_ALERTS_7.heavyRain.desc.kn,
        descByLang: WEATHER_ALERTS_7.heavyRain.desc,
      });
    }
    if (current.temperature_2m > 36) {
      alerts.push({
        type: 'critical',
        titleEn: WEATHER_ALERTS_7.heatStress.title.en,
        titleKn: WEATHER_ALERTS_7.heatStress.title.kn,
        titleByLang: WEATHER_ALERTS_7.heatStress.title,
        descEn: WEATHER_ALERTS_7.heatStress.desc.en,
        descKn: WEATHER_ALERTS_7.heatStress.desc.kn,
        descByLang: WEATHER_ALERTS_7.heatStress.desc,
      });
    }
    if (alerts.length === 0) {
      alerts.push({
        type: 'info',
        titleEn: WEATHER_ALERTS_7.favorable.title.en,
        titleKn: WEATHER_ALERTS_7.favorable.title.kn,
        titleByLang: WEATHER_ALERTS_7.favorable.title,
        descEn: WEATHER_ALERTS_7.favorable.desc.en,
        descKn: WEATHER_ALERTS_7.favorable.desc.kn,
        descByLang: WEATHER_ALERTS_7.favorable.desc,
      });
    }

    return {
      city: district,
      district,
      temperature: Math.round(current.temperature_2m),
      apparentTemperature: Math.round(current.apparent_temperature),
      humidity: Math.round(current.relative_humidity_2m),
      precipitation: current.precipitation,
      windSpeed: Math.round(current.wind_speed_10m),
      weatherCode,
      condition: conditionByLang.en,
      conditionKn: conditionByLang.kn,
      conditionByLang,
      alerts,
      forecast
    };
  } catch {
    return {
      city: district,
      district,
      temperature: 28,
      apparentTemperature: 29,
      humidity: 62,
      precipitation: 0,
      windSpeed: 12,
      weatherCode: 1,
      condition: WEATHER_CONDITIONS_7.PartlyCloudy.en,
      conditionKn: WEATHER_CONDITIONS_7.PartlyCloudy.kn,
      conditionByLang: WEATHER_CONDITIONS_7.PartlyCloudy,
      alerts: [
        {
          type: 'info',
          titleEn: WEATHER_ALERTS_7.favorable.title.en,
          titleKn: WEATHER_ALERTS_7.favorable.title.kn,
          titleByLang: WEATHER_ALERTS_7.favorable.title,
          descEn: WEATHER_ALERTS_7.favorable.desc.en,
          descKn: WEATHER_ALERTS_7.favorable.desc.kn,
          descByLang: WEATHER_ALERTS_7.favorable.desc,
        }
      ],
      forecast: [
        { date: 'Day 1', dayEn: WEEKDAYS_7.Mon.en, dayKn: WEEKDAYS_7.Mon.kn, dayByLang: WEEKDAYS_7.Mon, maxTemp: 30, minTemp: 21, rainProb: 15, condition: WEATHER_CONDITIONS_7.PartlyCloudy.en, conditionByLang: WEATHER_CONDITIONS_7.PartlyCloudy },
        { date: 'Day 2', dayEn: WEEKDAYS_7.Tue.en, dayKn: WEEKDAYS_7.Tue.kn, dayByLang: WEEKDAYS_7.Tue, maxTemp: 31, minTemp: 22, rainProb: 20, condition: WEATHER_CONDITIONS_7.ClearSky.en, conditionByLang: WEATHER_CONDITIONS_7.ClearSky },
        { date: 'Day 3', dayEn: WEEKDAYS_7.Wed.en, dayKn: WEEKDAYS_7.Wed.kn, dayByLang: WEEKDAYS_7.Wed, maxTemp: 29, minTemp: 21, rainProb: 45, condition: WEATHER_CONDITIONS_7.LightRain.en, conditionByLang: WEATHER_CONDITIONS_7.LightRain },
        { date: 'Day 4', dayEn: WEEKDAYS_7.Thu.en, dayKn: WEEKDAYS_7.Thu.kn, dayByLang: WEEKDAYS_7.Thu, maxTemp: 28, minTemp: 20, rainProb: 60, condition: WEATHER_CONDITIONS_7.RainShowers.en, conditionByLang: WEATHER_CONDITIONS_7.RainShowers },
        { date: 'Day 5', dayEn: WEEKDAYS_7.Fri.en, dayKn: WEEKDAYS_7.Fri.kn, dayByLang: WEEKDAYS_7.Fri, maxTemp: 29, minTemp: 21, rainProb: 35, condition: WEATHER_CONDITIONS_7.PartlyCloudy.en, conditionByLang: WEATHER_CONDITIONS_7.PartlyCloudy },
        { date: 'Day 6', dayEn: WEEKDAYS_7.Sat.en, dayKn: WEEKDAYS_7.Sat.kn, dayByLang: WEEKDAYS_7.Sat, maxTemp: 30, minTemp: 22, rainProb: 10, condition: WEATHER_CONDITIONS_7.ClearSky.en, conditionByLang: WEATHER_CONDITIONS_7.ClearSky },
        { date: 'Day 7', dayEn: WEEKDAYS_7.Sun.en, dayKn: WEEKDAYS_7.Sun.kn, dayByLang: WEEKDAYS_7.Sun, maxTemp: 31, minTemp: 22, rainProb: 15, condition: WEATHER_CONDITIONS_7.ClearSky.en, conditionByLang: WEATHER_CONDITIONS_7.ClearSky },
      ]
    };
  }
}
