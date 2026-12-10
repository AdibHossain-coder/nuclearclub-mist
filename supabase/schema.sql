-- =====================================================================
-- MIST Nuclear Engineering Club (MNEC) — Supabase schema
-- Target: Supabase (PostgreSQL 15+), run once in Dashboard → SQL Editor.
-- Safe to re-run on a dedicated MNEC project (it drops and recreates
-- policies and triggers; it never drops tables or data).
--
-- Roles
--   public  = a visitor with no session (auth.uid() is null). A profile
--             can also be set to 'public' by an admin to suspend member
--             privileges without deleting the account.
--   member  = registered with a valid offline membership number
--   admin   = member with admin rights (see README → "Create the first admin")
-- =====================================================================


-- ---------------------------------------------------------------------
-- 0. ENUMS
-- ---------------------------------------------------------------------
do $$ begin create type public.user_role as enum ('public', 'member', 'admin');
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

-- 1.1 Offline membership numbers issued by the club
create table if not exists public.valid_memberships (
  membership_number text primary key,
  student_id        text,
  is_claimed        boolean not null default false,
  assigned_role     public.user_role not null default 'member',
  claimed_by        uuid references auth.users (id) on delete set null,
  claimed_at        timestamptz,
  note              text,
  created_at        timestamptz not null default now(),
  constraint membership_number_normalised
    check (membership_number <> '' and membership_number = upper(btrim(membership_number))),
  constraint valid_membership_student_id_normalised
    check (student_id is null or (btrim(student_id) <> '' and student_id = upper(btrim(student_id)))),
  constraint membership_assigned_role_valid
    check (assigned_role in ('member', 'admin')),
  constraint membership_claim_consistent
    check (is_claimed or claimed_by is null)
);

alter table public.valid_memberships
  add column if not exists student_id text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'valid_membership_student_id_normalised'
  ) then
    alter table public.valid_memberships
      add constraint valid_membership_student_id_normalised
      check (student_id is null or (btrim(student_id) <> '' and student_id = upper(btrim(student_id))));
  end if;
end $$;

create unique index if not exists idx_valid_memberships_student_id_unique
  on public.valid_memberships (student_id)
  where student_id is not null;

-- 1.2 One profile per signed-up user (created only by the signup trigger)
create table if not exists public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  full_name         text not null check (char_length(btrim(full_name)) between 2 and 120),
  email             text not null,
  student_id        text not null check (char_length(btrim(student_id)) between 1 and 40),
  batch             text not null check (char_length(btrim(batch)) between 1 and 40),
  membership_number text not null unique
                      references public.valid_memberships (membership_number) on update cascade,
  role              public.user_role not null default 'member',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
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
  category        text not null default 'explainer'
                    check (category in ('research_summary','explainer','reactor_physics','opinion',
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
  section        text not null check (section in ('faculty_advisor','executive','past_executive')),
  role_title     text not null,
  full_name      text,
  designation    text,                                  -- e.g. "Lecturer, Dept. of NSE"
  batch          text,
  term           text,                                  -- e.g. "Oct 2022 – May 2023"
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


-- ---------------------------------------------------------------------
-- 3. HELPER FUNCTIONS
-- ---------------------------------------------------------------------

-- SECURITY DEFINER so they can read profiles without triggering RLS recursion.
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(
    (select p.role = 'admin' from public.profiles p where p.id = (select auth.uid())),
    false);
$$;

create or replace function public.is_member()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(
    (select p.role in ('member', 'admin') from public.profiles p where p.id = (select auth.uid())),
    false);
$$;

create or replace function public.slugify(txt text)
returns text
language sql immutable
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(txt, '')), '[^a-z0-9]+', '-', 'g'));
$$;

grant execute on function public.is_admin(), public.is_member(), public.slugify(text)
  to anon, authenticated;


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

-- 4.1 Membership verification at signup ---------------------------------
-- Runs inside the same transaction as the auth.users insert. If the number
-- is unknown, already claimed, or assigned to a different student_id, the
-- exception rolls back the signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_number     text := upper(btrim(coalesce(new.raw_user_meta_data ->> 'membership_number', '')));
  v_full_name  text := btrim(coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  v_student_id text := btrim(coalesce(new.raw_user_meta_data ->> 'student_id', ''));
  v_batch      text := btrim(coalesce(new.raw_user_meta_data ->> 'batch', ''));
  v_row        public.valid_memberships%rowtype;
begin
  if v_number = '' or v_full_name = '' or v_student_id = '' or v_batch = '' then
    raise exception 'MISSING_FIELDS: full name, student ID, batch and membership number are required.'
      using errcode = 'P0001';
  end if;

  select * into v_row from public.valid_memberships
   where membership_number = v_number
   for update;                                   -- serialises concurrent claims

  if not found then
    raise exception 'INVALID_MEMBERSHIP_NUMBER: this membership number does not exist.'
      using errcode = 'P0001';
  end if;
  if v_row.is_claimed then
    raise exception 'MEMBERSHIP_ALREADY_CLAIMED: this membership number is already registered.'
      using errcode = 'P0001';
  end if;
  if v_row.student_id is not null and upper(v_student_id) <> v_row.student_id then
    raise exception 'STUDENT_ID_MISMATCH: this membership number is not assigned to your student ID.'
      using errcode = 'P0001';
  end if;

  insert into public.profiles (id, full_name, email, student_id, batch, membership_number, role)
  values (new.id, v_full_name, new.email, v_student_id, v_batch, v_number, v_row.assigned_role);

  update public.valid_memberships
     set is_claimed = true, claimed_by = new.id, claimed_at = now()
   where membership_number = v_number;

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
-- 6. ADMIN / PUBLIC RPCs
-- ---------------------------------------------------------------------

-- 6.1 Friendly pre-check on the Register page (the trigger remains the
--     real gate). Returns only true/false.
drop function if exists public.check_membership_number(text);

create or replace function public.check_membership_number(
  p_number text,
  p_student_id text default null
)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1
      from public.valid_memberships
     where membership_number = upper(btrim(p_number))
       and not is_claimed
       and (
         student_id is null
         or student_id = upper(btrim(coalesce(p_student_id, '')))
       )
  );
$$;

-- 6.2 Bulk-add membership_number + student_id pairs. Duplicates are skipped.
create or replace function public.admin_add_membership_pairs(
  p_entries jsonb,
  p_role    public.user_role default 'member')
returns table (inserted integer, skipped integer)
language plpgsql security definer set search_path = public
as $$
declare
  v_ins   integer := 0;
  v_total integer := 0;
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  if p_role not in ('member', 'admin') then
    raise exception 'Role must be member or admin.' using errcode = 'P0001';
  end if;

  with raw_items as (
    select
      upper(btrim(coalesce(elem ->> 'membership_number', ''))) as membership_number,
      nullif(upper(btrim(coalesce(elem ->> 'student_id', ''))), '') as student_id
    from jsonb_array_elements(coalesce(p_entries, '[]'::jsonb)) as elem
  ),
  clean_items as (
    select distinct on (membership_number)
      membership_number,
      student_id
    from raw_items
    where membership_number <> ''
  ),
  ins as (
    insert into public.valid_memberships (membership_number, student_id, assigned_role)
    select c.membership_number, c.student_id, p_role
    from clean_items c
    where c.student_id is null
       or not exists (
         select 1 from public.valid_memberships existing
          where existing.student_id = c.student_id
       )
    on conflict (membership_number) do nothing
    returning 1
  )
  select
    (select count(*)::integer from clean_items),
    (select count(*)::integer from ins)
  into v_total, v_ins;

  return query select v_ins, greatest(v_total - v_ins, 0);
end $$;

-- 6.3 Release a claimed number (e.g. someone signed up with a number that is
--     not theirs). WARNING: deletes the account that claimed it, which also
--     deletes that user's articles, comments and reactions.
create or replace function public.admin_release_membership(p_number text)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_number text := upper(btrim(p_number));
  v_uid    uuid;
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;

  select claimed_by into v_uid from public.valid_memberships
   where membership_number = v_number for update;
  if not found then
    raise exception 'Unknown membership number.' using errcode = 'P0001';
  end if;
  if v_uid is not null and v_uid = (select auth.uid()) then
    raise exception 'You cannot release your own membership number.' using errcode = 'P0001';
  end if;

  if v_uid is not null then
    delete from auth.users where id = v_uid;      -- cascades to profiles + content
  end if;

  update public.valid_memberships
     set is_claimed = false, claimed_by = null, claimed_at = null
   where membership_number = v_number;
end $$;

revoke all on function public.admin_add_membership_pairs(jsonb, public.user_role) from public, anon;
revoke all on function public.admin_release_membership(text)                  from public, anon;
grant execute on function public.admin_add_membership_pairs(jsonb, public.user_role) to authenticated;
grant execute on function public.admin_release_membership(text)                  to authenticated;
grant execute on function public.check_membership_number(text, text)             to anon, authenticated;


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

alter table public.valid_memberships enable row level security;
alter table public.profiles          enable row level security;
alter table public.news              enable row level security;
alter table public.articles          enable row level security;
alter table public.article_reactions enable row level security;
alter table public.article_comments  enable row level security;
alter table public.panel_members     enable row level security;
alter table public.alumni            enable row level security;
alter table public.activities        enable row level security;
alter table public.resources         enable row level security;
alter table public.resource_files    enable row level security;
alter table public.gallery           enable row level security;

-- Belt and braces: anonymous users never touch these tables at all.
revoke all on public.profiles, public.valid_memberships, public.resource_files from anon;

-- 7.1 valid_memberships — admin only -------------------------------------
create policy valid_memberships_admin_all on public.valid_memberships
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 7.2 profiles — own row or admin. No INSERT/DELETE policy: rows are created
--     by the signup trigger and removed by cascade from auth.users.
--     Only admins can UPDATE, so nobody can change their own role.
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_admin_all on public.profiles
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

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
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('site-media', 'site-media', true, 5 * 1024 * 1024,
     array['image/jpeg','image/png','image/webp','image/avif']),
  ('article-covers', 'article-covers', true, 3 * 1024 * 1024,
     array['image/jpeg','image/png','image/webp','image/avif']),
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

-- =====================================================================
-- END OF SCHEMA
-- =====================================================================
