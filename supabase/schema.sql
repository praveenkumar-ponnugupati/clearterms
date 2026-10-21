-- ClearTerms database schema for Supabase.
-- Run once in the Supabase dashboard: SQL Editor > New query > paste this file > Run.
-- Safe to re-run: every statement checks whether the object already exists.
--
-- Security model: Row Level Security (RLS) is on for every table, so the browser (publishable key)
-- can only ever read or change the signed-in user's own rows. The server's secret key is used only
-- for daily AI limits (take_ai_quota) and account deletion.

-- 1. Profiles: one row per user, created automatically at sign-up.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 100),
  preferred_provider text check (char_length(preferred_provider) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Saved agreements and their reviews.
create table if not exists public.agreements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  agreement_text text check (char_length(agreement_text) <= 200000),
  review jsonb,                                   -- the last review shown to the user
  review_source text check (review_source in ('ai', 'basic')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists agreements_user_created_idx on public.agreements (user_id, created_at desc);

-- 3. Daily AI usage per user, so limits survive restarts and work across servers.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('analyze', 'chat')),
  source text not null check (source in ('server', 'user')),
  count integer not null default 0,
  primary key (user_id, day, kind, source)
);

-- Keep updated_at current.
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists agreements_updated_at on public.agreements;
create trigger agreements_updated_at before update on public.agreements for each row execute function public.set_updated_at();

-- Create a profile when someone signs up (name taken from their Google account, if any).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 100))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Row Level Security: users only see and change their own rows.
alter table public.profiles enable row level security;
alter table public.agreements enable row level security;
alter table public.ai_usage enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "Users read own agreements" on public.agreements;
create policy "Users read own agreements" on public.agreements for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users add own agreements" on public.agreements;
create policy "Users add own agreements" on public.agreements for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users change own agreements" on public.agreements;
create policy "Users change own agreements" on public.agreements for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own agreements" on public.agreements;
create policy "Users delete own agreements" on public.agreements for delete to authenticated using ((select auth.uid()) = user_id);

-- Users may see their own usage; only the server changes it (through take_ai_quota).
drop policy if exists "Users read own usage" on public.ai_usage;
create policy "Users read own usage" on public.ai_usage for select to authenticated using ((select auth.uid()) = user_id);

-- Count one AI request against today's limit. Returns false when the limit is already reached.
-- Atomic, so two requests at the same moment cannot both slip past the limit.
create or replace function public.take_ai_quota(p_user uuid, p_kind text, p_source text, p_limit integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  used integer;
begin
  if p_limit < 1 then
    return false;
  end if;
  insert into public.ai_usage as u (user_id, day, kind, source, count)
  values (p_user, (now() at time zone 'utc')::date, p_kind, p_source, 1)
  on conflict (user_id, day, kind, source) do update set count = u.count + 1
    where u.count < p_limit
  returning u.count into used;
  return used is not null;
end $$;

-- Only the server (secret key = service_role) may call it; signed-in users cannot reset their own limits.
revoke execute on function public.take_ai_quota(uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.take_ai_quota(uuid, text, text, integer) to service_role;
