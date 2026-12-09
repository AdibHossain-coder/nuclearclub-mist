-- =====================================================================
-- MNEC seed data — only facts that appear in the club brief.
-- Run AFTER schema.sql. Safe to re-run (ON CONFLICT DO NOTHING).
-- Everything here can be edited later from /admin.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Panel: roles exist, names are filled in later from the admin panel.
-- full_name = NULL renders as "To be announced" on the Panel page.
-- ---------------------------------------------------------------------
insert into public.panel_members
  (section, role_title, full_name, designation, term, is_current, display_order)
values
  ('faculty_advisor', 'Faculty Advisor / Club Moderator', null,
     'Department of Nuclear Science and Engineering, MIST', null, true, 10),
  ('executive', 'President',         null, null, null, true, 10),
  ('executive', 'Vice President',    null, null, null, true, 20),
  ('executive', 'General Secretary', null, null, null, true, 30),
  ('executive', 'Treasurer',         null, null, null, true, 40),
  -- Past leadership documented in public records
  ('past_executive', 'President', 'Md Nazmul Hassan', null,
     'Oct 2022 – May 2023', false, 10)
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Activities documented in the brief.
-- Dates are not documented for most of these, so period_label is used.
-- ---------------------------------------------------------------------
insert into public.activities
  (title, slug, summary, description, highlights, category, year, period_label, is_featured, is_published)
values
  ('Case Study Competition on Nuclear & Radiological Accidents',
   'case-study-competition-nuclear-radiological-accidents-2022',
   'A case-solving competition where students analysed real nuclear and radiological accidents.',
   'MNEC organised a case study competition on nuclear and radiological accidents, asking participants to study what went wrong, what was learned, and how safety practice changed as a result.',
   'Winning entry: "The Demon Core: Lessons Learned from Consecutive Nuclear Accidents".',
   'competition', 2022, '2022', true, true),

  ('Nuclear Marathon',
   'nuclear-marathon',
   'A campus event combining radiation source finding, nuclear quizzes and a treasure hunt.',
   'The Nuclear Marathon was a hands-on, thematic campus event that mixed radiation source finding, nuclear quizzes and treasure hunt challenges, held during the 2022–23 executive term.',
   null,
   'competition', 2022, '2022–23', true, true),

  ('Nuclear Quiz Competitions',
   'nuclear-quiz-competitions',
   'Academic and technical quiz competitions on nuclear science and engineering.',
   'MNEC has organised academic and technical quiz competitions covering nuclear topics, including an early quiz competition from the club''s founding years.',
   null,
   'competition', null, 'Founding years', false, true),

  ('Nuclear Webinars',
   'nuclear-webinars',
   'Online webinars on nuclear topics and career and research perspectives.',
   'The club has run online webinars on nuclear topics and on career and research pathways in nuclear science and engineering, including two webinars from its founding years.',
   null,
   'webinar', null, 'Founding years', false, true),

  ('MNEC Club Magazine',
   'mnec-club-magazine',
   'Club magazine and online and offline educational content on nuclear energy applications.',
   'MNEC publishes a club magazine and other online and offline educational content that explains applications of nuclear energy, from power generation to medicine, industry, agriculture, radiation protection and safeguards.',
   null,
   'publication', null, 'Founding years', false, true),

  ('Membership & Recruitment Drives',
   'membership-recruitment-drives',
   'Student recruitment and engagement drives that grow active participation across batches.',
   'MNEC runs recruitment and engagement drives to expand active student participation across cohorts. Members receive an official MNEC membership number offline, which unlocks the member features of this site.',
   null,
   'recruitment', null, 'Ongoing', false, true)
on conflict (slug) do nothing;

-- =====================================================================
-- OPTIONAL: bootstrap the first admin  (read README → "Create the first admin")
--
-- 1) Pick your OWN secret value — do not use the example below as is.
-- 2) Run this single statement, then register on the site with it.
--    The number is single-use and becomes claimed after your signup.
--
-- insert into public.valid_memberships (membership_number, assigned_role, note)
-- values ('MNEC-ADMIN-REPLACE-WITH-A-LONG-RANDOM-CODE', 'admin', 'first admin');
--
-- OPTIONAL: test member numbers for local development. Delete before launch.
--
-- insert into public.valid_memberships (membership_number, note) values
--   ('MNEC-2026-001', 'TEST — delete before launch'),
--   ('MNEC-2026-002', 'TEST — delete before launch');
-- =====================================================================
