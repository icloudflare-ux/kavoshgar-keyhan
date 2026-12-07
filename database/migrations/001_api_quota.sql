-- Apply in STAGING first. No service-role key is needed by the application.
-- Hard ceilings: 20 AI calls/user/UTC day, 10 Telegram calls/admin/UTC hour.
-- Counts attempts, including failed upstream calls. Global provider budgets and
-- concurrency/idempotency controls remain separate deployment requirements.
begin;
create table if not exists public.api_quota (
  user_id uuid not null references auth.users(id) on delete cascade,
  feature text not null check (feature in ('gemini','telegram')),
  bucket timestamptz not null,
  used integer not null check (used > 0),
  primary key (user_id, feature, bucket)
);
alter table public.api_quota enable row level security;
revoke all on public.api_quota from public, anon, authenticated;
create or replace function public.consume_api_quota(feature_name text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  metadata jsonb := coalesce(auth.jwt()->'app_metadata', '{}'::jsonb);
  ceiling integer;
  window_start timestamptz;
  accepted integer;
begin
  if actor is null then raise exception 'Authentication required'; end if;
  if feature_name = 'gemini' then
    ceiling := 20;
    window_start := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  elsif feature_name = 'telegram' then
    if coalesce(metadata->>'role','') <> 'admin' then raise exception 'Access denied'; end if;
    ceiling := 10;
    window_start := date_trunc('hour', now() at time zone 'UTC') at time zone 'UTC';
  else raise exception 'Unknown feature';
  end if;
  insert into public.api_quota as q(user_id,feature,bucket,used)
    values (actor,feature_name,window_start,1)
    on conflict(user_id,feature,bucket) do update set used=q.used+1
    where q.used < ceiling
    returning used into accepted;
  return accepted is not null;
end;
$$;
revoke all on function public.consume_api_quota(text) from public, anon;
grant execute on function public.consume_api_quota(text) to authenticated;
commit;
-- Schedule deletion of buckets older than the operational retention period
-- using a privileged maintenance job. Do not grant clients DELETE access.
