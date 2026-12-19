-- ACT Practise accounts: run this once in Supabase → SQL Editor → New query → Run.
-- Safe to run again (it drops and recreates the policies and functions it owns).
--
-- Tables
--   profiles        one row per account: name, group, role (student / teacher / admin)
--   teacher_groups  which groups a teacher sees (set by the admin)
--   attempts        every submitted paper or quiz; a result the student deletes on the site is only
--                   marked deleted_by_student and stays visible to the teacher and the admin
--   progress_blobs  the student's saved progress (the same data as the site's backup file), for syncing devices
--
-- Who sees what (row level security)
--   student: own profile, own attempts, own progress
--   teacher: the profiles, attempts and progress of students in the teacher's groups (read only)
--   admin:   everything; changes roles and teacher groups

-- ---------- tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text not null default '',
  grp text,
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.teacher_groups (
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  grp text not null,
  primary key (teacher_id, grp)
);

create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  subj text not null,
  key text not null,
  label text,
  score real not null,
  secs integer,
  mode text,
  pending integer not null default 0,
  tp jsonb,
  start bigint not null,
  finished_at timestamptz not null,
  deleted_by_student boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, subj, start)
);
create index if not exists attempts_user_idx on public.attempts (user_id, finished_at desc);

create table if not exists public.progress_blobs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- helper functions (security definer: they read profiles without running into its own policies) ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- true when the signed-in user is a teacher (or admin) who sees this student's group
create or replace function public.teaches(student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1
    from public.profiles s
    join public.teacher_groups tg on tg.grp = s.grp
    join public.profiles me on me.id = tg.teacher_id
    where s.id = student and tg.teacher_id = auth.uid() and me.role = 'teacher'
  );
$$;

-- a new account gets a profile; the name comes from Google (full_name) or the sign-up form (name)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, left(btrim(coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name', '')), 100))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- only the admin changes roles; nobody changes their id or email through the site
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is empty in Supabase's own SQL Editor, where the project owner makes the first admin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'only the admin can change roles';
  end if;
  new.id := old.id;
  new.email := old.email;
  new.created_at := old.created_at;
  return new;
end;
$$;
drop trigger if exists guard_profile on public.profiles;
create trigger guard_profile before update on public.profiles
  for each row execute function public.guard_profile();

-- a result the student deleted stays deleted (and stays in the table for the teacher)
create or replace function public.guard_attempt() returns trigger
language plpgsql as $$
begin
  new.deleted_by_student := old.deleted_by_student or new.deleted_by_student;
  new.user_id := old.user_id;
  new.subj := old.subj;
  new.start := old.start;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists guard_attempt on public.attempts;
create trigger guard_attempt before update on public.attempts
  for each row execute function public.guard_attempt();

-- one account cannot fill the free database: at most 20 000 stored results each
-- (the site keeps 60 per subject on the device, so a real student stays far below)
create or replace function public.limit_attempts() returns trigger
language plpgsql as $$
begin
  if (select count(*) from public.attempts where user_id = new.user_id) >= 20000 then
    raise exception 'too many results stored for this account';
  end if;
  return new;
end;
$$;
drop trigger if exists limit_attempts on public.attempts;
create trigger limit_attempts before insert on public.attempts
  for each row execute function public.limit_attempts();

-- ---------- size and shape limits (what the site sends always fits; anything else is refused) ----------
alter table public.profiles drop constraint if exists profiles_sizes;
alter table public.profiles add constraint profiles_sizes check (
  char_length(name) <= 100 and (grp is null or grp ~ '^[A-Za-z0-9 ._-]{1,40}$')) not valid;
alter table public.teacher_groups drop constraint if exists teacher_groups_sizes;
alter table public.teacher_groups add constraint teacher_groups_sizes check (grp ~ '^[A-Za-z0-9 ._-]{1,40}$') not valid;
alter table public.attempts drop constraint if exists attempts_sizes;
alter table public.attempts add constraint attempts_sizes check (
  subj ~ '^[a-z0-9_-]{1,30}$' and char_length(key) <= 60 and char_length(coalesce(label, '')) <= 200
  and char_length(coalesce(mode, '')) <= 20 and score between 0 and 1000 and pending between 0 and 1000
  and (secs is null or secs between 0 and 864000) and (tp is null or pg_column_size(tp) <= 20000)) not valid;
alter table public.progress_blobs drop constraint if exists progress_blobs_size;
alter table public.progress_blobs add constraint progress_blobs_size check (pg_column_size(data) <= 2000000) not valid;

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.teacher_groups enable row level security;
alter table public.attempts enable row level security;
alter table public.progress_blobs enable row level security;

-- the site reaches these tables only as a signed-in user; the policies below decide which rows
-- (explicit, because new projects can be set not to grant API access to new tables)
grant usage on schema public to anon, authenticated;
revoke all on public.profiles, public.teacher_groups, public.attempts, public.progress_blobs from anon;
grant select, insert, update, delete on public.profiles, public.teacher_groups, public.attempts, public.progress_blobs to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin(), public.teaches(uuid) to authenticated;

drop policy if exists "profiles: read" on public.profiles;
drop policy if exists "profiles: update own or admin" on public.profiles;
drop policy if exists "profiles: admin delete" on public.profiles;
create policy "profiles: read" on public.profiles for select
  using (id = auth.uid() or public.teaches(id) or public.is_admin());
create policy "profiles: update own or admin" on public.profiles for update
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy "profiles: admin delete" on public.profiles for delete using (public.is_admin());

drop policy if exists "teacher_groups: read" on public.teacher_groups;
drop policy if exists "teacher_groups: admin writes" on public.teacher_groups;
create policy "teacher_groups: read" on public.teacher_groups for select
  using (teacher_id = auth.uid() or public.is_admin());
create policy "teacher_groups: admin writes" on public.teacher_groups for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "attempts: read" on public.attempts;
drop policy if exists "attempts: insert own" on public.attempts;
drop policy if exists "attempts: update own" on public.attempts;
drop policy if exists "attempts: admin delete" on public.attempts;
create policy "attempts: read" on public.attempts for select
  using (user_id = auth.uid() or public.teaches(user_id));
create policy "attempts: insert own" on public.attempts for insert with check (user_id = auth.uid());
create policy "attempts: update own" on public.attempts for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "attempts: admin delete" on public.attempts for delete using (public.is_admin());

drop policy if exists "progress: read" on public.progress_blobs;
drop policy if exists "progress: insert own" on public.progress_blobs;
drop policy if exists "progress: update own" on public.progress_blobs;
create policy "progress: read" on public.progress_blobs for select
  using (user_id = auth.uid() or public.teaches(user_id));
create policy "progress: insert own" on public.progress_blobs for insert with check (user_id = auth.uid());
create policy "progress: update own" on public.progress_blobs for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- make yourself the admin (run once, with YOUR email, after you signed up on the site) ----------
-- update public.profiles set role = 'admin' where email = 'you@example.com';
