
CREATE POLICY "inst_enq_admin_select" ON public.institution_enquiries FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "contact_enq_admin_select" ON public.contact_enquiries FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
GRANT SELECT ON public.institution_enquiries TO authenticated;
GRANT SELECT ON public.contact_enquiries TO authenticated;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, public;
