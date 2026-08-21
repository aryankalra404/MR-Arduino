-- Run this once in Supabase Dashboard → SQL Editor.
create table if not exists public.level_progress (
  user_id uuid references auth.users(id) on delete cascade not null,
  level_id text not null,
  completed_at timestamptz not null default now(),
  xp_earned integer not null default 0,
  primary key (user_id, level_id)
);

alter table public.level_progress enable row level security;

create policy "Users manage their own progress"
on public.level_progress for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
