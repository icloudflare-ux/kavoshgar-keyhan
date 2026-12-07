-- Existing profiles table required. Review/export existing policies BEFORE
-- applying: unknown policies are deliberately NOT silently deleted here.
-- Abort if other policies exist, since permissive policies combine using OR.
begin;
do $$
begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='profiles'
    and policyname not in ('profiles_owner_select','profiles_owner_insert','profiles_owner_update','profiles_owner_delete')) then
    raise exception 'Review existing profiles policies before migration';
  end if;
end $$;
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon;
grant select, insert, update, delete on public.profiles to authenticated;
drop policy if exists profiles_owner_select on public.profiles;
drop policy if exists profiles_owner_insert on public.profiles;
drop policy if exists profiles_owner_update on public.profiles;
drop policy if exists profiles_owner_delete on public.profiles;
create policy profiles_owner_select on public.profiles for select to authenticated using (auth.uid() = user_id);
create policy profiles_owner_insert on public.profiles for insert to authenticated with check (auth.uid() = user_id);
create policy profiles_owner_update on public.profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy profiles_owner_delete on public.profiles for delete to authenticated using (auth.uid() = user_id);
commit;
-- This protects profiles only. Review views, RPCs, experiences, storage and
-- realtime separately; this file is not proof of complete database isolation.
