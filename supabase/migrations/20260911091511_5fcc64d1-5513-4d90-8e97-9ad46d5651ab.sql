ALTER TYPE public.check_kind ADD VALUE IF NOT EXISTS 'combined';

ALTER TABLE public.credits
  ADD COLUMN IF NOT EXISTS combined_credits integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS combined_used integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS period_start date NOT NULL DEFAULT current_date;

ALTER TABLE public.credits ALTER COLUMN similarity_credits SET DEFAULT 2;
ALTER TABLE public.credits ALTER COLUMN ai_credits SET DEFAULT 2;
ALTER TABLE public.credits ALTER COLUMN max_words SET DEFAULT 5000;

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS plan_id text NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS billing text NOT NULL DEFAULT 'monthly',
  ADD COLUMN IF NOT EXISTS current_period_start date NOT NULL DEFAULT current_date;

CREATE TABLE IF NOT EXISTS public.sharing_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'My group',
  plan_id text NOT NULL,
  category text NOT NULL,
  seats integer NOT NULL DEFAULT 5,
  status text NOT NULL DEFAULT 'active',
  ai_credits integer NOT NULL DEFAULT 0,
  plagiarism_credits integer NOT NULL DEFAULT 0,
  combined_credits integer NOT NULL DEFAULT 0,
  ai_used integer NOT NULL DEFAULT 0,
  plagiarism_used integer NOT NULL DEFAULT 0,
  combined_used integer NOT NULL DEFAULT 0,
  period_start date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sharing_group_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid NOT NULL REFERENCES public.sharing_groups(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  email text NOT NULL,
  status text NOT NULL DEFAULT 'invited',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (group_id, email)
);

GRANT SELECT ON public.sharing_groups TO authenticated;
GRANT ALL ON public.sharing_groups TO service_role;
GRANT SELECT ON public.sharing_group_members TO authenticated;
GRANT ALL ON public.sharing_group_members TO service_role;

ALTER TABLE public.sharing_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sharing_group_members ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_group_member(_group_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.sharing_group_members m
    WHERE m.group_id = _group_id AND m.user_id = _user_id AND m.status = 'active'
  ) OR EXISTS (
    SELECT 1 FROM public.sharing_groups g
    WHERE g.id = _group_id AND g.owner_user_id = _user_id
  )
$$;

DROP POLICY IF EXISTS sharing_groups_select ON public.sharing_groups;
CREATE POLICY sharing_groups_select ON public.sharing_groups
  FOR SELECT TO authenticated
  USING (owner_user_id = auth.uid() OR public.is_group_member(id, auth.uid()) OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS sharing_members_select ON public.sharing_group_members;
CREATE POLICY sharing_members_select ON public.sharing_group_members
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_group_member(group_id, auth.uid()) OR public.has_role(auth.uid(), 'admin'));