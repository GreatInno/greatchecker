CREATE INDEX IF NOT EXISTS scans_user_created_idx ON public.scans (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS scans_institution_idx ON public.scans (institution_id);
CREATE INDEX IF NOT EXISTS profiles_institution_idx ON public.profiles (institution_id);
CREATE INDEX IF NOT EXISTS institutions_admin_idx ON public.institutions (admin_user_id);
CREATE INDEX IF NOT EXISTS institution_enquiries_created_idx ON public.institution_enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS contact_enquiries_created_idx ON public.contact_enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS user_roles_user_idx ON public.user_roles (user_id);