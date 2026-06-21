create extension if not exists "uuid-ossp";

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz default now()
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.levels (
  id text primary key,
  zone text not null,
  zone_order integer not null,
  level_order integer not null,
  title text not null,
  instruction text not null,
  hint text,
  initial_code text not null default '',
  target_evaluation jsonb not null,
  is_published boolean not null default true,
  created_at timestamptz default now()
);

create table public.progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  level_id text not null references public.levels(id) on delete cascade,
  completed boolean not null default false,
  completed_at timestamptz,
  attempts integer not null default 0,
  created_at timestamptz default now(),
  unique(user_id, level_id)
);

alter table public.profiles enable row level security;
alter table public.levels enable row level security;
alter table public.progress enable row level security;

create policy "users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "admins read all profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "authenticated users read published levels"
  on public.levels for select
  using (auth.role() = 'authenticated' and is_published = true);

create policy "admins manage levels"
  on public.levels for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "users manage own progress"
  on public.progress for all
  using (auth.uid() = user_id);

create policy "admins read all progress"
  on public.progress for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );
