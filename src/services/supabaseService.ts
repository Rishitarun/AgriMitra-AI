import { supabase } from '../lib/supabase';
import { DEFAULT_LANGUAGE, normalizeLanguage } from '../i18n/languages';

function requireSb() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

function mapSupabaseAuthError(err: any): string {
  const msg = String(err?.message || '').toLowerCase();
  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return 'Incorrect email or password. Please verify your credentials and try again.';
  }
  if (msg.includes('already registered') || msg.includes('already exists') || msg.includes('user_already_exists')) {
    return 'An account with this email address already exists. Please sign in instead.';
  }
  if (msg.includes('invalid email')) {
    return 'Please enter a valid email address.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please verify your email address before signing in, or check your Supabase Auth email confirmation settings.';
  }
  if (msg.includes('jwt expired') || msg.includes('session')) {
    return 'Your session has expired. Please sign in again.';
  }
  return err?.message || 'Authentication service error.';
}

export async function fetchSupabaseUserBundle(userId: string) {
  const sb = requireSb();
  const { data: profile, error: profErr } = await sb
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (profErr) throw new Error(`Database connection error loading profile: ${profErr.message}`);
  if (!profile) {
    throw new Error('Profile record is missing in database. Please contact support or complete registration.');
  }

  const { data: roleRow, error: roleErr } = await sb
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  if (roleErr) throw new Error(`Error verifying user role: ${roleErr.message}`);
  if (!roleRow || !roleRow.role) {
    throw new Error('Account role record is missing in user_roles table.');
  }

  const { data: farmerDetails, error: fdErr } = await sb
    .from('farmer_details')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (fdErr) throw new Error(`Error loading farm details: ${fdErr.message}`);

  return {
    ...profile,
    role: roleRow.role,
    farmer_details: farmerDetails || null,
  };
}

export async function sbRegisterFarmer(payload: Record<string, any>) {
  const sb = requireSb();
  const email = String(payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');

  const { data: signUpData, error: signUpError } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: payload.fullName,
      },
    },
  });

  if (signUpError) {
    return { ok: false, status: 400, data: { error: 'SUPABASE_AUTH_ERROR', message: mapSupabaseAuthError(signUpError) } };
  }

  const authUser = signUpData.user;
  if (!authUser) {
    return { ok: false, status: 500, data: { error: 'NO_USER_RETURNED', message: 'Supabase Auth did not return a user account.' } };
  }

  // Note: If email confirmation is required and no session was returned, check identities length (Supabase returns empty identities on duplicate signup when confirmation is enabled)
  if (Array.isArray(authUser.identities) && authUser.identities.length === 0) {
    return { ok: false, status: 409, data: { error: 'EMAIL_EXISTS', message: 'An account with this email already exists.' } };
  }

  if (!signUpData.session) {
    return {
      ok: false,
      status: 202,
      data: {
        error: 'EMAIL_CONFIRMATION_REQUIRED',
        message: 'Account created in Supabase Auth. Please confirm your email link before signing in so your profile can be finalized.',
      },
    };
  }

  const userId = authUser.id;
  const { error: profErr } = await sb.from('profiles').insert({
    id: userId,
    email,
    full_name: String(payload.fullName || '').trim(),
    mobile_number: String(payload.mobileNumber || '').trim(),
    state: String(payload.state || 'Karnataka'),
    district: String(payload.district || 'Mandya'),
    village: String(payload.village || ''),
    preferred_language: normalizeLanguage(payload.preferredLanguage, DEFAULT_LANGUAGE),
    profile_photo_url: payload.profilePhotoUrl || null,
    account_status: 'active',
  });

  if (profErr) {
    return { ok: false, status: 500, data: { error: 'PROFILE_INSERT_FAILED', message: `Failed to save profile: ${profErr.message}` } };
  }

  // Strictly 'farmer' — RLS enforces role = 'farmer' on client inserts
  const { error: roleErr } = await sb.from('user_roles').insert({
    user_id: userId,
    role: 'farmer',
  });

  if (roleErr) {
    return { ok: false, status: 500, data: { error: 'ROLE_INSERT_FAILED', message: `Failed to assign farmer role: ${roleErr.message}` } };
  }

  const { error: fdErr } = await sb.from('farmer_details').insert({
    user_id: userId,
    farm_name: String(payload.farmName || ''),
    total_land_area: Number(payload.totalLandArea) || 1.0,
    land_measurement_unit: String(payload.landMeasurementUnit || 'Acres'),
    soil_type: String(payload.soilType || 'Red Sandy Loam'),
    main_crops: String(payload.mainCrops || ''),
    irrigation_availability: String(payload.irrigationAvailability || 'Borewell'),
    taluk: String(payload.taluk || ''),
  });

  if (fdErr) {
    return { ok: false, status: 500, data: { error: 'FARM_DETAILS_INSERT_FAILED', message: `Failed to save farm details: ${fdErr.message}` } };
  }

  await sb.from('notifications').insert({
    recipient_user_id: userId,
    category: 'general',
    title_en: 'Welcome to AgriMitra AI!',
    title_kn: 'ಅಗ್ರಿಮಿತ್ರ AI ಗೆ ಸ್ವಾಗತ!',
    message_en: `Your farmer account for ${payload.district || 'Karnataka'} is active.`,
    message_kn: `${payload.district || 'ಕರ್ನಾಟಕ'} ಜಿಲ್ಲೆಯ ನಿಮ್ಮ ರೈತ ಖಾತೆ ಸಕ್ರಿಯವಾಗಿದೆ.`,
    action_feature: 'farmer-dashboard',
  });

  const userBundle = await fetchSupabaseUserBundle(userId);
  return {
    ok: true,
    status: 201,
    data: { token: signUpData.session.access_token, user: userBundle },
  };
}

export async function sbLogin(email: string, password: string, portal: 'farmer' | 'admin') {
  const sb = requireSb();
  const { data, error } = await sb.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error || !data.user || !data.session) {
    return {
      ok: false,
      status: 401,
      data: { error: 'INVALID_CREDENTIALS', message: mapSupabaseAuthError(error) },
    };
  }

  try {
    const bundle = await fetchSupabaseUserBundle(data.user.id);
    if (bundle.account_status !== 'active') {
      await sb.auth.signOut();
      return { ok: false, status: 403, data: { error: 'ACCOUNT_SUSPENDED', message: 'This account is suspended.' } };
    }
    if (portal === 'admin' && bundle.role !== 'admin') {
      await sb.auth.signOut();
      return {
        ok: false,
        status: 403,
        data: { error: 'ADMIN_ACCESS_DENIED', message: 'Unauthorized: This account does not have Administrator privileges.' },
      };
    }
    if (portal === 'farmer' && bundle.role === 'admin') {
      await sb.auth.signOut();
      return {
        ok: false,
        status: 403,
        data: { error: 'USE_ADMIN_PORTAL', message: 'Administrators must sign in through the Admin Login portal.' },
      };
    }
    return { ok: true, status: 200, data: { token: data.session.access_token, user: bundle } };
  } catch (err: any) {
    await sb.auth.signOut();
    return { ok: false, status: 500, data: { error: 'PROFILE_LOAD_FAILED', message: err?.message || 'Failed to load profile.' } };
  }
}

export async function sbLogout() {
  const sb = requireSb();
  const { error } = await sb.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function sbUpdateProfile(userId: string, role: string, payload: Record<string, any>) {
  const sb = requireSb();
  const { error: profErr } = await sb
    .from('profiles')
    .update({
      full_name: payload.fullName,
      mobile_number: payload.mobileNumber,
      state: payload.state,
      district: payload.district,
      village: payload.village,
      preferred_language: payload.preferredLanguage ? normalizeLanguage(payload.preferredLanguage, DEFAULT_LANGUAGE) : undefined,
      profile_photo_url: payload.profilePhotoUrl ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (profErr) {
    return { ok: false, data: { error: 'PROFILE_UPDATE_FAILED', message: profErr.message } };
  }

  if (role === 'farmer') {
    const { error: fdErr } = await sb.from('farmer_details').upsert(
      {
        user_id: userId,
        farm_name: payload.farmName || '',
        total_land_area: Number(payload.totalLandArea) || 1.0,
        land_measurement_unit: payload.landMeasurementUnit || 'Acres',
        soil_type: payload.soilType || 'Red Sandy Loam',
        main_crops: payload.mainCrops || '',
        irrigation_availability: payload.irrigationAvailability || 'Borewell',
        taluk: payload.taluk || '',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    if (fdErr) {
      return { ok: false, data: { error: 'FARM_UPDATE_FAILED', message: fdErr.message } };
    }
  }

  const bundle = await fetchSupabaseUserBundle(userId);
  return { ok: true, data: { user: bundle } };
}

export async function sbFetchFarmerHistory(userId: string) {
  const sb = requireSb();
  const [diseases, pests, soils, crops, reports] = await Promise.all([
    sb.from('disease_detection_history').select('*').eq('farmer_id', userId).order('detection_date', { ascending: false }).limit(20),
    sb.from('pest_detection_history').select('*').eq('farmer_id', userId).order('detection_date', { ascending: false }).limit(20),
    sb.from('soil_analysis_history').select('*').eq('farmer_id', userId).order('analysis_date', { ascending: false }).limit(20),
    sb.from('crop_recommendation_history').select('*').eq('farmer_id', userId).order('recommendation_date', { ascending: false }).limit(20),
    sb.from('agricultural_problem_reports').select('*').eq('farmer_id', userId).order('created_at', { ascending: false }).limit(20),
  ]);
  const firstErr = diseases.error || pests.error || soils.error || crops.error || reports.error;
  if (firstErr) throw new Error(firstErr.message);

  return {
    diseases: diseases.data || [],
    pests: pests.data || [],
    soils: soils.data || [],
    crops: crops.data || [],
    reports: reports.data || [],
  };
}

export async function sbSubmitProblemReport(userId: string, payload: Record<string, any>) {
  const sb = requireSb();
  const urgency = payload.urgencyLevel || 'Medium';
  const priority = urgency === 'Critical' ? 'Urgent' : urgency === 'High' ? 'High' : urgency === 'Low' ? 'Low' : 'Normal';
  const { data, error } = await sb
    .from('agricultural_problem_reports')
    .insert({
      farmer_id: userId,
      problem_category: payload.problemCategory,
      crop_name: payload.cropName,
      problem_description: payload.problemDescription,
      image_ref: payload.imageRef || null,
      location: payload.location,
      report_date: payload.reportDate || new Date().toISOString().slice(0, 10),
      urgency_level: urgency,
      status: 'Submitted',
      priority,
    })
    .select()
    .single();

  if (error) return { ok: false, data: { error: 'REPORT_INSERT_FAILED', message: error.message } };
  return { ok: true, data: { report: data } };
}

export async function sbRecordSoilAnalysis(userId: string, payload: Record<string, any>) {
  const sb = requireSb();
  const { data, error } = await sb
    .from('soil_analysis_history')
    .insert({
      farmer_id: userId,
      soil_type: payload.soilType || 'Red Sandy Loam',
      soil_ph: Number(payload.soilPh) || 6.5,
      nitrogen_level: Number(payload.nitrogenLevel) || 260,
      phosphorus_level: Number(payload.phosphorusLevel) || 18,
      potassium_level: Number(payload.potassiumLevel) || 240,
      organic_carbon: Number(payload.organicCarbon) || 0.55,
      ec: Number(payload.ec) || 0.4,
      soil_analysis_result: String(payload.soilAnalysisResult || 'Completed'),
    })
    .select()
    .single();

  if (error) return { ok: false, error: 'SOIL_SAVE_FAILED', message: error.message };
  return { ok: true, id: data.id, success: true };
}

export async function sbRecordDiseaseDetection(userId: string, data: any, imageBase64?: string) {
  const sb = requireSb();
  const treatmentStr = Array.isArray(data.recommendedTreatment) ? data.recommendedTreatment.join(' | ') : String(data.recommendedTreatment || '');
  await sb.from('disease_detection_history').insert({
    farmer_id: userId,
    crop_name: String(data.cropName || 'Crop'),
    image_ref: imageBase64 ? imageBase64.slice(0, 250000) : null,
    detected_disease: String(data.detectedDisease || ''),
    confidence_level: String(data.confidenceLevel || ''),
    ai_analysis: String(data.diseaseDescription || ''),
    treatment_recommendation: treatmentStr,
  });
}

export async function sbRecordPestDetection(userId: string, data: any, imageBase64?: string) {
  const sb = requireSb();
  const cropStr = Array.isArray(data.affectedCrops) ? data.affectedCrops.join(', ') : 'Field Crop';
  await sb.from('pest_detection_history').insert({
    farmer_id: userId,
    crop_name: cropStr,
    pest_name: String(data.pestName || ''),
    image_ref: imageBase64 ? imageBase64.slice(0, 250000) : null,
    ai_analysis: String(data.damageDescription || ''),
  });
}

export async function sbRecordCropRecommendation(userId: string, params: any, result: any) {
  const sb = requireSb();
  const soilInfo = `${params.soilType || ''}, pH ${params.soilPh || ''}, N:${params.nitrogen || ''} P:${params.phosphorus || ''} K:${params.potassium || ''}`;
  const recCrops = (result.crops || []).map((c: any) => c.cropName).join(', ');
  await sb.from('crop_recommendation_history').insert({
    farmer_id: userId,
    soil_info: soilInfo,
    location: String(params.district || 'Karnataka'),
    recommended_crops: recCrops,
  });
}

export async function sbRecordFarmerQuestion(userId: string, category: string, question: string, reply: string) {
  const sb = requireSb();
  await sb.from('farmer_questions').insert({
    farmer_id: userId,
    question_category: category,
    submitted_question: question,
    ai_response: reply,
    consent_given: true,
  });
}

export async function sbFetchNotifications(userId: string) {
  const sb = requireSb();
  const { data, error } = await sb
    .from('notifications')
    .select('*')
    .or(`recipient_user_id.is.null,recipient_user_id.eq.${userId}`)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);
  return { notifications: data || [] };
}

export async function sbMarkNotificationRead(id: string) {
  const sb = requireSb();
  const { error } = await sb.from('notifications').update({ is_read: true }).eq('id', id);
  if (error) throw new Error(error.message);
  return { success: true };
}
