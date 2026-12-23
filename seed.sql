-- =====================================================================
-- MNEC seed data — only facts that appear in the club brief.
-- Run AFTER schema.sql. Safe to re-run (idempotent inserts).
-- Everything here can be edited later from /admin.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Panel: roles exist, names are filled in later from the admin panel.
-- full_name = NULL renders as "To be announced" on the Panel page.
-- ---------------------------------------------------------------------
insert into public.panel_members
  (section, role_title, full_name, designation, term, year, is_current, display_order)
select v.section, v.role_title, v.full_name, v.designation, v.term, v.year, v.is_current, v.display_order
from (
  values
    ('faculty_advisor', 'Faculty Advisor / Club Moderator', null,
       'Department of Nuclear Science and Engineering, MIST', null, null::integer, true, 10),
    ('executive', 'President',         null, null, null, 2026, true, 10),
    ('executive', 'Vice President',    null, null, null, 2026, true, 20),
    ('executive', 'General Secretary', null, null, null, 2026, true, 30),
    ('executive', 'Treasurer',         null, null, null, 2026, true, 40),
    -- Earlier committee documented in public records (shown under its year tab)
    ('executive', 'President', 'Md Nazmul Hassan', null,
       'Oct 2022 – May 2023', 2022, false, 10)
) as v(section, role_title, full_name, designation, term, year, is_current, display_order)
where not exists (
  select 1
    from public.panel_members p
   where p.section = v.section
     and p.role_title = v.role_title
     and coalesce(p.term, '') = coalesce(v.term, '')
);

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
   'MNEC runs recruitment and engagement drives to expand active student participation across cohorts. Approved members gain access to members-only study resources and can publish reviewed technical articles on this site.',
   null,
   'recruitment', null, 'Ongoing', false, true)
on conflict (slug) do nothing;

-- =====================================================================
-- The super admin is NOT created here. Create the account in Supabase
-- (Authentication → Users → Add user), then promote it with the SQL in
-- README.md → "Create the super admin".
-- =====================================================================
