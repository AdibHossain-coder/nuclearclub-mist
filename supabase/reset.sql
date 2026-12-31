-- =====================================================================
-- MNEC — RESET (start completely fresh)
--
-- !!  THIS DELETES EVERYTHING THE SITE STORES, INCLUDING ALL LOGIN ACCOUNTS  !!
--     news, articles, comments, members, admins, panel, alumni, activities,
--     resources, gallery rows, old membership numbers — all of it.
--
-- Run this ONLY when you want a clean slate, then run schema.sql, then seed.sql.
-- A brand-new Supabase project does not need it.
--
-- Uploaded files are NOT removed by SQL. Afterwards open Dashboard → Storage and
-- empty the buckets (site-media, article-covers, resource-files, member-photos).
-- =====================================================================

-- 1. stop the signup trigger
drop trigger if exists on_auth_user_created on auth.users;

-- 2. tables (policies and table triggers go with them)
drop table if exists
  public.article_revisions,
  public.article_comments,
  public.article_reactions,
  public.articles,
  public.resource_files,
  public.resources,
  public.gallery,
  public.activities,
  public.alumni,
  public.panel_members,
  public.news,
  public.profile_change_requests,
  public.admin_invites,
  public.valid_memberships,        -- from the old membership-number version
  public.profiles
cascade;

-- 3. functions created by schema.sql (current and earlier versions)
do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname = any (array[
         'is_admin','is_member','is_super_admin','photo_in_use','slugify','set_updated_at','set_slug',
         'handle_new_user','sync_auth_ban','sync_email_confirmed','profiles_guard','articles_before_write','comments_before_write',
         'request_profile_change','cancel_profile_change','review_profile_change','submit_article_revision','review_article_revision','admin_email_confirmed',
         'add_admin','remove_admin','cancel_admin_invite','admin_delete_member',
         'check_membership_number','admin_add_memberships','admin_release_membership'])
  loop
    execute 'drop function if exists ' || r.sig || ' cascade';
  end loop;
end $$;

-- 4. types
drop type if exists
  public.user_role, public.membership_status, public.change_status,
  public.article_status, public.reaction_type, public.comment_kind
cascade;

-- 5. storage policies created by schema.sql (the buckets themselves are kept)
do $$
declare r record;
begin
  for r in select policyname from pg_policies
            where schemaname = 'storage' and tablename = 'objects' and policyname like 'mnec\_%'
  loop
    execute format('drop policy if exists %I on storage.objects', r.policyname);
  end loop;
end $$;

-- 6. every login account (your old admin included). The first super admin is
--    created again afterwards — see README → "Create the super admin".
delete from auth.users;
