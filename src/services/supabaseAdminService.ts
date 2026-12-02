import { supabase } from '../lib/supabase';
import type { Language } from '../types';
import { DEFAULT_LANGUAGE } from '../i18n/languages';
import { translateDbTerm } from '../i18n/domainData';

function requireSb() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

export async function sbFetchAdminOverview() {
  const sb = requireSb();
  const [farmersRes, activeRes, probsRes, disCount, pestCount, soilCount, recentProbs, recentLogs] = await Promise.all([
    sb.from('user_roles').select('*', { count: 'exact', head: true }).eq('role', 'farmer'),
    sb.from('profiles').select('*', { count: 'exact', head: true }).eq('account_status', 'active'),
    sb.from('agricultural_problem_reports').select('status'),
    sb.from('disease_detection_history').select('*', { count: 'exact', head: true }),
    sb.from('pest_detection_history').select('*', { count: 'exact', head: true }),
    sb.from('soil_analysis_history').select('*', { count: 'exact', head: true }),
    sb
      .from('agricultural_problem_reports')
      .select('id, problem_category, crop_name, location, urgency_level, status, created_at, profiles!agricultural_problem_reports_farmer_id_fkey(full_name)')
      .order('created_at', { ascending: false })
      .limit(6),
    sb
      .from('admin_activity_logs')
      .select('*, profiles!admin_activity_logs_admin_id_fkey(full_name)')
      .order('created_at', { ascending: false })
      .limit(8),
  ]);

  const err = farmersRes.error || probsRes.error || recentProbs.error;
  if (err) return { ok: false, status: 403, data: { message: err.message } };

  const allProbs = probsRes.data || [];
  return {
    ok: true,
    status: 200,
    data: {
      stats: {
        totalFarmers: farmersRes.count || 0,
        totalActiveUsers: activeRes.count || 0,
        totalProblems: allProbs.length,
        pendingProblems: allProbs.filter((p) => p.status === 'Submitted').length,
        underReviewProblems: allProbs.filter((p) => p.status === 'Under Review').length,
        inProgressProblems: allProbs.filter((p) => p.status === 'In Progress').length,
        resolvedProblems: allProbs.filter((p) => p.status === 'Resolved').length,
        totalDiseaseRequests: disCount.count || 0,
        totalPestRequests: pestCount.count || 0,
        totalSoilRequests: soilCount.count || 0,
      },
      recentProblems: (recentProbs.data || []).map((r: any) => ({
        ...r,
        farmer_name: r.profiles?.full_name || 'Farmer',
      })),
      recentLogs: (recentLogs.data || []).map((l: any) => ({
        ...l,
        admin_name: l.profiles?.full_name || 'Admin',
      })),
    },
  };
}

export async function sbFetchAdminFarmers(params: { search?: string; district?: string; village?: string }) {
  const sb = requireSb();
  const { data: roles, error: roleErr } = await sb.from('user_roles').select('user_id').eq('role', 'farmer');
  if (roleErr) return { ok: false, data: { message: roleErr.message } };
  const farmerIds = (roles || []).map((r) => r.user_id);
  if (farmerIds.length === 0) return { ok: true, data: { farmers: [] } };

  const [profilesRes, detailsRes, probsRes, disRes, pestRes, soilRes] = await Promise.all([
    sb
      .from('profiles')
      .select('id, email, full_name, mobile_number, state, district, village, preferred_language, profile_photo_url, account_status, created_at')
      .in('id', farmerIds)
      .order('created_at', { ascending: false }),
    sb.from('farmer_details').select('*').in('user_id', farmerIds),
    sb.from('agricultural_problem_reports').select('farmer_id'),
    sb.from('disease_detection_history').select('farmer_id'),
    sb.from('pest_detection_history').select('farmer_id'),
    sb.from('soil_analysis_history').select('farmer_id'),
  ]);

  if (profilesRes.error) return { ok: false, data: { message: profilesRes.error.message } };
  const fdMap = new Map((detailsRes.data || []).map((d: any) => [d.user_id, d]));

  const countBy = (arr: any[]) => {
    const m: Record<string, number> = {};
    for (const row of arr) m[row.farmer_id] = (m[row.farmer_id] || 0) + 1;
    return m;
  };
  const pCount = countBy(probsRes.data || []);
  const dCount = countBy(disRes.data || []);
  const peCount = countBy(pestRes.data || []);
  const sCount = countBy(soilRes.data || []);

  const search = (params.search || '').trim().toLowerCase();
  const district = (params.district || '').trim();
  const village = (params.village || '').trim().toLowerCase();

  const merged = (profilesRes.data || [])
    .map((p: any) => {
      const fd = fdMap.get(p.id) || {};
      return {
        ...p,
        ...fd,
        id: p.id,
        problems_count: pCount[p.id] || 0,
        disease_scans_count: dCount[p.id] || 0,
        pest_scans_count: peCount[p.id] || 0,
        soil_tests_count: sCount[p.id] || 0,
      };
    })
    .filter((f: any) => {
      if (district && f.district !== district) return false;
      if (village && !String(f.village || '').toLowerCase().includes(village)) return false;
      if (search) {
        const hay = `${f.full_name} ${f.email} ${f.mobile_number} ${f.village} ${f.district}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

  return { ok: true, data: { farmers: merged } };
}

export async function sbFetchAdminFarmerDetail(id: string) {
  const sb = requireSb();
  const [profRes, fdRes, probsRes, dRes, peRes, sRes, cRes, qRes] = await Promise.all([
    sb.from('profiles').select('id, email, full_name, mobile_number, state, district, village, preferred_language, profile_photo_url, account_status, created_at').eq('id', id).single(),
    sb.from('farmer_details').select('*').eq('user_id', id).maybeSingle(),
    sb.from('agricultural_problem_reports').select('*').eq('farmer_id', id).order('created_at', { ascending: false }),
    sb.from('disease_detection_history').select('*', { count: 'exact', head: true }).eq('farmer_id', id),
    sb.from('pest_detection_history').select('*', { count: 'exact', head: true }).eq('farmer_id', id),
    sb.from('soil_analysis_history').select('*', { count: 'exact', head: true }).eq('farmer_id', id),
    sb.from('crop_recommendation_history').select('*', { count: 'exact', head: true }).eq('farmer_id', id),
    sb.from('farmer_questions').select('*', { count: 'exact', head: true }).eq('farmer_id', id),
  ]);
  if (profRes.error) return { ok: false, data: { message: profRes.error.message } };

  return {
    ok: true,
    data: {
      farmer: { ...profRes.data, ...(fdRes.data || {}), id: profRes.data.id },
      problems: probsRes.data || [],
      usageStats: {
        diseaseCount: dRes.count || 0,
        pestCount: peRes.count || 0,
        soilCount: sRes.count || 0,
        cropCount: cRes.count || 0,
        questionCount: qRes.count || 0,
      },
    },
  };
}

export async function sbUpdateFarmerStatus(adminId: string, id: string, accountStatus: 'active' | 'suspended') {
  const sb = requireSb();
  const { error } = await sb.from('profiles').update({ account_status: accountStatus }).eq('id', id);
  if (error) return { ok: false, data: { message: error.message } };
  await sb.from('admin_activity_logs').insert({
    admin_id: adminId,
    action_type: 'UPDATE_FARMER_STATUS',
    target_type: 'profiles',
    target_id: id,
    details: `Changed account status to ${accountStatus}`,
  });
  return { ok: true, data: { success: true } };
}

export async function sbFetchAdminProblems(params: { category?: string; status?: string; location?: string; dateFrom?: string; dateTo?: string }) {
  const sb = requireSb();
  const { data, error } = await sb
    .from('agricultural_problem_reports')
    .select('*, profiles!agricultural_problem_reports_farmer_id_fkey(full_name, email, mobile_number, district)')
    .order('created_at', { ascending: false });
  if (error) return { ok: false, data: { message: error.message } };

  const location = (params.location || '').trim().toLowerCase();
  const rows = (data || [])
    .map((r: any) => ({
      ...r,
      farmer_name: r.profiles?.full_name || 'Farmer',
      farmer_email: r.profiles?.email || '',
      farmer_mobile: r.profiles?.mobile_number || '',
      farmer_district: r.profiles?.district || '',
    }))
    .filter((r: any) => {
      if (params.category && params.category !== 'All' && r.problem_category !== params.category) return false;
      if (params.status && params.status !== 'All' && r.status !== params.status) return false;
      if (location && !`${r.location} ${r.farmer_district}`.toLowerCase().includes(location)) return false;
      if (params.dateFrom && r.report_date < params.dateFrom) return false;
      if (params.dateTo && r.report_date > params.dateTo) return false;
      return true;
    });

  return { ok: true, data: { problems: rows } };
}

export async function sbFetchAdminProblemDetail(id: string) {
  const sb = requireSb();
  const [repRes, notesRes] = await Promise.all([
    sb
      .from('agricultural_problem_reports')
      .select('*, profiles!agricultural_problem_reports_farmer_id_fkey(full_name, email, mobile_number, district, village)')
      .eq('id', id)
      .single(),
    sb
      .from('admin_notes')
      .select('*, profiles!admin_notes_admin_id_fkey(full_name)')
      .eq('report_id', id)
      .order('created_at', { ascending: false }),
  ]);

  if (repRes.error) return { ok: false, data: { message: repRes.error.message } };
  const r: any = repRes.data;
  return {
    ok: true,
    data: {
      report: {
        ...r,
        farmer_name: r.profiles?.full_name || 'Farmer',
        farmer_email: r.profiles?.email || '',
        farmer_mobile: r.profiles?.mobile_number || '',
        farmer_district: r.profiles?.district || '',
        farmer_village: r.profiles?.village || '',
      },
      notes: (notesRes.data || []).map((n: any) => ({ ...n, admin_name: n.profiles?.full_name || 'Admin' })),
    },
  };
}

export async function sbUpdateAdminProblem(
  adminId: string,
  id: string,
  payload: { status?: string; priority?: string; adminResponse?: string; noteText?: string }
) {
  const sb = requireSb();
  const { data: existing, error: exErr } = await sb.from('agricultural_problem_reports').select('*').eq('id', id).single();
  if (exErr || !existing) return { ok: false, data: { message: exErr?.message || 'Report not found.' } };

  const newStatus = payload.status || existing.status;
  const newPriority = payload.priority || existing.priority;
  const { data: updated, error: updErr } = await sb
    .from('agricultural_problem_reports')
    .update({
      status: newStatus,
      priority: newPriority,
      admin_response: payload.adminResponse ?? existing.admin_response,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (updErr) return { ok: false, data: { message: updErr.message } };

  if (payload.noteText && payload.noteText.trim()) {
    await sb.from('admin_notes').insert({ report_id: id, admin_id: adminId, note_text: payload.noteText.trim() });
  }

  await sb.from('notifications').insert({
    recipient_user_id: existing.farmer_id,
    sender_admin_id: adminId,
    category: 'scheme',
    title_en: `Problem Report Update (${existing.crop_name})`,
    title_kn: `ಸಮಸ್ಯೆ ವರದಿ ನವೀಕರಣ (${existing.crop_name})`,
    message_en: payload.adminResponse
      ? `Status: ${newStatus}. Admin guidance: ${payload.adminResponse}`
      : `Your "${existing.problem_category}" report for ${existing.crop_name} was updated to "${newStatus}".`,
    message_kn: payload.adminResponse
      ? `ಸ್ಥಿತಿ: ${newStatus}. ತಜ್ಞರ ಸಲಹೆ: ${payload.adminResponse}`
      : `${existing.crop_name} ಕುರಿತ ನಿಮ್ಮ ವರದಿಯ ಸ್ಥಿತಿ "${newStatus}" ಗೆ ಬದಲಾಗಿದೆ.`,
    action_feature: 'report-problem',
    related_report_id: id,
  });

  await sb.from('admin_activity_logs').insert({
    admin_id: adminId,
    action_type: 'UPDATE_PROBLEM_REPORT',
    target_type: 'agricultural_problem_reports',
    target_id: id,
    details: `Updated status=${newStatus}, priority=${newPriority}`,
  });

  const { data: notes } = await sb
    .from('admin_notes')
    .select('*, profiles!admin_notes_admin_id_fkey(full_name)')
    .eq('report_id', id)
    .order('created_at', { ascending: false });

  return {
    ok: true,
    data: {
      report: updated,
      notes: (notes || []).map((n: any) => ({ ...n, admin_name: n.profiles?.full_name || 'Admin' })),
    },
  };
}

export async function sbFetchAdminMonitoring(table: 'disease_detection_history' | 'pest_detection_history' | 'soil_analysis_history', orderCol: string) {
  const sb = requireSb();
  const { data, error } = await sb
    .from(table)
    .select(`*, profiles!${table}_farmer_id_fkey(full_name, district, village)`)
    .order(orderCol, { ascending: false });
  if (error) return { ok: false, data: { message: error.message } };
  return {
    ok: true,
    data: {
      records: (data || []).map((r: any) => ({
        ...r,
        farmer_name: r.profiles?.full_name || 'Farmer',
        district: r.profiles?.district || '',
        village: r.profiles?.village || '',
      })),
    },
  };
}

export async function sbFetchAdminAnalytics(lang: Language = DEFAULT_LANGUAGE, dateFrom = '', dateTo = '') {
  const sb = requireSb();
  const probRes = await sbFetchAdminProblems({ dateFrom, dateTo });
  if (!probRes.ok) return probRes;
  const reports = probRes.data.problems || [];

  const byCategoryMap: Record<string, number> = {};
  const byDistrictMap: Record<string, number> = {};
  const byCropMap: Record<string, number> = {};
  const byMonthMap: Record<string, number> = {};
  let minDate = '';
  let maxDate = '';

  for (const r of reports) {
    byCategoryMap[r.problem_category] = (byCategoryMap[r.problem_category] || 0) + 1;
    const dist = r.farmer_district || r.location;
    byDistrictMap[dist] = (byDistrictMap[dist] || 0) + 1;
    byCropMap[r.crop_name] = (byCropMap[r.crop_name] || 0) + 1;
    const monthKey = String(r.report_date || r.created_at).slice(0, 7);
    byMonthMap[monthKey] = (byMonthMap[monthKey] || 0) + 1;
    const dStr = String(r.report_date || r.created_at).slice(0, 10);
    if (!minDate || dStr < minDate) minDate = dStr;
    if (!maxDate || dStr > maxDate) maxDate = dStr;
  }

  const byCategory = Object.entries(byCategoryMap).map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count);
  const byDistrict = Object.entries(byDistrictMap).map(([district, count]) => ({ district, count })).sort((a, b) => b.count - a.count);
  const byCrop = Object.entries(byCropMap).map(([crop, count]) => ({ crop, count })).sort((a, b) => b.count - a.count);
  const byMonth = Object.entries(byMonthMap).map(([month, count]) => ({ month, count })).sort((a, b) => a.month.localeCompare(b.month));

  const [disRes, pestRes, soilRes, qRes] = await Promise.all([
    sb.from('disease_detection_history').select('detected_disease'),
    sb.from('pest_detection_history').select('pest_name'),
    sb.from('soil_analysis_history').select('soil_type, soil_ph'),
    sb.from('farmer_questions').select('question_category, submitted_question, created_at').eq('consent_given', true).order('created_at', { ascending: false }).limit(8),
  ]);

  const countKey = (arr: any[], k: string) => {
    const m: Record<string, number> = {};
    for (const row of arr) m[row[k]] = (m[row[k]] || 0) + 1;
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 6);
  };
  const topDiseases = countKey(disRes.data || [], 'detected_disease').map(([disease, count]) => ({ disease, count }));
  const topPests = countKey(pestRes.data || [], 'pest_name').map(([pest, count]) => ({ pest, count }));

  const soilMap: Record<string, { sum: number; count: number }> = {};
  for (const s of soilRes.data || []) {
    if (!soilMap[s.soil_type]) soilMap[s.soil_type] = { sum: 0, count: 0 };
    soilMap[s.soil_type].sum += Number(s.soil_ph);
    soilMap[s.soil_type].count += 1;
  }
  const soilIssues = Object.entries(soilMap).map(([soil_type, v]) => ({ soil_type, avg_ph: v.sum / v.count, count: v.count }));
  const commonQuestions = (qRes.data || []).map((q: any) => ({ category: q.question_category, question: q.submitted_question, created_at: q.created_at }));

  const topCat = translateDbTerm(byCategory[0]?.category || '', lang);
  const topCrop = translateDbTerm(byCrop[0]?.crop || '', lang);
  const sDate = dateFrom || minDate || 'N/A';
  const eDate = dateTo || maxDate || 'N/A';

  const emptyByLang: Record<Language, string> = {
    kn: 'ಆಯ್ದ ದಿನಾಂಕದ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಯಾವುದೇ ವರದಿಗಳಿಲ್ಲ.',
    en: 'No agricultural problem reports were submitted during the selected date range.',
    hi: 'चयनित तिथि सीमा में कोई कृषि समस्या रिपोर्ट प्राप्त नहीं हुई।',
    te: 'ఎంచుకున్న తేదీలలో ఎటువంటి వ్యవసాయ సమస్యల నివేదికలు లేవు.',
    ta: 'தேர்ந்தெடுக்கப்பட்ட காலகட்டத்தில் வேளாண் புகார்கள் எதுவும் இல்லை.',
    ml: 'തിരഞ്ഞെടുത്ത തീയതികളിൽ കാർഷിക റിപ്പോർട്ടുകളൊന്നുമില്ല.',
    mr: 'निवडलेल्या कालावधीत कोणतेही कृषी समस्या अहवाल नाहीत.',
  };
  const summaryByLang: Record<Language, string> = {
    kn: `ವಿಶ್ಲೇಷಿಸಿದ ${reports.length} ವರದಿಗಳಲ್ಲಿ (${sDate} - ${eDate}), "${topCat}" ವಿಭಾಗದಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು (${byCategory[0]?.count || 0}) ಮತ್ತು ${topCrop} ಪ್ರಮುಖ ಬೆಳೆಯಾಗಿದೆ.`,
    en: `Across ${reports.length} submitted reports (${sDate} to ${eDate}), "${topCat}" is the top category (${byCategory[0]?.count || 0} reports), led by ${topCrop || 'regional crops'}.`,
    hi: `कुल ${reports.length} रिपोर्टों (${sDate} से ${eDate}) में "${topCat}" शीर्ष श्रेणी (${byCategory[0]?.count || 0}) है और ${topCrop} प्रमुख फसल है।`,
    te: `మొత్తం ${reports.length} నివేదికలలో (${sDate} నుండి ${eDate}), "${topCat}" అత్యధిక విభాగం (${byCategory[0]?.count || 0}), ప్రధాన పంట ${topCrop}.`,
    ta: `மொத்த ${reports.length} அறிக்கைகளில் (${sDate} - ${eDate}), "${topCat}" முதலிடத்தில் (${byCategory[0]?.count || 0}) உள்ளது; முக்கிய பயிர்: ${topCrop}.`,
    ml: `ആകെ ${reports.length} റിപ്പോർട്ടുകളിൽ (${sDate} - ${eDate}), "${topCat}" മുന്നിലാണ് (${byCategory[0]?.count || 0}); പ്രധാന വിള: ${topCrop}.`,
    mr: `एकूण ${reports.length} अहवालांपैकी (${sDate} ते ${eDate}), "${topCat}" हा प्रमुख प्रकार (${byCategory[0]?.count || 0}) असून ${topCrop} प्रमुख पीक आहे.`,
  };

  const summary = reports.length === 0 ? emptyByLang[lang] : summaryByLang[lang];

  return {
    ok: true,
    data: {
      totalReportsAnalyzed: reports.length,
      dateRange: { start: dateFrom || minDate || 'N/A', end: dateTo || maxDate || 'N/A' },
      byCategory,
      byDistrict,
      byCrop,
      byMonth,
      topDiseases,
      topPests,
      soilIssues,
      commonQuestions,
      aiObservation: { summary, generatedBy: 'supabase-aggregation', isObservationOnly: true },
    },
  };
}

export async function sbBroadcastNotification(adminId: string, payload: Record<string, any>) {
  const sb = requireSb();
  const tKn = payload.titleKn || payload.titleEn;
  const mKn = payload.messageKn || payload.messageEn;

  if (payload.targetMode === 'selected' && Array.isArray(payload.recipientUserIds) && payload.recipientUserIds.length > 0) {
    const rows = payload.recipientUserIds.map((uid: string) => ({
      recipient_user_id: uid,
      sender_admin_id: adminId,
      category: payload.category || 'general',
      title_en: payload.titleEn,
      title_kn: tKn,
      message_en: payload.messageEn,
      message_kn: mKn,
      action_feature: payload.actionFeature || null,
    }));
    const { error } = await sb.from('notifications').insert(rows);
    if (error) return { ok: false, data: { message: error.message } };
  } else {
    const { error } = await sb.from('notifications').insert({
      recipient_user_id: null,
      sender_admin_id: adminId,
      category: payload.category || 'general',
      title_en: payload.titleEn,
      title_kn: tKn,
      message_en: payload.messageEn,
      message_kn: mKn,
      action_feature: payload.actionFeature || null,
    });
    if (error) return { ok: false, data: { message: error.message } };
  }

  await sb.from('admin_activity_logs').insert({
    admin_id: adminId,
    action_type: 'BROADCAST_ALERT',
    target_type: 'notifications',
    target_id: payload.targetMode === 'selected' ? 'selected' : 'all',
    details: `Sent "${payload.titleEn}"`,
  });
  return { ok: true, data: { success: true } };
}

export async function sbFetchAdminNotifications() {
  const sb = requireSb();
  const [notifsRes, logsRes] = await Promise.all([
    sb.from('notifications').select('*, profiles!notifications_recipient_user_id_fkey(full_name)').order('created_at', { ascending: false }).limit(50),
    sb.from('admin_activity_logs').select('*, profiles!admin_activity_logs_admin_id_fkey(full_name)').order('created_at', { ascending: false }).limit(50),
  ]);
  if (notifsRes.error) return { ok: false, data: { message: notifsRes.error.message } };
  return {
    ok: true,
    data: {
      notifications: (notifsRes.data || []).map((n: any) => ({ ...n, recipient_name: n.profiles?.full_name || null })),
      activityLogs: (logsRes.data || []).map((l: any) => ({ ...l, admin_name: l.profiles?.full_name || 'Admin' })),
    },
  };
}
