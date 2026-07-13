-- Run this once in your Supabase project's SQL Editor
-- (Project -> SQL Editor -> New query -> paste -> Run).

-- One row per trip. `id` matches the string IDs the app already generates
-- client-side (e.g. "t1732000000000"), so it's text, not uuid.
-- `data` holds every other trip field as JSON since the app's trip shape
-- evolves; user_id + id give you normal row-level querying in the table
-- editor.
create table if not exists trips (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists trips_user_id_idx on trips (user_id);

-- One row per user, holding their display name.
create table if not exists profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text,
  updated_at timestamptz not null default now()
);

-- Row Level Security: every policy below scopes rows to auth.uid(), so a
-- signed-in user can only ever see or write their own trips/profile, even
-- though the browser talks to Supabase directly with the public
-- publishable key.
alter table trips enable row level security;
alter table profiles enable row level security;

create policy "Users manage their own trips"
  on trips for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own profile"
  on profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
