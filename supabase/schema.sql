-- =====================================================================
-- MIST Nuclear Engineering Club (MNEC) — Supabase schema
-- Target: Supabase (PostgreSQL 15+), run in Dashboard → SQL Editor.
-- For a FRESH start, run supabase/reset.sql first, then this file.
-- Safe to re-run on top of itself (it drops and recreates policies and
-- triggers; it never drops tables or data).
--
-- How people get in
--   visitor      = no login. Reads public content only.
--   member       = registered through the website AND approved by an admin.
--   admin        = approved account with role 'admin'. Manages members and content.
--   super admin  = an admin with is_super_admin = true. Created in Supabase
--                  (see README). Only super admins add or remove other admins,
--                  and nobody can remove a super admin's access through the app.
--
-- Registration → status 'pending'. Until an admin sets it to 'approved' the
-- person cannot log in (their auth account is banned) and has no privileges.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 0. ENUMS
-- ---------------------------------------------------------------------
do $$ begin create type public.user_role as enum ('member', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin create type public.membership_status as enum ('pending', 'approved', 'rejected', 'suspended');
exception when duplicate_object then null; end $$;

do $$ begin create type public.change_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin create type public.article_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin create type public.reaction_type as enum ('like', 'insightful', 'applause');
exception when duplicate_object then null; end $$;

do $$ begin create type public.comment_kind as enum ('comment', 'query');
exception when duplicate_object then null; end $$;


-- ---------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------

-- 1.1 One profile per account (created only by the signup trigger).
--     Members change name / student ID / department / batch only through an
--     admin-approved request (1.2); about + photo they can change freely.
create table if not exists public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  full_name      text not null check (char_length(btrim(full_name)) between 2 and 120),
  email          text not null,
  member_type    text not null default 'student',        -- 'student' (students and alumni) or 'teacher' (teachers and research assistants)
  student_id     text check (char_length(btrim(student_id)) between 1 and 40),   -- students only
  department     text not null check (char_length(btrim(department)) between 1 and 120),
  batch          text check (char_length(btrim(batch)) between 1 and 40),        -- students only
  designation    text,                                   -- teachers only, e.g. "Lecturer"
  photo_path     text,                                   -- object in the private 'member-photos' bucket
  about          text check (about is null or char_length(about) <= 1000),
  role           public.user_role not null default 'member',
  is_super_admin boolean not null default false,
  status         public.membership_status not null default 'pending',
  review_note    text,
  reviewed_by    uuid references public.profiles (id) on delete set null,
  reviewed_at    timestamptz,
  email_confirmed_at timestamptz,                         -- copied from auth.users when the applicant confirms their email
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint super_admin_is_approved_admin
    check (not is_super_admin or (role = 'admin' and status = 'approved'))
);

-- Upgrade for databases created before email verification was tracked (no-op otherwise)
alter table public.profiles add column if not exists email_confirmed_at timestamptz;

-- Teachers and research assistants can apply too: they have a designation instead of a student ID and batch.
alter table public.profiles add column if not exists member_type text not null default 'student';
alter table public.profiles add column if not exists designation text;
alter table public.profiles alter column student_id drop not null;
alter table public.profiles alter column batch drop not null;
alter table public.profiles drop constraint if exists profiles_member_type_check;
alter table public.profiles add constraint profiles_member_type_check check (member_type in ('student', 'teacher'));
alter table public.profiles drop constraint if exists profiles_designation_check;
alter table public.profiles add constraint profiles_designation_check
  check (designation is null or char_length(btrim(designation)) between 1 and 120);
alter table public.profiles drop constraint if exists profile_type_fields;
alter table public.profiles add constraint profile_type_fields check (
  (member_type = 'student' and student_id is not null and batch is not null)
  or (member_type = 'teacher' and designation is not null));
create unique index if not exists profiles_student_id_key on public.profiles (lower(student_id));
create index if not exists idx_profiles_status on public.profiles (status, created_at desc);

-- 1.2 Requests by approved members to change their name / student ID / department / batch
create table if not exists public.profile_change_requests (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  changes     jsonb not null,                            -- {"full_name": "new value", …} changed fields only
  previous    jsonb not null,                            -- the values being replaced, for the reviewer
  status      public.change_status not null default 'pending',
  review_note text,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at  timestamptz not null default now()
);
create unique index if not exists one_pending_change_per_user
  on public.profile_change_requests (user_id) where status = 'pending';
create index if not exists idx_change_requests_status on public.profile_change_requests (status, created_at desc);

-- 1.2b Emails the super admin has invited as admins. Whoever registers with one
--      of these emails becomes an approved admin straight away.
create table if not exists public.admin_invites (
  email      text primary key check (email = lower(btrim(email))),
  invited_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- 1.3 Official club news & announcements (admin-written)
create table if not exists public.news (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(btrim(title)) > 0),
  slug            text not null unique,
  excerpt         text,
  body            text not null,
  category        text not null default 'announcement'
                    check (category in ('announcement','event','achievement','notice','publication','general')),
  cover_image_url text,
  is_featured     boolean not null default false,
  is_published    boolean not null default true,
  published_at    timestamptz not null default now(),
  created_by      uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 1.4 Member-written articles (moderated)
create table if not exists public.articles (
  id              uuid primary key default gen_random_uuid(),
  author_id       uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  author_name     text not null default '',            -- snapshot, set by trigger
  title           text not null check (char_length(btrim(title)) between 3 and 200),
  slug            text not null unique,
  excerpt         text check (excerpt is null or char_length(excerpt) <= 400),
  body_md         text not null check (char_length(body_md) between 50 and 100000),
  category        text                                 -- retired: topics are now tags (kept so old rows survive)
                    check (category is null or category in ('research_summary','explainer','reactor_physics','opinion',
                                        'radiation_safety','medical_applications','event_report','other')),
  tags            text[] not null default '{}' check (cardinality(tags) <= 8),
  cover_image_url text,
  status          public.article_status not null default 'pending',
  admin_feedback  text,
  reviewed_by     uuid references public.profiles (id) on delete set null,
  reviewed_at     timestamptz,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Articles no longer have a category: topics are tags. Upgrade for existing databases.
alter table public.articles alter column category drop not null;
alter table public.articles alter column category drop default;
-- keep each old category as a tag so nothing is lost
update public.articles a
   set tags = a.tags || array[t.tag], category = null
  from (values ('research_summary', 'research-summary'), ('explainer', 'explainer'), ('reactor_physics', 'reactor-physics'),
               ('opinion', 'opinion'), ('radiation_safety', 'radiation-safety'),
               ('medical_applications', 'medical-applications'), ('event_report', 'event-report')) as t(cat, tag)
 where a.category = t.cat and cardinality(a.tags) < 8 and not (t.tag = any (a.tags));

-- 1.4b Edits to PUBLISHED articles: held here until an admin approves them, then copied onto the article.
create table if not exists public.article_revisions (
  id              uuid primary key default gen_random_uuid(),
  article_id      uuid not null references public.articles (id) on delete cascade,
  author_id       uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  title           text not null check (char_length(btrim(title)) between 3 and 200),
  excerpt         text check (excerpt is null or char_length(excerpt) <= 400),
  body_md         text not null check (char_length(body_md) between 50 and 100000),
  tags            text[] not null default '{}' check (cardinality(tags) <= 8),
  cover_image_url text,
  status          public.change_status not null default 'pending',
  review_note     text,
  reviewed_by     uuid references public.profiles (id) on delete set null,
  reviewed_at     timestamptz,
  created_at      timestamptz not null default now()
);
create unique index if not exists uq_article_revisions_pending on public.article_revisions (article_id) where status = 'pending';
create index if not exists idx_article_revisions_status on public.article_revisions (status, created_at desc);

-- 1.5 Reactions on approved articles (a member can give each type once)
create table if not exists public.article_reactions (
  article_id uuid not null references public.articles (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  reaction   public.reaction_type not null,
  created_at timestamptz not null default now(),
  primary key (article_id, user_id, reaction)
);

-- 1.6 Comments, technical queries, and one level of replies
create table if not exists public.article_comments (
  id          uuid primary key default gen_random_uuid(),
  article_id  uuid not null references public.articles (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  author_name text not null default '',                -- snapshot, set by trigger
  kind        public.comment_kind not null default 'comment',
  parent_id   uuid references public.article_comments (id) on delete cascade,
  body        text not null check (char_length(btrim(body)) between 1 and 4000),
  is_hidden   boolean not null default false,          -- admin moderation
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 1.7 Executive committee & faculty advisor. A NULL full_name means the
--     role exists but nobody has been added yet (UI shows "To be announced").
create table if not exists public.panel_members (
  id             uuid primary key default gen_random_uuid(),
  section        text not null check (section in ('faculty_advisor','executive')),
  role_title     text not null,
  full_name      text,
  designation    text,                                  -- e.g. "Lecturer, Dept. of NSE"
  batch          text,
  term           text,                                  -- e.g. "Oct 2022 – May 2023"
  year           integer check (year between 2000 and 2100), -- committee year; decides the year tab on the People page
  photo_url      text,
  email          text,
  linkedin_url   text,
  facebook_url   text,
  bio            text,
  is_current     boolean not null default true,
  display_order  integer not null default 100,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Upgrade for databases created before the year column existed (no-op otherwise)
alter table public.panel_members add column if not exists year integer check (year between 2000 and 2100);

-- "Past leadership" no longer exists: earlier committees are ordinary executive rows under their year.
update public.panel_members set section = 'executive' where section = 'past_executive';
alter table public.panel_members drop constraint if exists panel_members_section_check;
alter table public.panel_members add constraint panel_members_section_check check (section in ('faculty_advisor','executive'));

-- 1.8 Alumni directory
create table if not exists public.alumni (
  id             uuid primary key default gen_random_uuid(),
  full_name      text not null,
  batch          text,
  club_role      text,                                  -- role held in MNEC
  job_title      text,                                  -- current job title
  affiliation    text,                                  -- current organisation
  bio            text,
  photo_url      text,
  linkedin_url   text,
  is_published   boolean not null default true,
  display_order  integer not null default 100,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- 1.9 Activities & events. Dates are optional because several documented
--     early activities have no known date (use period_label instead).
create table if not exists public.activities (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  slug             text not null unique,
  summary          text,
  description      text,
  highlights       text,                                -- e.g. winning entries
  category         text not null default 'other'
                     check (category in ('workshop','seminar','competition','webinar',
                                         'publication','industrial_visit','recruitment','other')),
  event_date       date,
  end_date         date,
  year             integer check (year is null or year between 2000 and 2100),
  period_label     text,                                -- e.g. "2022–23", "Founding years"
  location         text,
  cover_image_url  text,
  registration_url text,
  is_featured      boolean not null default false,
  is_published     boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- 1.10 Resource catalogue — PUBLIC metadata only. Real file paths / links
--      live in resource_files, which only members can read.
create table if not exists public.resources (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  slug           text not null unique,
  description    text,
  category       text not null default 'other'
                   check (category in ('course','lecture_note','simulation_guide','publication','video','other')),
  thumbnail_url  text,
  tags           text[] not null default '{}',
  is_published   boolean not null default true,
  display_order  integer not null default 100,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- 1.11 Members-only payload of a resource (Storage path or external link)
create table if not exists public.resource_files (
  id            uuid primary key default gen_random_uuid(),
  resource_id   uuid not null references public.resources (id) on delete cascade,
  label         text not null default 'Open',
  kind          text not null default 'file' check (kind in ('file','link','video')),
  file_path     text,                                   -- path inside private bucket 'resource-files'
  external_url  text,
  display_order integer not null default 100,
  created_at    timestamptz not null default now(),
  constraint resource_file_has_one_target
    check ((file_path is not null) <> (external_url is not null))
);

-- 1.12 Gallery photos
create table if not exists public.gallery (
  id             uuid primary key default gen_random_uuid(),
  title          text,
  caption        text,
  image_url      text not null,
  storage_path   text,
  album          text not null default 'General',       -- event / album name used for filtering
  year           integer check (year is null or year between 2000 and 2100),
  activity_id    uuid references public.activities (id) on delete set null,
  is_featured    boolean not null default false,
  is_published   boolean not null default true,
  display_order  integer not null default 100,
  created_at     timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 2. INDEXES
-- ---------------------------------------------------------------------
create index if not exists idx_articles_status_published on public.articles (status, published_at desc);
create index if not exists idx_articles_author           on public.articles (author_id);
create index if not exists idx_articles_tags             on public.articles using gin (tags);
create index if not exists idx_reactions_article         on public.article_reactions (article_id);
create index if not exists idx_reactions_user            on public.article_reactions (user_id);
create index if not exists idx_comments_article          on public.article_comments (article_id, created_at);
create index if not exists idx_comments_parent           on public.article_comments (parent_id);
create index if not exists idx_news_published            on public.news (published_at desc);
create index if not exists idx_activities_year           on public.activities (year desc nulls last, event_date desc nulls last);
create index if not exists idx_gallery_album_year        on public.gallery (album, year);
create index if not exists idx_resource_files_resource   on public.resource_files (resource_id);
create index if not exists idx_panel_order               on public.panel_members (section, display_order);
drop index if exists public.idx_panel_role_term_seed;
create unique index if not exists idx_panel_role_term_seed
  on public.panel_members (section, role_title, coalesce(term, ''), coalesce(year, 0));


-- ---------------------------------------------------------------------
-- 3. HELPER FUNCTIONS
-- ---------------------------------------------------------------------

-- SECURITY DEFINER so they can read profiles without triggering RLS recursion.
-- Only APPROVED accounts count: a pending / rejected / suspended person has no privileges.
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(
    (select p.role = 'admin' and p.status = 'approved' from public.profiles p where p.id = (select auth.uid())),
    false);
$$;

create or replace function public.is_member()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(
    (select p.status = 'approved' from public.profiles p where p.id = (select auth.uid())),
    false);
$$;

create or replace function public.is_super_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(
    (select p.is_super_admin and p.role = 'admin' and p.status = 'approved'
       from public.profiles p where p.id = (select auth.uid())),
    false);
$$;

create or replace function public.slugify(txt text)
returns text
language sql immutable
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(txt, '')), '[^a-z0-9]+', '-', 'g'));
$$;

grant execute on function public.is_admin(), public.is_member(), public.is_super_admin(),
  public.slugify(text) to anon, authenticated;


-- ---------------------------------------------------------------------
-- 4. TRIGGER FUNCTIONS
-- ---------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end $$;

create or replace function public.set_slug()
returns trigger
language plpgsql set search_path = public
as $$
begin
  if new.slug is null or btrim(new.slug) = '' then
    new.slug := coalesce(nullif(public.slugify(new.title), ''), 'item')
                || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
  end if;
  return new;
end $$;

-- 4.1 New account → profile ---------------------------------------------
-- Runs in the same transaction as the auth.users insert. Everyone who registers
-- starts as 'pending' (an admin must approve them) unless their email was
-- invited as an admin by the super admin.
-- Accounts created without the registration form (e.g. from the Supabase
-- dashboard, like the first super admin) get a placeholder profile.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  m        jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_email  text  := lower(btrim(coalesce(new.email, '')));
  v_name   text  := btrim(coalesce(m ->> 'full_name', ''));
  v_type   text  := case when lower(btrim(coalesce(m ->> 'member_type', ''))) = 'teacher' then 'teacher' else 'student' end;
  v_sid    text  := btrim(coalesce(m ->> 'student_id', ''));
  v_dept   text  := btrim(coalesce(m ->> 'department', ''));
  v_batch  text  := btrim(coalesce(m ->> 'batch', ''));
  v_desig  text  := btrim(coalesce(m ->> 'designation', ''));
  v_photo  text  := btrim(coalesce(m ->> 'photo_path', ''));
  v_role   public.user_role := 'member';
  v_status public.membership_status := 'pending';
begin
  if exists (select 1 from public.admin_invites where email = v_email) then
    v_role := 'admin';
    v_status := 'approved';
    delete from public.admin_invites where email = v_email;
  end if;

  if v_name = '' and v_sid = '' and v_dept = '' and v_batch = '' and v_desig = '' and v_photo = '' then
    -- no registration form: placeholder profile, completed later by an admin
    v_type  := 'student';
    v_name  := case when char_length(split_part(v_email, '@', 1)) >= 2 then split_part(v_email, '@', 1) else 'New user' end;
    v_sid   := 'NO-ID-' || substr(new.id::text, 1, 8);
    v_dept  := 'Not provided';
    v_batch := 'Not provided';
  else
    if v_name = '' or v_dept = '' or v_photo = ''
       or (v_type = 'student' and (v_sid = '' or v_batch = ''))
       or (v_type = 'teacher' and v_desig = '') then
      raise exception 'MISSING_FIELDS: name, department, photo and either student ID and batch (students) or designation (teachers) are required.'
        using errcode = 'P0001';
    end if;
  end if;

  -- students have a student ID and batch, teachers have a designation: never both
  if v_type = 'teacher' then v_sid := ''; v_batch := ''; else v_desig := ''; end if;

  -- the photo must be one the registration page uploaded to member-photos/requests/
  if v_photo <> '' and v_photo !~ '^requests/[0-9a-f-]{36}\.(jpg|png|webp)$' then
    raise exception 'INVALID_PHOTO: unexpected photo path.' using errcode = 'P0001';
  end if;

  insert into public.profiles (id, full_name, email, member_type, student_id, department, batch, designation, photo_path, role, status, email_confirmed_at)
  values (new.id, v_name, new.email, v_type, nullif(v_sid, ''), v_dept, nullif(v_batch, ''), nullif(v_desig, ''),
          nullif(v_photo, ''), v_role, v_status, new.email_confirmed_at);

  return new;
end $$;

-- 4.1b Only approved accounts may log in: keep Supabase Auth's ban in step with status.
create or replace function public.sync_auth_ban()
returns trigger
language plpgsql security definer set search_path = public, auth
as $$
begin
  update auth.users
     -- Only rejected and suspended accounts are banned. Pending applicants must NOT be banned: Supabase Auth
     -- refuses to confirm the email of a banned user, so the confirmation link would never work. (They cannot
     -- log in before confirming anyway, and the app signs out anyone who is not approved.)
     set banned_until = case when new.status in ('approved', 'pending') then null else now() + interval '100 years' end
   where id = new.id;
  return null;
end $$;

-- 4.1c Who may change what on a profile (applies to every request that comes
--      through the API; the SQL editor / service role are unrestricted).
--        member  : about + photo only
--        admin   : everything except admin access and their own status
--        super   : may change admin access; their own account can never be altered by others
create or replace function public.profiles_guard()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_uid   uuid := (select auth.uid());
  v_admin boolean;
  v_super boolean;
begin
  if v_uid is null then return new; end if;

  v_admin := public.is_admin();
  v_super := public.is_super_admin();

  if new.id <> old.id or new.email is distinct from old.email or new.created_at is distinct from old.created_at
     or new.email_confirmed_at is distinct from old.email_confirmed_at then
    raise exception 'That field cannot be changed.' using errcode = '42501';
  end if;
  if new.is_super_admin is distinct from old.is_super_admin then
    raise exception 'The super admin flag can only be changed directly in the database.' using errcode = '42501';
  end if;
  if old.is_super_admin and v_uid <> old.id then
    raise exception 'The super admin account cannot be modified.' using errcode = '42501';
  end if;
  if old.is_super_admin and (new.role is distinct from old.role or new.status is distinct from old.status) then
    raise exception 'The super admin''s access cannot be removed.' using errcode = '42501';
  end if;

  if new.role is distinct from old.role then
    if not v_super then raise exception 'Only the super admin can change admin access.' using errcode = '42501'; end if;
    if old.id = v_uid then raise exception 'You cannot change your own access.' using errcode = '42501'; end if;
  end if;

  if new.status is distinct from old.status then
    if not v_admin then raise exception 'Only admins can change membership status.' using errcode = '42501'; end if;
    if old.id = v_uid then raise exception 'You cannot change your own status.' using errcode = '42501'; end if;
    if new.status = 'approved' and not exists (select 1 from auth.users u where u.id = new.id and u.email_confirmed_at is not null) then
      raise exception 'EMAIL_NOT_VERIFIED: this applicant has not confirmed their email address yet.' using errcode = 'P0001';
    end if;
    new.reviewed_by := v_uid;
    new.reviewed_at := now();
  end if;

  if not v_admin then
    if new.full_name is distinct from old.full_name
       or new.student_id is distinct from old.student_id
       or new.department is distinct from old.department
       or new.batch is distinct from old.batch
       or new.member_type is distinct from old.member_type
       or new.designation is distinct from old.designation
       or new.review_note is distinct from old.review_note
       or new.reviewed_by is distinct from old.reviewed_by
       or new.reviewed_at is distinct from old.reviewed_at then
      raise exception 'Changes to your name, student ID, department, batch or designation need admin approval.' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;

-- 4.2 Articles: lock author, force moderation state, stamp reviews ------
create or replace function public.articles_before_write()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  -- "privileged" = admin, or a direct SQL / service-role call (no JWT user)
  v_priv boolean := ((select auth.uid()) is null) or public.is_admin();
  v_name text;
begin
  if tg_op = 'INSERT' then
    if not v_priv then
      new.author_id      := (select auth.uid());
      new.status         := 'pending';
      new.admin_feedback := null;
      new.reviewed_by    := null;
      new.reviewed_at    := null;
      new.published_at   := null;
    end if;
    select full_name into v_name from public.profiles where id = new.author_id;
    new.author_name := coalesce(v_name, 'MNEC Member');
    if new.status = 'approved' and new.published_at is null then
      new.published_at := now();
    end if;
  else
    new.author_id   := old.author_id;
    new.author_name := old.author_name;
    new.slug        := old.slug;
    if not v_priv then
      -- an author editing a pending/rejected article always (re)submits it
      new.status         := 'pending';
      new.admin_feedback := old.admin_feedback;
      new.reviewed_by    := old.reviewed_by;
      new.reviewed_at    := old.reviewed_at;
      new.published_at   := old.published_at;
    elsif new.status is distinct from old.status then
      if new.status in ('approved', 'rejected') then
        new.reviewed_by := (select auth.uid());
        new.reviewed_at := now();
      end if;
      if new.status = 'approved' and new.published_at is null then
        new.published_at := now();
      end if;
    end if;
  end if;
  return new;
end $$;

-- 4.3 Comments: lock author, validate reply target ----------------------
create or replace function public.comments_before_write()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_priv   boolean := ((select auth.uid()) is null) or public.is_admin();
  v_name   text;
  v_parent public.article_comments%rowtype;
begin
  if tg_op = 'INSERT' then
    if not v_priv then
      new.user_id   := (select auth.uid());
      new.is_hidden := false;
    end if;
    select full_name into v_name from public.profiles where id = new.user_id;
    new.author_name := coalesce(v_name, 'MNEC Member');

    if new.parent_id is not null then
      select * into v_parent from public.article_comments where id = new.parent_id;
      if not found or v_parent.article_id <> new.article_id or v_parent.parent_id is not null then
        raise exception 'Replies must target a top-level comment on the same article.'
          using errcode = 'P0001';
      end if;
      new.kind := v_parent.kind;                 -- a reply inherits the thread type
    end if;
  else
    new.article_id  := old.article_id;
    new.user_id     := old.user_id;
    new.author_name := old.author_name;
    new.parent_id   := old.parent_id;
    new.kind        := old.kind;
    if not v_priv then
      new.is_hidden := old.is_hidden;
    end if;
  end if;
  return new;
end $$;

-- Trigger functions must not be callable through the API.
revoke all on function public.handle_new_user()        from public, anon, authenticated;
revoke all on function public.sync_auth_ban()          from public, anon, authenticated;
revoke all on function public.sync_email_confirmed()    from public, anon, authenticated;
revoke all on function public.admin_email_confirmed(uuid) from public, anon;
grant execute on function public.admin_email_confirmed(uuid) to authenticated;
revoke all on function public.profiles_guard()         from public, anon, authenticated;
revoke all on function public.articles_before_write()  from public, anon, authenticated;
revoke all on function public.comments_before_write()  from public, anon, authenticated;
revoke all on function public.set_updated_at()         from public, anon, authenticated;
revoke all on function public.set_slug()               from public, anon, authenticated;


-- ---------------------------------------------------------------------
-- 5. TRIGGERS
-- ---------------------------------------------------------------------
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profiles.email_confirmed_at in step with auth.users (set when the applicant clicks the link in the email).
create or replace function public.sync_email_confirmed()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  update public.profiles set email_confirmed_at = new.email_confirmed_at where id = new.id;
  return new;
end $$;

-- The admin screen asks this directly, so it never depends on the copied column being up to date.
create or replace function public.admin_email_confirmed(p_user_id uuid)
returns timestamptz
language plpgsql stable security definer set search_path = public
as $$
declare
  v timestamptz;
begin
  if not public.is_admin() then raise exception 'Admins only.' using errcode = '42501'; end if;
  select u.email_confirmed_at into v from auth.users u where u.id = p_user_id;
  return v;
end $$;

drop trigger if exists on_auth_email_confirmed on auth.users;
create trigger on_auth_email_confirmed
  after update of email_confirmed_at on auth.users
  for each row when (old.email_confirmed_at is distinct from new.email_confirmed_at)
  execute function public.sync_email_confirmed();

drop trigger if exists trg_profiles_guard on public.profiles;
create trigger trg_profiles_guard
  before update on public.profiles
  for each row execute function public.profiles_guard();

drop trigger if exists trg_profiles_sync_ban on public.profiles;
create trigger trg_profiles_sync_ban
  after insert or update of status on public.profiles
  for each row execute function public.sync_auth_ban();

drop trigger if exists trg_articles_before_write on public.articles;
create trigger trg_articles_before_write
  before insert or update on public.articles
  for each row execute function public.articles_before_write();

drop trigger if exists trg_comments_before_write on public.article_comments;
create trigger trg_comments_before_write
  before insert or update on public.article_comments
  for each row execute function public.comments_before_write();

do $$
declare t text;
begin
  foreach t in array array['profiles','news','articles','article_comments',
                           'panel_members','alumni','activities','resources']
  loop
    execute format('drop trigger if exists trg_%1$s_updated_at on public.%1$I', t);
    execute format('create trigger trg_%1$s_updated_at before update on public.%1$I
                    for each row execute function public.set_updated_at()', t);
  end loop;

  foreach t in array array['news','articles','activities','resources']
  loop
    execute format('drop trigger if exists trg_%1$s_set_slug on public.%1$I', t);
    execute format('create trigger trg_%1$s_set_slug before insert on public.%1$I
                    for each row execute function public.set_slug()', t);
  end loop;
end $$;


-- ---------------------------------------------------------------------
-- 6. RPCs (all check the caller's role themselves)
-- ---------------------------------------------------------------------

-- 6.1 A member asks to change name / student ID / department / batch.
--     p_changes = {"full_name": "…", "batch": "…"}  (only fields they want to change)
--     A newer request replaces an older pending one.
create or replace function public.request_profile_change(p_changes jsonb)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_uid  uuid := (select auth.uid());
  p      public.profiles%rowtype;
  r      record;
  v_new  jsonb := '{}'::jsonb;
  v_prev jsonb := '{}'::jsonb;
  v_val  text;
  v_id   uuid;
begin
  if not public.is_member() then
    raise exception 'Only approved members can do this.' using errcode = '42501';
  end if;
  select * into p from public.profiles where id = v_uid;
  if p.role = 'admin' then
    raise exception 'Admins edit their own details directly.' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p_changes) is distinct from 'object' then
    raise exception 'You have not changed anything.' using errcode = 'P0001';
  end if;

  for r in select key, value from jsonb_each_text(p_changes) loop
    if r.key not in ('full_name', 'student_id', 'department', 'batch', 'designation')
       or (p.member_type = 'teacher' and r.key in ('student_id', 'batch'))
       or (p.member_type = 'student' and r.key = 'designation') then
      raise exception 'You cannot request a change to %.', r.key using errcode = 'P0001';
    end if;
    v_val := btrim(r.value);
    if v_val = '' or char_length(v_val) > (case when r.key in ('full_name', 'department', 'designation') then 120 else 40 end)
       or (r.key = 'full_name' and char_length(v_val) < 2) then
      raise exception 'Check the new value for %.', r.key using errcode = 'P0001';
    end if;
    if v_val is distinct from (to_jsonb(p) ->> r.key) then
      v_new  := v_new  || jsonb_build_object(r.key, v_val);
      v_prev := v_prev || jsonb_build_object(r.key, to_jsonb(p) ->> r.key);
    end if;
  end loop;

  if v_new = '{}'::jsonb then
    raise exception 'You have not changed anything.' using errcode = 'P0001';
  end if;
  if v_new ? 'student_id' and exists (
       select 1 from public.profiles x where lower(x.student_id) = lower(v_new ->> 'student_id') and x.id <> v_uid) then
    raise exception 'That student ID is already registered.' using errcode = 'P0001';
  end if;

  delete from public.profile_change_requests where user_id = v_uid and status = 'pending';
  insert into public.profile_change_requests (user_id, changes, previous)
  values (v_uid, v_new, v_prev)
  returning id into v_id;
  return v_id;
end $$;

-- 6.2 A member withdraws their pending request.
create or replace function public.cancel_profile_change()
returns void
language sql security definer set search_path = public
as $$
  delete from public.profile_change_requests
   where user_id = (select auth.uid()) and status = 'pending';
$$;

-- 6.3 An admin approves (applies the change) or rejects a request.
create or replace function public.review_profile_change(p_request_id uuid, p_approve boolean, p_note text default null)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  r public.profile_change_requests%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  select * into r from public.profile_change_requests where id = p_request_id for update;
  if not found or r.status <> 'pending' then
    raise exception 'This request has already been handled.' using errcode = 'P0001';
  end if;

  if p_approve then
    if r.changes ? 'student_id' and exists (
         select 1 from public.profiles x where lower(x.student_id) = lower(r.changes ->> 'student_id') and x.id <> r.user_id) then
      raise exception 'That student ID is now used by another member.' using errcode = 'P0001';
    end if;
    update public.profiles
       set full_name  = coalesce(r.changes ->> 'full_name',  full_name),
           student_id = coalesce(r.changes ->> 'student_id', student_id),
           department = coalesce(r.changes ->> 'department', department),
           batch      = coalesce(r.changes ->> 'batch',      batch),
           designation = coalesce(r.changes ->> 'designation', designation)
     where id = r.user_id;
  end if;

  update public.profile_change_requests
     set status      = (case when p_approve then 'approved' else 'rejected' end)::public.change_status,
         review_note = nullif(btrim(coalesce(p_note, '')), ''),
         reviewed_by = (select auth.uid()),
         reviewed_at = now()
   where id = p_request_id;
end $$;

-- 6.4 Super admin: make someone an admin. If they already have an account they are
--     promoted now; otherwise their email is invited and they become an approved
--     admin the moment they register with it.
create or replace function public.add_admin(p_email text)
returns text
language plpgsql security definer set search_path = public
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  if not public.is_super_admin() then
    raise exception 'Only the super admin can add admins.' using errcode = '42501';
  end if;
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Enter a valid email address.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.profiles where lower(email) = v_email and role = 'admin') then
    return 'already';
  end if;

  update public.profiles set role = 'admin', status = 'approved' where lower(email) = v_email;
  if found then return 'promoted'; end if;

  insert into public.admin_invites (email, invited_by) values (v_email, (select auth.uid()))
  on conflict do nothing;
  return 'invited';
end $$;

-- 6.5 Super admin: take admin access away (the person stays an ordinary member).
create or replace function public.remove_admin(p_user_id uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  t public.profiles%rowtype;
begin
  if not public.is_super_admin() then
    raise exception 'Only the super admin can remove admins.' using errcode = '42501';
  end if;
  select * into t from public.profiles where id = p_user_id;
  if not found then raise exception 'Unknown user.' using errcode = 'P0001'; end if;
  if t.is_super_admin then raise exception 'The super admin cannot be removed.' using errcode = '42501'; end if;
  if t.id = (select auth.uid()) then raise exception 'You cannot remove your own access.' using errcode = 'P0001'; end if;
  update public.profiles set role = 'member' where id = p_user_id;
end $$;

create or replace function public.cancel_admin_invite(p_email text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Only the super admin can do this.' using errcode = '42501';
  end if;
  delete from public.admin_invites where email = lower(btrim(coalesce(p_email, '')));
end $$;

-- 6.6 Admin: permanently delete a (non-admin) account, its storage objects, and everything it wrote.
create or replace function public.admin_delete_member(p_user_id uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  t public.profiles%rowtype;
begin
  if not public.is_admin() then raise exception 'Admins only.' using errcode = '42501'; end if;
  select * into t from public.profiles where id = p_user_id;
  if not found then raise exception 'Unknown user.' using errcode = 'P0001'; end if;
  if t.id = (select auth.uid()) then raise exception 'You cannot delete your own account.' using errcode = 'P0001'; end if;
  if t.is_super_admin then raise exception 'The super admin cannot be deleted.' using errcode = '42501'; end if;
  if t.role = 'admin' then raise exception 'Remove their admin access first.' using errcode = 'P0001'; end if;

  -- NOTE: do not delete from storage.objects here. Supabase blocks direct deletes on storage tables
  -- ("Direct deletion from storage tables is not allowed"). The admin screen removes the member's
  -- photo and article covers through the Storage API right after this call succeeds.
  delete from auth.users where id = p_user_id;      -- cascades to the profile and their content
end $$;

-- 6.5 An author submits an edit of their PUBLISHED article for review (the live version stays untouched).
create or replace function public.submit_article_revision(
  p_article_id uuid, p_title text, p_excerpt text, p_body text, p_tags text[], p_cover text)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  a     public.articles%rowtype;
  v_id  uuid;
begin
  if v_uid is null or not public.is_member() then
    raise exception 'Only approved members can do this.' using errcode = '42501';
  end if;
  select * into a from public.articles where id = p_article_id;
  if not found or a.author_id <> v_uid then
    raise exception 'You can only edit your own articles.' using errcode = '42501';
  end if;
  if a.status <> 'approved' then
    raise exception 'This article is not published; edit it directly.' using errcode = 'P0001';
  end if;
  if btrim(p_title) = a.title
     and coalesce(nullif(btrim(p_excerpt), ''), '') = coalesce(a.excerpt, '')
     and p_body = a.body_md
     and coalesce(p_tags, '{}') = a.tags
     and p_cover is not distinct from a.cover_image_url then
    raise exception 'You have not changed anything.' using errcode = 'P0001';
  end if;

  delete from public.article_revisions where article_id = p_article_id and status = 'pending';
  insert into public.article_revisions (article_id, author_id, title, excerpt, body_md, tags, cover_image_url)
  values (p_article_id, v_uid, btrim(p_title), nullif(btrim(coalesce(p_excerpt, '')), ''), p_body, coalesce(p_tags, '{}'), p_cover)
  returning id into v_id;
  return v_id;
end $$;

-- 6.6 An admin approves (copies the edit onto the live article) or rejects an edit request.
--     Returns the cover images involved so the app can delete the one that is no longer used.
create or replace function public.review_article_revision(p_revision_id uuid, p_approve boolean, p_note text default null)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  r public.article_revisions%rowtype;
  a public.articles%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  select * into r from public.article_revisions where id = p_revision_id for update;
  if not found or r.status <> 'pending' then
    raise exception 'This edit request has already been handled.' using errcode = 'P0001';
  end if;
  select * into a from public.articles where id = r.article_id for update;

  if p_approve then
    update public.articles
       set title = r.title, excerpt = r.excerpt, body_md = r.body_md, tags = r.tags, cover_image_url = r.cover_image_url
     where id = r.article_id;
  end if;

  update public.article_revisions
     set status      = (case when p_approve then 'approved' else 'rejected' end)::public.change_status,
         review_note = nullif(btrim(coalesce(p_note, '')), ''),
         reviewed_by = (select auth.uid()),
         reviewed_at = now()
   where id = p_revision_id;

  return jsonb_build_object('approved', p_approve, 'old_cover', a.cover_image_url, 'new_cover', r.cover_image_url);
end $$;

revoke all on function public.request_profile_change(jsonb)                from public, anon;
revoke all on function public.submit_article_revision(uuid, text, text, text, text[], text) from public, anon;
revoke all on function public.review_article_revision(uuid, boolean, text) from public, anon;
grant execute on function public.submit_article_revision(uuid, text, text, text, text[], text) to authenticated;
grant execute on function public.review_article_revision(uuid, boolean, text) to authenticated;
revoke all on function public.cancel_profile_change()                      from public, anon;
revoke all on function public.review_profile_change(uuid, boolean, text)   from public, anon;
revoke all on function public.add_admin(text)                              from public, anon;
revoke all on function public.remove_admin(uuid)                           from public, anon;
revoke all on function public.cancel_admin_invite(text)                    from public, anon;
revoke all on function public.admin_delete_member(uuid)                    from public, anon;
grant execute on function public.request_profile_change(jsonb)             to authenticated;
grant execute on function public.cancel_profile_change()                   to authenticated;
grant execute on function public.review_profile_change(uuid, boolean, text) to authenticated;
grant execute on function public.add_admin(text)                           to authenticated;
grant execute on function public.remove_admin(uuid)                        to authenticated;
grant execute on function public.cancel_admin_invite(text)                 to authenticated;
grant execute on function public.admin_delete_member(uuid)                 to authenticated;


-- ---------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------

-- Remove old policies so this script can be re-run.
do $$
declare r record;
begin
  for r in select schemaname, tablename, policyname from pg_policies where schemaname = 'public' loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

alter table public.profiles          enable row level security;
alter table public.profile_change_requests enable row level security;
alter table public.admin_invites     enable row level security;
alter table public.news              enable row level security;
alter table public.articles          enable row level security;
alter table public.article_revisions enable row level security;
alter table public.article_reactions enable row level security;
alter table public.article_comments  enable row level security;
alter table public.panel_members     enable row level security;
alter table public.alumni            enable row level security;
alter table public.activities        enable row level security;
alter table public.resources         enable row level security;
alter table public.resource_files    enable row level security;
alter table public.gallery           enable row level security;

-- Belt and braces: anonymous users never touch these tables at all.
revoke all on public.profiles, public.profile_change_requests, public.admin_invites, public.resource_files, public.article_revisions from anon;

-- 7.1 profiles — a person sees their own row; admins see everyone.
--     No INSERT or DELETE policy: rows are created by the signup trigger and
--     deleted through admin_delete_member(). The profiles_guard trigger limits
--     WHAT each kind of user may change (members: about + photo only).
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_admin_select on public.profiles
  for select to authenticated
  using ((select public.is_admin()));
create policy profiles_self_update on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) and status = 'approved')
  with check (id = (select auth.uid()));
-- admins may update anyone except a super admin who is not themselves
create policy profiles_admin_update on public.profiles
  for update to authenticated
  using ((select public.is_admin()) and (id = (select auth.uid()) or not is_super_admin))
  with check ((select public.is_admin()));

-- 7.2 profile_change_requests — own requests or admin. Created and decided
--     only through the RPCs in section 6; a member may also withdraw a pending one.
create policy change_requests_select on public.profile_change_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy change_requests_withdraw on public.profile_change_requests
  for delete to authenticated
  using (user_id = (select auth.uid()) and status = 'pending');

-- 7.2b admin_invites — visible to admins; written only by add_admin() / cancel_admin_invite()
create policy admin_invites_select on public.admin_invites
  for select to authenticated
  using ((select public.is_admin()));

-- 7.3 news ---------------------------------------------------------------
create policy news_public_read on public.news
  for select to anon, authenticated
  using (is_published and published_at <= now());
create policy news_admin_all on public.news
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 7.4 articles -----------------------------------------------------------
create policy articles_public_read_approved on public.articles
  for select to anon, authenticated
  using (status = 'approved');
create policy articles_author_read_own on public.articles
  for select to authenticated
  using (author_id = (select auth.uid()));
create policy articles_member_insert on public.articles
  for insert to authenticated
  with check (author_id = (select auth.uid())
              and status = 'pending'
              and (select public.is_member()));
-- Authors may edit only while pending/rejected; an edit always re-submits.
create policy articles_author_update_unapproved on public.articles
  for update to authenticated
  using (author_id = (select auth.uid()) and status in ('pending', 'rejected')
         and (select public.is_member()))
  with check (author_id = (select auth.uid()) and status = 'pending');
create policy articles_author_delete_unapproved on public.articles
  for delete to authenticated
  using (author_id = (select auth.uid()) and status in ('pending', 'rejected'));
create policy articles_admin_all on public.articles
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 7.4b article_revisions — authors see their own, admins see all; decisions happen in review_article_revision().
create policy article_revisions_select on public.article_revisions
  for select to authenticated
  using (author_id = (select auth.uid()) or (select public.is_admin()));
create policy article_revisions_withdraw on public.article_revisions
  for delete to authenticated
  using (author_id = (select auth.uid()) and status = 'pending');

-- 7.5 article_reactions --------------------------------------------------
-- Counts are public (rows of approved articles). Only user_id + reaction are
-- exposed — no names, e-mails or student IDs.
create policy reactions_public_read on public.article_reactions
  for select to anon, authenticated
  using (exists (select 1 from public.articles a
                  where a.id = article_id and a.status = 'approved'));
create policy reactions_member_insert on public.article_reactions
  for insert to authenticated
  with check (user_id = (select auth.uid())
              and (select public.is_member())
              and exists (select 1 from public.articles a
                           where a.id = article_id and a.status = 'approved'));
create policy reactions_own_delete on public.article_reactions
  for delete to authenticated
  using (user_id = (select auth.uid()));
create policy reactions_admin_all on public.article_reactions
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 7.6 article_comments (comments + technical queries + replies) ----------
create policy comments_public_read on public.article_comments
  for select to anon, authenticated
  using (not is_hidden
         and exists (select 1 from public.articles a
                      where a.id = article_id and a.status = 'approved'));
create policy comments_author_read_own on public.article_comments
  for select to authenticated
  using (user_id = (select auth.uid()));
create policy comments_member_insert on public.article_comments
  for insert to authenticated
  with check (user_id = (select auth.uid())
              and (select public.is_member())
              and exists (select 1 from public.articles a
                           where a.id = article_id and a.status = 'approved'));
create policy comments_own_update on public.article_comments
  for update to authenticated
  using (user_id = (select auth.uid()) and (select public.is_member()))
  with check (user_id = (select auth.uid()));
create policy comments_own_delete on public.article_comments
  for delete to authenticated
  using (user_id = (select auth.uid()));
create policy comments_admin_all on public.article_comments
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 7.7 panel_members, alumni, activities, gallery, resources — public read ---
create policy panel_public_read on public.panel_members
  for select to anon, authenticated using (true);
create policy panel_admin_all on public.panel_members
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy alumni_public_read on public.alumni
  for select to anon, authenticated using (is_published);
create policy alumni_admin_all on public.alumni
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy activities_public_read on public.activities
  for select to anon, authenticated using (is_published);
create policy activities_admin_all on public.activities
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy gallery_public_read on public.gallery
  for select to anon, authenticated using (is_published);
create policy gallery_admin_all on public.gallery
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Catalogue (title, description, category, thumbnail) is public…
create policy resources_public_read on public.resources
  for select to anon, authenticated using (is_published);
create policy resources_admin_all on public.resources
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- …but the actual file paths / links are members only.
create policy resource_files_member_read on public.resource_files
  for select to authenticated
  using ((select public.is_member())
         and exists (select 1 from public.resources r
                      where r.id = resource_id and r.is_published));
create policy resource_files_admin_all on public.resource_files
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));


-- ---------------------------------------------------------------------
-- 8. STORAGE BUCKETS + POLICIES
-- ---------------------------------------------------------------------
--  site-media      PUBLIC   admin uploads: news, activities, panel, alumni,
--                           gallery, resource thumbnails (folders by type)
--  article-covers  PUBLIC   members upload into their own folder <user_id>/…
--  resource-files  PRIVATE  admin uploads; members read via signed URLs
--  member-photos   PRIVATE  registration photos (anyone may upload ONE small image
--                           into requests/ when applying; only admins and the owner can view)
-- Public buckets serve files by URL but there is NO anon SELECT policy, so
-- nobody can list a bucket's contents.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('site-media', 'site-media', true, 5 * 1024 * 1024,
     array['image/jpeg','image/png','image/webp','image/avif']),
  ('article-covers', 'article-covers', true, 3 * 1024 * 1024,
     array['image/jpeg','image/png','image/webp','image/avif']),
  ('member-photos', 'member-photos', false, 1024 * 1024,
     array['image/jpeg','image/png','image/webp']),
  ('resource-files', 'resource-files', false, 50 * 1024 * 1024,
     array['application/pdf',
           'application/vnd.ms-powerpoint',
           'application/vnd.openxmlformats-officedocument.presentationml.presentation',
           'application/msword',
           'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
           'application/vnd.ms-excel',
           'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
           'application/zip',
           'video/mp4'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- clear previous MNEC storage policies
do $$
declare r record;
begin
  for r in select policyname from pg_policies
            where schemaname = 'storage' and tablename = 'objects' and policyname like 'mnec\_%' loop
    execute format('drop policy if exists %I on storage.objects', r.policyname);
  end loop;
end $$;

-- site-media: admin only
create policy mnec_site_media_admin_select on storage.objects for select to authenticated
  using (bucket_id = 'site-media' and (select public.is_admin()));
create policy mnec_site_media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and (select public.is_admin()));
create policy mnec_site_media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and (select public.is_admin()))
  with check (bucket_id = 'site-media' and (select public.is_admin()));
create policy mnec_site_media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and (select public.is_admin()));

-- resource-files: admin writes, members read (signed URLs need SELECT)
create policy mnec_resource_files_member_select on storage.objects for select to authenticated
  using (bucket_id = 'resource-files' and (select public.is_member()));
create policy mnec_resource_files_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'resource-files' and (select public.is_admin()));
create policy mnec_resource_files_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'resource-files' and (select public.is_admin()))
  with check (bucket_id = 'resource-files' and (select public.is_admin()));
create policy mnec_resource_files_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'resource-files' and (select public.is_admin()));

-- article-covers: members manage files inside their own <user_id>/ folder
create policy mnec_article_covers_select on storage.objects for select to authenticated
  using (bucket_id = 'article-covers'
         and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));
create policy mnec_article_covers_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'article-covers'
              and (select public.is_member())
              and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy mnec_article_covers_update on storage.objects for update to authenticated
  using (bucket_id = 'article-covers'
         and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'article-covers'
              and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy mnec_article_covers_delete on storage.objects for delete to authenticated
  using (bucket_id = 'article-covers'
         and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));

-- member-photos: applicants (not yet logged in) may add a file under requests/ but can
-- never list, read or overwrite anything. Admins see every photo; a member sees their own.
create policy mnec_member_photos_insert on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'member-photos' and name ~ '^requests/[0-9a-f-]{36}\.(jpg|png|webp)$');
create policy mnec_member_photos_select on storage.objects for select to authenticated
  using (bucket_id = 'member-photos'
         and ((select public.is_admin())
              or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.photo_path = name)));
-- removable by admins, or by the member whose profile currently points at the file
-- (used when they replace their photo: the old file is deleted just before the new path is saved)
create policy mnec_member_photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'member-photos'
         and ((select public.is_admin())
              or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.photo_path = name)));

-- =====================================================================
-- END OF SCHEMA
-- =====================================================================
