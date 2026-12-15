-- Public and signed-out catalogue reads evaluate the active-product RLS policy,
-- which calls has_role. Grant execute only to the two application roles.
grant execute on function public.has_role(uuid, text) to anon, authenticated;
