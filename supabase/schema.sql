-- Run this once in Supabase Dashboard → SQL Editor.

-- 1. Level progress table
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

-- 2. Profiles table (leaderboard + profile page)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  display_name text not null default 'Maker',
  xp integer not null default 0
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  to authenticated, anon
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- 3. Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      split_part(new.email, '@', 1),
      'Maker'
    )
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. RPC called by the frontend to complete a level
create or replace function public.complete_level(p_level_id text, p_xp integer)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.level_progress (user_id, level_id, xp_earned)
  values (auth.uid(), p_level_id, p_xp)
  on conflict (user_id, level_id) do nothing;

  update public.profiles
  set xp = (
    select coalesce(sum(xp_earned), 0)
    from public.level_progress
    where user_id = auth.uid()
  )
  where id = auth.uid();
end;
$$;
