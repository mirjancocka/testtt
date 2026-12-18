-- Snapsolve schema. RLS on every table: a user only sees/changes their own rows.
-- Paid content (full steps) is never readable from the browser: column grants hide it,
-- the server (service role) reads it after checking the plan with Kwop.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  answers jsonb not null default '{}'::jsonb,
  intended_plan text,
  source jsonb,
  kwop_k text,
  created_at timestamptz not null default now()
);

create table public.solves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  device_id text,
  subject text,
  topic text,
  title text,
  image_path text,
  result jsonb,
  simpler jsonb,
  created_at timestamptz not null default now()
);
create index solves_user_idx on public.solves(user_id, created_at desc);
create index solves_device_idx on public.solves(device_id) where user_id is null;

create table public.practice (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  solve_id uuid references public.solves(id) on delete cascade,
  subject text,
  problem jsonb not null,
  created_at timestamptz not null default now()
);
create index practice_user_idx on public.practice(user_id, created_at desc);

create table public.usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  period text not null,
  kind text not null,
  count int not null default 0,
  primary key (user_id, period, kind)
);

create table public.anon_tries (
  key text not null,
  day date not null,
  count int not null default 0,
  primary key (key, day)
);

alter table public.profiles enable row level security;
alter table public.solves enable row level security;
alter table public.practice enable row level security;
alter table public.usage enable row level security;
alter table public.anon_tries enable row level security;

create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own solves read" on public.solves for select to authenticated using (user_id = auth.uid());
create policy "own solves delete" on public.solves for delete to authenticated using (user_id = auth.uid());
create policy "own practice read" on public.practice for select to authenticated using (user_id = auth.uid());
create policy "own practice delete" on public.practice for delete to authenticated using (user_id = auth.uid());
create policy "own usage read" on public.usage for select to authenticated using (user_id = auth.uid());
-- anon_tries: no policy = no access from the browser at all (server only).

-- Column-level privileges: the browser never reads paid content.
revoke all on public.solves from anon, authenticated;
grant select (id, user_id, subject, topic, title, created_at) on public.solves to authenticated;
grant delete on public.solves to authenticated;
revoke all on public.practice from anon, authenticated;
grant select (id, user_id, solve_id, subject, created_at) on public.practice to authenticated;
grant delete on public.practice to authenticated;
revoke all on public.profiles from anon;
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (answers) on public.profiles to authenticated;
revoke all on public.usage from anon, authenticated;
grant select on public.usage to authenticated;
revoke all on public.anon_tries from anon, authenticated;

-- New user → profile row.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Atomic counters (server only).
create function public.bump_usage(p_user uuid, p_period text, p_kind text, p_limit int)
returns int language plpgsql security definer set search_path = '' as $$
declare c int;
begin
  insert into public.usage (user_id, period, kind, count) values (p_user, p_period, p_kind, 1)
  on conflict (user_id, period, kind) do update set count = public.usage.count + 1
    where public.usage.count < p_limit
  returning count into c;
  return coalesce(c, -1);
end $$;

create function public.bump_anon(p_key text, p_limit int)
returns int language plpgsql security definer set search_path = '' as $$
declare c int;
begin
  insert into public.anon_tries (key, day, count) values (p_key, current_date, 1)
  on conflict (key, day) do update set count = public.anon_tries.count + 1
    where public.anon_tries.count < p_limit
  returning count into c;
  return coalesce(c, -1);
end $$;

revoke execute on function public.bump_usage(uuid, text, text, int) from public, anon, authenticated;
revoke execute on function public.bump_anon(text, int) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Private bucket for homework photos (server writes, signed URLs to read).
insert into storage.buckets (id, name, public) values ('uploads', 'uploads', false) on conflict do nothing;
