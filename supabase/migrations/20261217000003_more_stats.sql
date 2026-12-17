-- More profile statistics: people bonked, fender benders, top speed and highest point above the ground.
alter table public.player_stats
  add column if not exists bonks integer not null default 0 check (bonks >= 0),
  add column if not exists crashes integer not null default 0 check (crashes >= 0),
  add column if not exists top_speed_mps real not null default 0 check (top_speed_mps >= 0),
  add column if not exists highest_m real not null default 0 check (highest_m >= 0);
