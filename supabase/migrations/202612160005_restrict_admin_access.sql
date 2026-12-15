create or replace function public.has_role(target_user_id uuid, target_role text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select target_user_id = (select auth.uid())
    and exists (
      select 1 from public.user_roles
      where user_id = target_user_id and role = target_role
    )
    and (
      target_role <> 'admin'
      or lower(btrim(coalesce((select auth.jwt() ->> 'email'), ''))) = 'massiveflame0109@gmail.com'
    );
$$;
