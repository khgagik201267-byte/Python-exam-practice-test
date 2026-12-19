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
--   admin:   everything; changes roles and teacher groups, makes teacher codes, reads the role history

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
-- (not security definer, on purpose: current_user is then the role of whoever runs the update.
--  Through the site that is 'authenticated', and only the admin passes. Supabase's SQL Editor and the
--  teacher-code function below run as the database owner, so they may change a role.)
create or replace function public.guard_profile() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.role is distinct from old.role and current_user in ('anon', 'authenticated') and not public.is_admin() then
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

-- ---------- teacher codes, role history, sign-in methods ----------
-- The admin makes a one-time code on the site (Admin panel → Teacher codes) and gives it to a teacher.
-- The teacher enters it on their Account page and becomes a teacher of the groups the code names.
-- The code itself is never stored, only its SHA-256 fingerprint. A code works once, until it expires
-- (at most 30 days) or the admin cancels it. No code can make anyone an admin: that stays a manual step.
-- Every role change and every teacher-group change is written to role_history, for the admin to read.

create table if not exists public.teacher_codes (
  id bigint generated always as identity primary key,
  code_hash text not null unique,
  hint text not null,
  groups text[] not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_by uuid references public.profiles (id) on delete set null,
  used_by_label text,
  used_at timestamptz,
  revoked_at timestamptz
);

-- failed code tries, for the limit of 10 an hour per account
create table if not exists public.code_attempts (
  user_id uuid not null,
  at timestamptz not null default now()
);
create index if not exists code_attempts_idx on public.code_attempts (user_id, at);

create table if not exists public.role_history (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid,
  user_label text,
  what text not null,            -- 'role', 'group+' or 'group-'
  old_value text,
  new_value text,
  how text not null,             -- 'admin panel', 'code ····ABCD' or 'database'
  by_label text
);
create index if not exists role_history_at_idx on public.role_history (at desc);

-- nobody reaches these three tables directly; only the functions below (as the database owner) do
alter table public.teacher_codes enable row level security;
alter table public.code_attempts enable row level security;
alter table public.role_history enable row level security;
revoke all on public.teacher_codes, public.code_attempts, public.role_history from public, anon, authenticated;

-- who did it, for the history: the signed-in account, or the SQL Editor
create or replace function public.history_by() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select coalesce(nullif(email, ''), name) from public.profiles where id = auth.uid()), 'database');
$$;
create or replace function public.history_how() returns text
language sql stable security definer set search_path = public as $$
  select coalesce(nullif(current_setting('acp.how', true), ''),
                  case when auth.uid() is null then 'database' else 'admin panel' end);
$$;

create or replace function public.log_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role then
    insert into public.role_history (user_id, user_label, what, old_value, new_value, how, by_label)
    values (new.id, coalesce(nullif(new.email, ''), new.name), 'role', old.role, new.role, public.history_how(), public.history_by());
  end if;
  return null;
end;
$$;
drop trigger if exists log_role on public.profiles;
create trigger log_role after update on public.profiles
  for each row execute function public.log_role();

create or replace function public.log_teacher_group() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  tid uuid;
  g text;
  who text;
begin
  if tg_op = 'DELETE' then tid := old.teacher_id; g := old.grp; else tid := new.teacher_id; g := new.grp; end if;
  select coalesce(nullif(email, ''), name) into who from public.profiles where id = tid;
  if not found then return null; end if;   -- the account itself is being deleted
  insert into public.role_history (user_id, user_label, what, new_value, how, by_label)
  values (tid, who, case when tg_op = 'DELETE' then 'group-' else 'group+' end, g, public.history_how(), public.history_by());
  return null;
end;
$$;
drop trigger if exists log_teacher_group on public.teacher_groups;
create trigger log_teacher_group after insert or delete on public.teacher_groups
  for each row execute function public.log_teacher_group();

-- the admin makes a code; it is returned once and never again
create or replace function public.create_teacher_code(p_groups text[], p_days integer) returns text
language plpgsql security definer set search_path = public as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';   -- 32 signs, no 0/O or 1/I
  gs text[];
  b bytea;
  s text;
  i integer;
begin
  if not public.is_admin() then raise exception 'only the admin can make teacher codes'; end if;
  select array_agg(distinct btrim(g) order by btrim(g)) into gs from unnest(p_groups) g where btrim(g) <> '';
  if gs is null or cardinality(gs) > 10 then raise exception 'choose between 1 and 10 groups'; end if;
  if exists (select 1 from unnest(gs) g where g !~ '^[A-Za-z0-9 ._-]{1,40}$' or g = 'other') then raise exception 'bad group name'; end if;
  if p_days is null or p_days < 1 or p_days > 30 then raise exception 'a code lasts 1 to 30 days'; end if;
  if (select count(*) from public.teacher_codes where used_at is null and revoked_at is null and expires_at > now()) >= 50 then
    raise exception 'too many open codes: cancel some first';
  end if;
  loop
    -- 12 random signs (60 bits) from the random bytes of a UUID; bytes 6 and 8 carry its version, so skip them
    b := uuid_send(gen_random_uuid());
    s := '';
    foreach i in array array[0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 13, 14] loop
      s := s || substr(alphabet, get_byte(b, i) % 32 + 1, 1);
    end loop;
    exit when not exists (select 1 from public.teacher_codes where code_hash = encode(sha256(convert_to(s, 'UTF8')), 'hex'));
  end loop;
  insert into public.teacher_codes (code_hash, hint, groups, created_by, expires_at)
  values (encode(sha256(convert_to(s, 'UTF8')), 'hex'), right(s, 4), gs, auth.uid(), now() + make_interval(days => p_days));
  return 'TCH-' || substr(s, 1, 4) || '-' || substr(s, 5, 4) || '-' || substr(s, 9, 4);
end;
$$;

create or replace function public.revoke_teacher_code(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'only the admin can cancel teacher codes'; end if;
  update public.teacher_codes set revoked_at = now() where id = p_id and used_at is null and revoked_at is null;
end;
$$;

create or replace function public.list_teacher_codes()
returns table (id bigint, hint text, groups text[], created_at timestamptz, expires_at timestamptz, used_by_label text, used_at timestamptz, revoked_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'only the admin can see teacher codes'; end if;
  return query select c.id, c.hint, c.groups, c.created_at, c.expires_at, c.used_by_label, c.used_at, c.revoked_at
    from public.teacher_codes c order by c.created_at desc limit 100;
end;
$$;

create or replace function public.list_role_history()
returns table (at timestamptz, user_label text, what text, old_value text, new_value text, how text, by_label text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'only the admin can see the history'; end if;
  return query select h.at, h.user_label, h.what, h.old_value, h.new_value, h.how, h.by_label
    from public.role_history h order by h.at desc, h.id desc limit 100;
end;
$$;

-- how each account signs in (email, google), for the badge in the Admin panel
create or replace function public.admin_accounts_meta()
returns table (id uuid, providers text[], last_sign_in timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'only the admin can see this'; end if;
  return query select u.id,
      array(select jsonb_array_elements_text(case when jsonb_typeof(u.raw_app_meta_data -> 'providers') = 'array'
                                                  then u.raw_app_meta_data -> 'providers' else '[]'::jsonb end)),
      u.last_sign_in_at
    from auth.users u;
end;
$$;

-- a signed-in student or teacher enters a code. Answers with a word instead of an error, so that a
-- wrong try is still counted: ok, invalid, expired, used, too_many, admin, signin
create or replace function public.redeem_teacher_code(p_code text) returns text
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  my public.profiles;
  s text;
  c public.teacher_codes;
  g text;
begin
  if me is null then return 'signin'; end if;
  select * into my from public.profiles where id = me;
  if not found then return 'signin'; end if;
  if my.role = 'admin' then return 'admin'; end if;
  perform pg_advisory_xact_lock(hashtext('acp-code-' || me::text));   -- one try at a time per account
  delete from public.code_attempts where user_id = me and at < now() - interval '1 day';
  if (select count(*) from public.code_attempts where user_id = me and at > now() - interval '1 hour') >= 10 then
    return 'too_many';
  end if;
  s := regexp_replace(upper(coalesce(left(p_code, 100), '')), '[^A-Z0-9]', '', 'g');
  if length(s) = 15 and left(s, 3) = 'TCH' then s := substr(s, 4); end if;
  if length(s) = 12 then
    select * into c from public.teacher_codes where code_hash = encode(sha256(convert_to(s, 'UTF8')), 'hex') for update;
  end if;
  if c.id is null or c.revoked_at is not null then
    insert into public.code_attempts (user_id) values (me);
    return 'invalid';
  end if;
  if c.used_at is not null then
    insert into public.code_attempts (user_id) values (me);
    return 'used';
  end if;
  if c.expires_at <= now() then
    insert into public.code_attempts (user_id) values (me);
    return 'expired';
  end if;
  perform set_config('acp.how', 'code ····' || c.hint, true);
  update public.teacher_codes set used_by = me, used_by_label = coalesce(nullif(my.email, ''), my.name), used_at = now() where id = c.id;
  update public.profiles set role = 'teacher' where id = me;
  foreach g in array c.groups loop
    insert into public.teacher_groups (teacher_id, grp) values (me, g) on conflict do nothing;
  end loop;
  perform set_config('acp.how', '', true);
  return 'ok';
end;
$$;

-- only signed-in accounts may call these (each one checks again who is asking)
revoke all on function public.create_teacher_code(text[], integer), public.revoke_teacher_code(bigint),
  public.list_teacher_codes(), public.list_role_history(), public.admin_accounts_meta(),
  public.redeem_teacher_code(text), public.history_by(), public.history_how() from public, anon;
revoke all on function public.history_by(), public.history_how() from authenticated;
grant execute on function public.create_teacher_code(text[], integer), public.revoke_teacher_code(bigint),
  public.list_teacher_codes(), public.list_role_history(), public.admin_accounts_meta(),
  public.redeem_teacher_code(text) to authenticated;

-- ---------- make yourself the admin (run once, with YOUR email, after you signed up on the site) ----------
-- update public.profiles set role = 'admin' where email = 'you@example.com';
