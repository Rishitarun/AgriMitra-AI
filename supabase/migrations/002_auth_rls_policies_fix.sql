-- AgriMitra AI – Safe Additive Auth & RLS Hardening Migration
-- Preserves all existing tables and farmer records (no DROP TABLE statements).

-- 1. Allow newly authenticated Supabase Auth users to create ONLY their own profile row
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Ensure admins can also update account_status on farmer profiles
DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = id OR public.is_admin(auth.uid()));

-- 2. Restrict self-registration role assignment strictly to 'farmer' (never 'admin')
DROP POLICY IF EXISTS "user_roles_insert_farmer_only" ON public.user_roles;
CREATE POLICY "user_roles_insert_farmer_only"
  ON public.user_roles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id AND role = 'farmer');

-- 3. Ensure notifications allow recipients to mark their own notifications as read and admins to insert broadcasts
DROP POLICY IF EXISTS "notifications_update_recipient" ON public.notifications;
CREATE POLICY "notifications_update_recipient"
  ON public.notifications
  FOR UPDATE
  USING (recipient_user_id = auth.uid() OR public.is_admin(auth.uid()))
  WITH CHECK (recipient_user_id = auth.uid() OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "notifications_insert_admin_or_welcome" ON public.notifications;
CREATE POLICY "notifications_insert_admin_or_welcome"
  ON public.notifications
  FOR INSERT
  WITH CHECK (
    public.is_admin(auth.uid())
    OR (recipient_user_id = auth.uid() AND sender_admin_id IS NULL)
  );

-- 4. Helpful indexes for fast farmer & admin queries
CREATE INDEX IF NOT EXISTS idx_problem_reports_farmer_id ON public.agricultural_problem_reports(farmer_id);
CREATE INDEX IF NOT EXISTS idx_problem_reports_status ON public.agricultural_problem_reports(status);
CREATE INDEX IF NOT EXISTS idx_disease_history_farmer_id ON public.disease_detection_history(farmer_id);
CREATE INDEX IF NOT EXISTS idx_pest_history_farmer_id ON public.pest_detection_history(farmer_id);
CREATE INDEX IF NOT EXISTS idx_soil_history_farmer_id ON public.soil_analysis_history(farmer_id);
CREATE INDEX IF NOT EXISTS idx_crop_history_farmer_id ON public.crop_recommendation_history(farmer_id);
CREATE INDEX IF NOT EXISTS idx_farmer_questions_farmer_id ON public.farmer_questions(farmer_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_user_id);
