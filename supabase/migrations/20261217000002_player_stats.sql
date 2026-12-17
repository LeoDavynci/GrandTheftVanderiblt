-- One row of progress per account: the profile statistics and what has been found. Deleting the account deletes it.
create table if not exists public.player_stats (
  user_id uuid primary key references auth.users (id) on delete cascade,
  time_played_sec integer not null default 0 check (time_played_sec >= 0),
  distance_m integer not null default 0 check (distance_m >= 0),
  webs_swung integer not null default 0 check (webs_swung >= 0),
  discovered text[] not null default '{}' check (cardinality(discovered) <= 2000),
  golden_squirrels integer[] not null default '{}' check (cardinality(golden_squirrels) <= 100),
  updated_at timestamptz not null default now()
);

-- A player reads and writes only their own row. Guests have no access.
alter table public.player_stats enable row level security;
revoke all on public.player_stats from anon, authenticated;
grant select, insert, update on public.player_stats to authenticated;

drop policy if exists "read own stats" on public.player_stats;
create policy "read own stats" on public.player_stats for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "add own stats" on public.player_stats;
create policy "add own stats" on public.player_stats for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "change own stats" on public.player_stats;
create policy "change own stats" on public.player_stats for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
