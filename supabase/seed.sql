-- =====================================================================
-- MNEC seed data — club roles & documented activities aligned with the MNEC charter.
-- Run AFTER schema.sql. Safe to re-run (idempotent inserts).
-- Everything here can be edited later from /admin.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Panel: roles exist, names are filled in later from the admin panel.
-- full_name = NULL renders as "To be announced" on the Panel page.
-- Uses WHERE NOT EXISTS so re-running never duplicates panel slots even
-- after admins have filled in names or terms.
-- ---------------------------------------------------------------------
insert into public.panel_members
  (section, role_title, full_name, designation, term, is_current, display_order)
select v.section, v.role_title, v.full_name, v.designation, v.term, v.is_current, v.display_order
from (
  values
    ('faculty_advisor', 'Faculty Advisor / Club Moderator', null,
       'Department of Nuclear Science and Engineering, MIST', null, true, 10),
    ('executive', 'President',         null, null, null, true, 10),
    ('executive', 'Vice President',    null, null, null, true, 20),
    ('executive', 'General Secretary', null, null, null, true, 30),
    ('executive', 'Treasurer',         null, null, null, true, 40),
    ('past_executive', 'President', 'Md Nazmul Hassan', null,
       'Oct 2022 – May 2023', false, 10)
) as v(section, role_title, full_name, designation, term, is_current, display_order)
where not exists (
  select 1
    from public.panel_members p
   where p.section = v.section
     and p.role_title = v.role_title
     and coalesce(p.term, '') = coalesce(v.term, '')
);

-- ---------------------------------------------------------------------
-- Activities documented in the brief & official MNEC charter.
-- ---------------------------------------------------------------------
insert into public.activities
  (title, slug, summary, description, highlights, category, year, period_label, is_featured, is_published)
values
  ('Nuclear Engineering Career & Job Seminars with MIST Scholars',
   'nuclear-career-job-seminars-mist-scholars',
   'Career and job seminars conducted by scholars of MIST and partner educational & professional organizations.',
   'Dedicated to exploring job opportunities for students of MIST in the field of Nuclear Engineering through organizing job seminars conducted by scholars of MIST, BAEC scientists, Rooppur Nuclear Power Plant (NPCBL) engineers, and international nuclear organizations.',
   'Direct mentorship on reactor operations, radiation safety officer roles, regulatory careers, and global graduate fellowships.',
   'seminar', 2026, 'Ongoing', true, true),

  ('Safe Use of Nuclear Energy Awareness Campaign',
   'safe-use-of-nuclear-energy-awareness-campaign',
   'Flagship awareness program promoting radiation protection, defence-in-depth safety, and peaceful clean nuclear energy.',
   'Each of MNEC''s activities is dedicated to creating awareness to promote the safe use of Nuclear Energy—demystifying reactor safety systems, ALARA dosimetry, medical isotopes, and carbon-free baseload generation through exhibitions and public seminars.',
   'Interactive VVER-1200 safety demonstrations, radiation shielding workshops, and technical safety briefings.',
   'workshop', 2026, 'Ongoing', true, true),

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
   'MNEC publishes a club magazine and other online and offline educational content that explains safe applications of nuclear energy, from power generation to medicine, industry, agriculture, radiation protection and safeguards.',
   null,
   'publication', null, 'Founding years', false, true),

  ('Membership & Recruitment Drives',
   'membership-recruitment-drives',
   'Student recruitment and engagement drives that grow active participation across MIST batches.',
   'MNEC runs recruitment and engagement drives for all MIST students interested in Nuclear Engineering. Students apply online with their academic details and photo; once verified and approved by club admins, they gain full access to technical resources and article publishing.',
   null,
   'recruitment', null, 'Ongoing', false, true)
on conflict (slug) do nothing;

-- =====================================================================
-- The super admin is NOT created here. Create the account in Supabase
-- (Authentication → Users → Add user), then promote it with the SQL in
-- README.md → "Create the super admin".
-- =====================================================================
