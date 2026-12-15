// Rich starter dataset used automatically ONLY when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
// are not configured yet, so local previews and unconfigured deployments render cleanly with zero errors.

const DB = {
  news: [
    {
      id: 'demo-news-1',
      title: 'National Job Seminar: Exploring Nuclear Engineering Careers for MIST Students',
      slug: 'national-job-seminar-nuclear-engineering-careers-mist',
      excerpt:
        'Scholars of MIST, BAEC scientists, and Rooppur NPP commissioning engineers convene to guide students through national and global nuclear career pathways.',
      body: `In alignment with the **MIST Nuclear Engineering Club (MNEC)** mandate to explore job opportunities for students of MIST in Nuclear Engineering, the club is hosting its flagship **Career & Job Seminar**.\n\n### Seminar Highlights\n- **VVER-1200 Operations & Commissioning:** Engineering recruitment pipelines at Rooppur Nuclear Power Plant (NPCBL).\n- **Research & Regulatory Roles:** Career tracks at the Bangladesh Atomic Energy Commission (BAEC), BAERA, and NINMAS.\n- **Global Higher Studies:** Fully funded M.Sc. and Ph.D. fellowships presented by MIST NSE faculty scholars and international alumni.\n\nOpen to all MIST students interested in the field of Nuclear Engineering.`,
      category: 'event',
      cover_image_url:
        'https://images.unsplash.com/photo-1581093458791-9d42cc03c1e2?q=80&w=1200&auto=format&fit=crop',
      is_featured: true,
      is_published: true,
      published_at: '2026-10-15T10:00:00Z',
    },
    {
      id: 'demo-news-2',
      title: 'Safe Use of Nuclear Energy Awareness Week & Dosimetry Showcase',
      slug: 'safe-use-of-nuclear-energy-awareness-week',
      excerpt:
        'Interactive campus exhibition demonstrating Generation III+ passive safety barriers, ALARA radiation protection, and carbon-free nuclear baseload power.',
      body: `Each of MNEC's activities is dedicated to creating awareness to promote the **safe use of Nuclear Energy**. Throughout Awareness Week, student teams will demonstrate Geiger-Müller background radiation measurements, half-value layer ($HVL$) shielding attenuation, and VVER-1200 passive core cooling systems.\n\n$$I(x) = I_0 \\, e^{-\\mu x}$$\n\nVisitors can inspect physical shielding models and learn how modern multi-barrier containment keeps public dose well below natural background levels.`,
      category: 'announcement',
      cover_image_url:
        'https://images.unsplash.com/photo-1509228468518-180dd4864904?q=80&w=1200&auto=format&fit=crop',
      is_featured: true,
      is_published: true,
      published_at: '2026-09-28T09:00:00Z',
    },
    {
      id: 'demo-news-3',
      title: 'MNEC Squad Secures Top Honors at Inter-University Nuclear Safety Case Challenge',
      slug: 'mnec-top-honors-nuclear-safety-case-challenge',
      excerpt:
        'MIST NSE undergraduates presented a defence-in-depth thermal-hydraulics safety analysis to win runners-up among 18 participating universities.',
      body: `Representing MIST, a three-member MNEC team earned top honors at the National Nuclear Science & Safety Symposium. Their winning presentation evaluated passive heat removal systems and human-factors safety culture improvements across Generation III+ pressurized water reactors.`,
      category: 'achievement',
      cover_image_url:
        'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1200&auto=format&fit=crop',
      is_featured: false,
      is_published: true,
      published_at: '2026-09-05T12:00:00Z',
    },
  ],

  articles: [
    {
      id: 'demo-art-1',
      author_id: 'demo-author-1',
      author_name: 'Farhan Kabir (NSE-10)',
      title: 'Defence-in-Depth & Passive Safety Systems in VVER-1200 Reactors',
      slug: 'defence-in-depth-passive-safety-vver-1200',
      excerpt:
        'How five physical containment barriers, negative reactivity feedback, and passive heat removal systems guarantee the safe use of nuclear energy.',
      body_md: `Promoting awareness of the **safe use of nuclear energy** starts with understanding how modern Generation III+ reactors like the VVER-1200 engineer safety into the laws of physics themselves.\n\n## The Six-Factor Criticality Balance\n\nIn a thermal reactor core, the effective neutron multiplication factor $k_{\\text{eff}}$ is governed by the six-factor formula:\n\n$$k_{\\text{eff}} = \\eta \\, f \\, p \\, \\varepsilon \\, P_{\\text{FNL}} \\, P_{\\text{TNL}}$$\n\nBecause the fuel and moderator are engineered with a **negative temperature coefficient of reactivity** ($\\alpha_T < 0$), any unexpected temperature rise naturally reduces reactivity and stabilizes power output without human intervention.\n\n## Five Physical Barriers\n\n1. **Sintered $\\text{UO}_2$ Ceramic Fuel Matrix** retaining over 98% of fission products.\n2. **Zirconium-Alloy Fuel Cladding** hermetically sealing the fuel pellets.\n3. **Reactor Pressure Vessel** forged from high-strength low-alloy steel.\n4. **Pre-stressed Double Containment Dome** with passive hydrogen recombiners and core catcher.\n5. **Exclusion & Monitoring Zone** continuously verified by real-time dosimetry.`,
      category: 'radiation_safety',
      tags: ['reactor-safety', 'vver-1200', 'defence-in-depth'],
      cover_image_url:
        'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?q=80&w=1200&auto=format&fit=crop',
      status: 'approved',
      published_at: '2026-10-10T08:30:00Z',
    },
    {
      id: 'demo-art-2',
      author_id: 'demo-author-2',
      author_name: 'Nusrat Jahan (NSE-10)',
      title: 'Nuclear Engineering Career Roadmap for MIST Students: Insights from Job Seminars',
      slug: 'nuclear-engineering-career-roadmap-mist-students',
      excerpt:
        'Key takeaways from MNEC job seminars conducted by MIST scholars, BAEC researchers, NPCBL engineers, and clinical medical physicists.',
      body_md: `One of MNEC's core objectives is exploring job opportunities for MIST students through **job seminars conducted by scholars of MIST and relevant professional organizations**.\n\n## Major Career Tracks Highlighted by Seminar Speakers\n\n| Sector | Key Organizations | Core Competencies |\n|---|---|---|\n| Nuclear Power Operations | NPCBL (Rooppur NPP), Rosatom Partners | VVER-1200 Thermal-Hydraulics, Reactor Kinetics, Licensing |\n| Research & Regulation | BAEC, AERE Savar (TRIGA Mark-II), BAERA | Neutron Activation, Radiation Dosimetry, Safeguards |\n| Medical Physics | NINMAS, Oncology Centers | Radiotherapy Treatment Planning, Cyclotron Isotopes |\n| Global Academia & Policy | IAEA Vienna, KAIST, Texas A&M | Monte Carlo (OpenMC/MCNP), Non-Proliferation |`,
      category: 'explainer',
      tags: ['careers', 'job-seminar', 'rooppur-npp'],
      cover_image_url:
        'https://images.unsplash.com/photo-1560264280-88b68371db39?q=80&w=1200&auto=format&fit=crop',
      status: 'approved',
      published_at: '2026-09-22T14:00:00Z',
    },
    {
      id: 'demo-art-3',
      author_id: 'demo-author-3',
      author_name: 'Tanvir Hasan (NSE-11)',
      title: 'ALARA Radiation Shielding & Half-Value Layer Calculations in Practice',
      slug: 'alara-radiation-shielding-hvl-calculations',
      excerpt:
        'A concise primer on photon attenuation, tenth-value layers, and time-distance-shielding protocols used in nuclear laboratories.',
      body_md: `Radiation protection rests on the **ALARA** principle (*As Low As Reasonably Achievable*): minimizing exposure time, maximizing distance ($1/r^2$), and optimizing shielding.\n\nFor narrow-beam gamma photons passing through a shield of thickness $x$ and linear attenuation coefficient $\\mu$, the Half-Value Layer ($\\text{HVL}$) is:\n\n$$\\text{HVL} = \\frac{\\ln 2}{\\mu} \\approx \\frac{0.693}{\\mu}$$\n\nUnderstanding these fundamentals empowers engineers to communicate nuclear safety clearly to the public.`,
      category: 'reactor_physics',
      tags: ['alara', 'dosimetry', 'shielding'],
      cover_image_url:
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1200&auto=format&fit=crop',
      status: 'approved',
      published_at: '2026-09-01T11:15:00Z',
    },
  ],

  article_reactions: [
    { article_id: 'demo-art-1', user_id: 'u1', reaction: 'like' },
    { article_id: 'demo-art-1', user_id: 'u2', reaction: 'insightful' },
    { article_id: 'demo-art-1', user_id: 'u3', reaction: 'applause' },
    { article_id: 'demo-art-2', user_id: 'u1', reaction: 'insightful' },
    { article_id: 'demo-art-2', user_id: 'u4', reaction: 'like' },
  ],

  article_comments: [
    {
      id: 'demo-c1',
      article_id: 'demo-art-1',
      user_id: 'u2',
      author_name: 'Sadia Afrin',
      kind: 'query',
      parent_id: null,
      body: 'Great breakdown of the VVER-1200 passive heat removal system! How long can the passive steam-generator cooling operate without AC power?',
      is_hidden: false,
      created_at: '2026-10-11T09:20:00Z',
    },
    {
      id: 'demo-c2',
      article_id: 'demo-art-1',
      user_id: 'demo-author-1',
      author_name: 'Farhan Kabir (NSE-10)',
      kind: 'query',
      parent_id: 'demo-c1',
      body: 'With PHRS-SG and passive core flooding tanks, the VVER-1200 maintains autonomous decay-heat removal for at least 72 hours without operator intervention.',
      is_hidden: false,
      created_at: '2026-10-11T11:05:00Z',
    },
  ],

  panel_members: [
    {
      id: 'demo-pm-1',
      section: 'faculty_advisor',
      role_title: 'Faculty Advisor / Club Moderator',
      full_name: 'Faculty Moderator, Dept. of NSE',
      designation: 'Department of Nuclear Science and Engineering, MIST',
      term: 'Current Term',
      is_current: true,
      display_order: 10,
    },
    {
      id: 'demo-pm-2',
      section: 'executive',
      role_title: 'President',
      full_name: null,
      batch: 'NSE',
      term: 'Current Term',
      is_current: true,
      display_order: 10,
    },
    {
      id: 'demo-pm-3',
      section: 'executive',
      role_title: 'Vice President (Safety Awareness & Seminars)',
      full_name: null,
      batch: 'NSE',
      term: 'Current Term',
      is_current: true,
      display_order: 20,
    },
    {
      id: 'demo-pm-4',
      section: 'executive',
      role_title: 'General Secretary',
      full_name: null,
      batch: 'NSE',
      term: 'Current Term',
      is_current: true,
      display_order: 30,
    },
    {
      id: 'demo-pm-5',
      section: 'executive',
      role_title: 'Treasurer',
      full_name: null,
      batch: 'NSE',
      term: 'Current Term',
      is_current: true,
      display_order: 40,
    },
    {
      id: 'demo-pm-6',
      section: 'past_executive',
      role_title: 'President',
      full_name: 'Md Nazmul Hassan',
      term: 'Oct 2022 – May 2023',
      is_current: false,
      display_order: 10,
    },
  ],

  alumni: [
    {
      id: 'demo-al-1',
      full_name: 'Mahmudul Hasan',
      batch: 'NSE-01',
      club_role: 'Senior Alumni Mentor & Seminar Speaker',
      job_title: 'Reactor Commissioning Engineer',
      affiliation: 'Rooppur Nuclear Power Plant (NPCBL)',
      bio: 'Regularly conducts MNEC career seminars guiding MIST undergraduates on VVER-1200 reactor engineering and licensing tracks.',
      is_published: true,
      display_order: 10,
    },
    {
      id: 'demo-al-2',
      full_name: 'Sadia Afrin',
      batch: 'NSE-03',
      club_role: 'Former Research Coordinator',
      job_title: 'Doctoral Researcher, Nuclear Thermal-Hydraulics',
      affiliation: 'KAIST, South Korea',
      bio: 'Mentors MNEC members on graduate research fellowships, reactor safety simulation, and international academic applications.',
      is_published: true,
      display_order: 20,
    },
    {
      id: 'demo-al-3',
      full_name: 'Imran Chowdhury',
      batch: 'NSE-04',
      club_role: 'Former Safety Outreach Lead',
      job_title: 'Scientific Officer & Radiation Protection Specialist',
      affiliation: 'Bangladesh Atomic Energy Commission (BAEC)',
      bio: 'Works on research reactor safety and environmental radiation monitoring at AERE Savar.',
      is_published: true,
      display_order: 30,
    },
    {
      id: 'demo-al-4',
      full_name: 'Tasnia Rahman',
      batch: 'NSE-05',
      club_role: 'Former Publications Lead',
      job_title: 'Clinical Medical Physicist',
      affiliation: 'NINMAS, Dhaka',
      bio: 'Specializes in clinical radiation dosimetry, nuclear medicine imaging, and hospital radiation safety protocols.',
      is_published: true,
      display_order: 40,
    },
  ],

  activities: [
    {
      id: 'demo-act-1',
      title: 'Nuclear Engineering Career & Job Seminars with MIST Scholars',
      slug: 'nuclear-career-job-seminars-mist-scholars',
      summary:
        'Job seminars conducted by scholars of MIST and partner educational & professional organizations to explore career opportunities for MIST students.',
      description:
        'Organized directly under MNEC’s founding mandate, these career seminars bring together MIST NSE faculty scholars, BAEC scientists, Rooppur NPP (NPCBL) engineers, and international fellows to mentor students on national recruitment, research fellowships, and nuclear industry careers.',
      highlights: 'Direct Q&A with MIST scholars, BAEC officers, and Rooppur NPP engineers.',
      category: 'seminar',
      year: 2026,
      period_label: 'Ongoing',
      location: 'MIST NSE Seminar Hall, Mirpur Cantonment',
      cover_image_url:
        'https://images.unsplash.com/photo-1560264280-88b68371db39?q=80&w=1000&auto=format&fit=crop',
      is_featured: true,
      is_published: true,
    },
    {
      id: 'demo-act-2',
      title: 'Safe Use of Nuclear Energy Awareness Campaign',
      slug: 'safe-use-of-nuclear-energy-awareness-campaign',
      summary:
        'Dedicated campus and inter-institutional awareness drives promoting radiation safety, ALARA principles, and clean nuclear power.',
      description:
        'Each of MNEC’s activities is dedicated to creating awareness to promote the safe use of Nuclear Energy. Campaigns include interactive reactor defence-in-depth models, live background dosimetry demonstrations, and public safety briefings.',
      highlights: 'Hands-on radiation detection demos and IAEA safety-standard explainers.',
      category: 'workshop',
      year: 2026,
      period_label: 'Ongoing',
      location: 'MIST Campus Plaza',
      cover_image_url:
        'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?q=80&w=1000&auto=format&fit=crop',
      is_featured: true,
      is_published: true,
    },
    {
      id: 'demo-act-3',
      title: 'Case Study Competition on Nuclear & Radiological Accidents',
      slug: 'case-study-competition-nuclear-radiological-accidents-2022',
      summary:
        'A case-solving competition where students analysed real nuclear and radiological accidents and modern safety reforms.',
      description:
        'MNEC organised a case study competition on nuclear and radiological accidents, asking participants to study what went wrong, what was learned, and how safety practice changed as a result.',
      highlights: 'Winning entry: "The Demon Core: Lessons Learned from Consecutive Nuclear Accidents".',
      category: 'competition',
      year: 2022,
      period_label: '2022',
      cover_image_url:
        'https://images.unsplash.com/photo-1509228468518-180dd4864904?q=80&w=1000&auto=format&fit=crop',
      is_featured: true,
      is_published: true,
    },
    {
      id: 'demo-act-4',
      title: 'Nuclear Marathon',
      slug: 'nuclear-marathon',
      summary:
        'A campus event combining radiation source finding, nuclear quizzes and a treasure hunt.',
      description:
        'The Nuclear Marathon was a hands-on, thematic campus event that mixed radiation source finding, nuclear quizzes and treasure hunt challenges, held during the 2022–23 executive term.',
      highlights: null,
      category: 'competition',
      year: 2022,
      period_label: '2022–23',
      cover_image_url:
        'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1000&auto=format&fit=crop',
      is_featured: true,
      is_published: true,
    },
    {
      id: 'demo-act-5',
      title: 'MNEC Club Magazine & Safety Publications',
      slug: 'mnec-club-magazine',
      summary:
        'Club magazine and online and offline educational content on safe nuclear energy applications.',
      description:
        'MNEC publishes a club magazine and other online and offline educational content that explains safe applications of nuclear energy, from power generation to medicine, industry, agriculture, radiation protection and safeguards.',
      highlights: null,
      category: 'publication',
      year: null,
      period_label: 'Founding years',
      is_featured: false,
      is_published: true,
    },
  ],

  resources: [
    {
      id: 'demo-res-1',
      title: 'MIST Nuclear Engineering Career & Job Seminar Compendium',
      slug: 'mist-nuclear-career-job-seminar-compendium',
      description:
        'Compiled insights from seminars by MIST scholars, BAEC scientists, and NPCBL engineers covering Rooppur NPP recruitment, regulatory exams, and IAEA fellowships.',
      category: 'publication',
      tags: ['careers', 'job-seminars', 'rooppur-npp'],
      is_published: true,
      display_order: 10,
      created_at: '2026-10-01T10:00:00Z',
      resource_files: [],
    },
    {
      id: 'demo-res-2',
      title: 'IAEA Fundamental Safety Principles & ALARA Dosimetry Guide',
      slug: 'iaea-safety-principles-alara-dosimetry-guide',
      description:
        'Reference handbook on defence-in-depth barriers, radiation shielding calculations, and operational nuclear safety culture.',
      category: 'lecture_note',
      tags: ['safety', 'iaea', 'alara'],
      is_published: true,
      display_order: 20,
      created_at: '2026-09-20T10:00:00Z',
      resource_files: [],
    },
    {
      id: 'demo-res-3',
      title: 'Point-Kinetics & OpenMC Reactor Physics Simulation Starter',
      slug: 'point-kinetics-openmc-simulation-starter',
      description:
        'Step-by-step computational guide for modeling hexagonal PWR fuel lattices, delayed neutron kinetics, and control-rod worth curves.',
      category: 'simulation_guide',
      tags: ['openmc', 'neutronics', 'simulation'],
      is_published: true,
      display_order: 30,
      created_at: '2026-09-10T10:00:00Z',
      resource_files: [],
    },
  ],

  gallery: [
    {
      id: 'demo-gal-1',
      title: 'Job Seminar with MIST Scholars & Nuclear Industry Leaders',
      caption: 'Exploring career pathways at Rooppur NPP, BAEC, and global research reactors.',
      image_url:
        'https://images.unsplash.com/photo-1560264280-88b68371db39?q=80&w=1200&auto=format&fit=crop',
      album: 'Career & Job Seminars',
      year: 2026,
      is_featured: true,
      is_published: true,
      display_order: 10,
      created_at: '2026-10-12T10:00:00Z',
    },
    {
      id: 'demo-gal-2',
      title: 'Safe Use of Nuclear Energy Awareness Exhibition',
      caption: 'Demonstrating radiation shielding and VVER-1200 passive safety barriers.',
      image_url:
        'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?q=80&w=1200&auto=format&fit=crop',
      album: 'Safety Awareness',
      year: 2026,
      is_featured: true,
      is_published: true,
      display_order: 20,
      created_at: '2026-09-28T10:00:00Z',
    },
    {
      id: 'demo-gal-3',
      title: 'Reactor Kinetics & Radiation Detection Laboratory',
      caption: 'Hands-on student instrumentation and gamma spectroscopy workshop.',
      image_url:
        'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1200&auto=format&fit=crop',
      album: 'Technical Workshops',
      year: 2025,
      is_featured: true,
      is_published: true,
      display_order: 30,
      created_at: '2025-11-15T10:00:00Z',
    },
    {
      id: 'demo-gal-4',
      title: 'Nuclear Marathon & Case Study Finals',
      caption: 'Teams competing in campus radiation source-finding and safety case analysis.',
      image_url:
        'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop',
      album: 'Competitions',
      year: 2025,
      is_featured: false,
      is_published: true,
      display_order: 40,
      created_at: '2025-08-20T10:00:00Z',
    },
  ],
}

/**
 * Lightweight PostgREST-compatible chainable query builder used ONLY when Supabase
 * environment variables are not configured yet.
 */
export function createFallbackQueryBuilder(table) {
  const source = Array.isArray(DB[table]) ? [...DB[table]] : []
  const filters = []
  const sorters = []
  let maxRows = null
  let singleMode = null // 'maybe' | 'single'
  let headCount = false
  let writeError = null

  const execute = () => {
    if (writeError) return { data: null, error: writeError, count: null }
    let rows = source.filter((r) => filters.every((fn) => fn(r)))

    for (let i = sorters.length - 1; i >= 0; i -= 1) {
      const { col, ascending, nullsFirst } = sorters[i]
      rows.sort((a, b) => {
        const av = a[col]
        const bv = b[col]
        if (av == null && bv == null) return 0
        if (av == null) return nullsFirst ? -1 : 1
        if (bv == null) return nullsFirst ? 1 : -1
        if (av < bv) return ascending ? -1 : 1
        if (av > bv) return ascending ? 1 : -1
        return 0
      })
    }

    const totalCount = rows.length
    if (maxRows != null) rows = rows.slice(0, maxRows)
    if (headCount) return { data: null, error: null, count: totalCount }
    if (singleMode === 'maybe') return { data: rows[0] ?? null, error: null }
    if (singleMode === 'single') {
      return rows[0]
        ? { data: rows[0], error: null }
        : { data: null, error: { message: 'Row not found' } }
    }
    return { data: rows, error: null, count: totalCount }
  }

  const builder = {
    select(_cols = '*', opts = {}) {
      if (opts?.head && opts?.count) headCount = true
      return builder
    },
    eq(col, val) {
      filters.push((r) => r[col] === val)
      return builder
    },
    neq(col, val) {
      filters.push((r) => r[col] !== val)
      return builder
    },
    in(col, arr) {
      filters.push((r) => Array.isArray(arr) && arr.includes(r[col]))
      return builder
    },
    lte(col, val) {
      filters.push((r) => r[col] != null && String(r[col]) <= String(val))
      return builder
    },
    contains(col, arr) {
      filters.push((r) => Array.isArray(r[col]) && arr.every((v) => r[col].includes(v)))
      return builder
    },
    or(expr) {
      // Supports PostgREST `col.ilike.%needle%,col2.ilike.%needle%`
      const clauses = String(expr)
        .split(',')
        .map((part) => {
          const [col, op, raw] = part.split('.')
          if (op !== 'ilike' || !raw) return null
          const needle = raw.replace(/^%|%$/g, '').toLowerCase()
          return (r) => String(r[col] ?? '').toLowerCase().includes(needle)
        })
        .filter(Boolean)
      if (clauses.length) filters.push((r) => clauses.some((fn) => fn(r)))
      return builder
    },
    order(col, { ascending = true, nullsFirst = false } = {}) {
      sorters.push({ col, ascending, nullsFirst })
      return builder
    },
    limit(n) {
      maxRows = n
      return builder
    },
    maybeSingle() {
      singleMode = 'maybe'
      return builder
    },
    single() {
      singleMode = 'single'
      return builder
    },
    insert() {
      writeError = { message: 'Connect Supabase (.env.local) to save records.' }
      return builder
    },
    update() {
      writeError = { message: 'Connect Supabase (.env.local) to update records.' }
      return builder
    },
    delete() {
      writeError = { message: 'Connect Supabase (.env.local) to delete records.' }
      return builder
    },
    then(onFulfilled, onRejected) {
      return Promise.resolve().then(execute).then(onFulfilled, onRejected)
    },
  }

  return builder
}
