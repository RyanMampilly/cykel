-- CYKEL schema. Safe to re-run in the Supabase SQL Editor.
-- Community totals use a security-definer function so individual routes stay private.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  vehicle_efficiency_l_per_100km numeric(5, 2) default 8.9,
  fuel_price_per_liter numeric(5, 3) default 1.55,
  emissions_factor_kg_per_l numeric(5, 3) default 2.31,
  created_at timestamptz default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', 'cyclist_' || substr(new.id::text, 1, 6))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table if not exists public.journeys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mode text not null check (mode in ('bike', 'walk', 'ebike')),
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_seconds integer not null,
  distance_km numeric(8, 3) not null,
  avg_speed_kmh numeric(5, 2) not null,
  route_coordinates jsonb not null,
  gasoline_saved_l numeric(8, 3) not null,
  co2_avoided_kg numeric(8, 3) not null,
  money_saved numeric(8, 2) not null,
  battery_start_pct integer,
  battery_end_pct integer,
  energy_used_wh numeric(8, 2),
  created_at timestamptz default now()
);

create index if not exists idx_journeys_user_date
  on public.journeys (user_id, started_at desc);

-- Aggregates only. Runs as the function owner so riders cannot read each other's routes.
create or replace function public.get_community_stats()
returns table (
  active_cyclists bigint,
  total_journeys bigint,
  total_distance_km numeric,
  total_gasoline_saved_l numeric,
  total_co2_avoided_kg numeric,
  total_money_saved numeric
)
language sql
stable
security definer
set search_path = public
as $$
  select
    count(distinct user_id),
    count(id),
    coalesce(sum(distance_km), 0),
    coalesce(sum(gasoline_saved_l), 0),
    coalesce(sum(co2_avoided_kg), 0),
    coalesce(sum(money_saved), 0)
  from public.journeys;
$$;

revoke all on function public.get_community_stats() from public;
grant execute on function public.get_community_stats() to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.journeys enable row level security;

drop policy if exists "Users view own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users view own journeys" on public.journeys;
drop policy if exists "Users insert own journeys" on public.journeys;
drop policy if exists "Users delete own journeys" on public.journeys;

create policy "Users view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users view own journeys"
  on public.journeys for select
  using (auth.uid() = user_id);

create policy "Users insert own journeys"
  on public.journeys for insert
  with check (auth.uid() = user_id);

create policy "Users delete own journeys"
  on public.journeys for delete
  using (auth.uid() = user_id);

  grant usage on schema public to anon, authenticated;

grant select, update on table public.profiles to authenticated;
grant select, insert, delete on table public.journeys to authenticated;
