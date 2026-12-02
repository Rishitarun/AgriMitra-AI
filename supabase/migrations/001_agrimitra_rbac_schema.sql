-- AgriMitra AI – Supabase PostgreSQL + Row Level Security (RLS) Migration
-- 12 Core Normalized Tables for Farmer & Admin RBAC Platform

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  password_hash TEXT,
  state TEXT NOT NULL DEFAULT 'Karnataka',
  district TEXT NOT NULL,
  village TEXT NOT NULL DEFAULT '',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'kn')),
  profile_photo_url TEXT,
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. user_roles
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('farmer', 'admin')),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id)
);

-- 3. farmer_details
CREATE TABLE IF NOT EXISTS public.farmer_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  farm_name TEXT,
  total_land_area NUMERIC(10, 2) NOT NULL DEFAULT 1.0,
  land_measurement_unit TEXT NOT NULL DEFAULT 'Acres',
  soil_type TEXT NOT NULL DEFAULT 'Red Sandy Loam',
  main_crops TEXT NOT NULL DEFAULT '',
  irrigation_availability TEXT NOT NULL DEFAULT 'Borewell',
  taluk TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. agricultural_problem_reports
CREATE TABLE IF NOT EXISTS public.agricultural_problem_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  problem_category TEXT NOT NULL,
  crop_name TEXT NOT NULL,
  problem_description TEXT NOT NULL,
  image_ref TEXT,
  location TEXT NOT NULL,
  report_date DATE NOT NULL DEFAULT CURRENT_DATE,
  urgency_level TEXT NOT NULL DEFAULT 'Medium' CHECK (urgency_level IN ('Low', 'Medium', 'High', 'Critical')),
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Under Review', 'In Progress', 'Resolved')),
  priority TEXT NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Low', 'Normal', 'High', 'Urgent')),
  admin_response TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. disease_detection_history
CREATE TABLE IF NOT EXISTS public.disease_detection_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  image_ref TEXT,
  detected_disease TEXT NOT NULL,
  confidence_level TEXT,
  ai_analysis TEXT NOT NULL,
  treatment_recommendation TEXT NOT NULL,
  detection_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. pest_detection_history
CREATE TABLE IF NOT EXISTS public.pest_detection_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  pest_name TEXT NOT NULL,
  image_ref TEXT,
  ai_analysis TEXT NOT NULL,
  detection_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. soil_analysis_history
CREATE TABLE IF NOT EXISTS public.soil_analysis_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  soil_type TEXT NOT NULL,
  soil_ph NUMERIC(4, 2) NOT NULL,
  nitrogen_level NUMERIC(8, 2) NOT NULL,
  phosphorus_level NUMERIC(8, 2) NOT NULL,
  potassium_level NUMERIC(8, 2) NOT NULL,
  organic_carbon NUMERIC(5, 2),
  ec NUMERIC(5, 2),
  soil_analysis_result TEXT NOT NULL,
  analysis_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. crop_recommendation_history
CREATE TABLE IF NOT EXISTS public.crop_recommendation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  soil_info TEXT NOT NULL,
  location TEXT NOT NULL,
  recommended_crops TEXT NOT NULL,
  recommendation_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. farmer_questions
CREATE TABLE IF NOT EXISTS public.farmer_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_category TEXT NOT NULL,
  submitted_question TEXT NOT NULL,
  ai_response TEXT,
  consent_given BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. admin_notes
CREATE TABLE IF NOT EXISTS public.admin_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.agricultural_problem_reports(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  note_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  category TEXT NOT NULL DEFAULT 'general',
  title_en TEXT NOT NULL,
  title_kn TEXT NOT NULL,
  message_en TEXT NOT NULL,
  message_kn TEXT NOT NULL,
  action_feature TEXT,
  related_report_id UUID REFERENCES public.agricultural_problem_reports(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. admin_activity_logs
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row Level Security Helper Function
CREATE OR REPLACE FUNCTION public.is_admin(uid UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = uid AND role = 'admin'
  );
$$;

-- Enable RLS on all 12 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agricultural_problem_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disease_detection_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pest_detection_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soil_analysis_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_recommendation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Policies: Farmers access own rows; Admins access authorized records
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin(auth.uid()));
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "farmer_details_own_or_admin" ON public.farmer_details FOR ALL USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "problem_reports_select_own_or_admin" ON public.agricultural_problem_reports FOR SELECT USING (auth.uid() = farmer_id OR public.is_admin(auth.uid()));
CREATE POLICY "problem_reports_insert_own" ON public.agricultural_problem_reports FOR INSERT WITH CHECK (auth.uid() = farmer_id);
CREATE POLICY "problem_reports_update_admin" ON public.agricultural_problem_reports FOR UPDATE USING (public.is_admin(auth.uid()));
CREATE POLICY "disease_history_own_or_admin" ON public.disease_detection_history FOR ALL USING (auth.uid() = farmer_id OR public.is_admin(auth.uid()));
CREATE POLICY "pest_history_own_or_admin" ON public.pest_detection_history FOR ALL USING (auth.uid() = farmer_id OR public.is_admin(auth.uid()));
CREATE POLICY "soil_history_own_or_admin" ON public.soil_analysis_history FOR ALL USING (auth.uid() = farmer_id OR public.is_admin(auth.uid()));
CREATE POLICY "crop_history_own_or_admin" ON public.crop_recommendation_history FOR ALL USING (auth.uid() = farmer_id OR public.is_admin(auth.uid()));
CREATE POLICY "farmer_questions_own_or_admin" ON public.farmer_questions FOR ALL USING (auth.uid() = farmer_id OR public.is_admin(auth.uid()));
CREATE POLICY "admin_notes_admin_only" ON public.admin_notes FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "notifications_recipient_or_admin" ON public.notifications FOR SELECT USING (recipient_user_id IS NULL OR recipient_user_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE POLICY "admin_logs_admin_only" ON public.admin_activity_logs FOR ALL USING (public.is_admin(auth.uid()));
