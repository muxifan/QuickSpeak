-- QuickSpeak Supabase schema
-- Run this in Supabase Dashboard → SQL Editor.

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  completed_topics text[] not null default '{}',
  last_topic text,
  current_stage integer not null default 1 check (current_stage between 1 and 3),
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

-- A signed-in user can read only their own progress row.
create policy "Users can read own progress"
on public.user_progress
for select
to authenticated
using (auth.uid() = user_id);

-- A signed-in user can create only their own progress row.
create policy "Users can insert own progress"
on public.user_progress
for insert
to authenticated
with check (auth.uid() = user_id);

-- A signed-in user can update only their own progress row.
create policy "Users can update own progress"
on public.user_progress
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert, update on public.user_progress to authenticated;
