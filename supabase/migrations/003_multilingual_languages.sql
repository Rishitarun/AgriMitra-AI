-- Expand supported preferred_language values to all 7 languages and set Kannada ('kn') as default
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_preferred_language_check;

ALTER TABLE public.profiles
  ALTER COLUMN preferred_language SET DEFAULT 'kn';

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_preferred_language_check
  CHECK (preferred_language IN ('kn', 'en', 'hi', 'te', 'ta', 'ml', 'mr'));
