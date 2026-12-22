// Starter dataset mirroring supabase/seed.sql and MNEC's editorial brief.
// Used automatically ONLY when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not configured yet.

const DB = {
  news: [
    {
      id: 'demo-news-1',
      title: 'Seminar on Nuclear Power Operations & Career Pathways in Bangladesh',
      slug: 'seminar-nuclear-power-operations-career-pathways',
      excerpt:
        'Faculty and industry speakers join MNEC to discuss VVER-1200 reactor commissioning, radiation safety, and graduate research pathways.',
      body: `The **MIST Nuclear Engineering Club (MNEC)** invites students across cohorts to an upcoming technical seminar on nuclear power plant operations, safety culture, and professional career pathways.\n\n### Session Overview\n- **Reactor Operations & Safety:** Defence-in-depth engineering and commissioning milestones at the Rooppur Nuclear Power Plant.\n- **Research & Regulation:** Opportunities across BAEC, AERE Savar, and medical physics institutions.\n- **Higher Studies:** Preparing for international graduate fellowships and collaborative nuclear youth forums.`,
      category: 'event',
      cover_image_url: null,
      is_featured: true,
      is_published: true,
      published_at: '2026-10-15T10:00:00Z',
    },
    {
      id: 'demo-news-2',
      title: 'Call for Member Articles & MNEC Magazine Submissions',
      slug: 'call-for-member-articles-mnec-magazine',
      excerpt:
        'Approved MNEC members can now submit technical explainers, reactor physics notes, and research summaries directly from their dashboard.',
      body: `MNEC welcomes technical writing from approved members covering reactor physics, medical diagnostics and therapy, radiation protection, industrial applications, and nuclear safeguards.\n\nArticles support full Markdown and LaTeX equations such as $E = mc^2$ and:\n\n$$I(x) = I_0 \\, e^{-\\mu x}$$\n\nLog in to your member dashboard to draft and submit an article for editorial review.`,
      category: 'publication',
      cover_image_url: null,
      is_featured: false,
      is_published: true,
      published_at: '2026-09-28T09:00:00Z',
    },
    {
      id: 'demo-news-3',
      title: 'MNEC Membership Applications Open for Current Cohorts',
      slug: 'mnec-membership-applications-open',
      excerpt:
        'Students of the Department of Nuclear Science and Engineering can apply online for club membership and resource access.',
      body: `Online membership applications are open on the **Apply for membership** page. Submit your academic details and verification photo; once reviewed and approved by club administrators, your account unlocks members-only courses, simulation guides, and article publishing.`,
      category: 'announcement',
      cover_image_url: null,
      is_featured: false,
      is_published: true,
      published_at: '2026-09-05T12:00:00Z',
    },
  ],

  articles: [
    {
      id: 'demo-art-1',
      author_id: 'demo-author-1',
      author_name: 'MNEC Editorial Desk',
      title: 'Six-Factor Criticality & Negative Reactivity Feedback in Thermal Reactors',
      slug: 'six-factor-criticality-negative-reactivity-feedback',
      excerpt:
        'A concise reactor-physics note on neutron multiplication, Doppler broadening, and inherent stability in pressurized water reactors.',
      body_md: `In a thermal nuclear reactor core, the effective neutron multiplication factor $k_{\\text{eff}}$ is described by the classical six-factor formula:\n\n$$k_{\\text{eff}} = \\eta \\, f \\, p \\, \\varepsilon \\, P_{\\text{FNL}} \\, P_{\\text{TNL}}$$\n\nWhen fuel temperature rises, resonance absorption in $^{238}\\text{U}$ broadens (Doppler feedback), reducing the resonance escape probability $p$ and automatically stabilizing power output.`,
      category: 'reactor_physics',
      tags: ['neutronics', 'reactor-safety', 'pwr'],
      cover_image_url: null,
      status: 'approved',
      published_at: '2026-10-10T08:30:00Z',
    },
    {
      id: 'demo-art-2',
      author_id: 'demo-author-2',
      author_name: 'MNEC Safety Wing',
      title: 'ALARA Principles & Half-Value Layer Shielding in Practice',
      slug: 'alara-principles-half-value-layer-shielding',
      excerpt:
        'Understanding time, distance, and photon attenuation calculations in research laboratories and medical facilities.',
      body_md: `Radiation protection practice relies on **ALARA** (*As Low As Reasonably Achievable*). For monoenergetic gamma photons attenuated by a shield with linear attenuation coefficient $\\mu$, the Half-Value Layer ($\\text{HVL}$) is:\n\n$$\\text{HVL} = \\frac{\\ln 2}{\\mu} \\approx \\frac{0.693}{\\mu}$$\n\nEach successive $\\text{HVL}$ reduces transmitted intensity by half, enabling predictable engineering of biological shields.`,
      category: 'radiation_safety',
      tags: ['alara', 'dosimetry', 'shielding'],
      cover_image_url: null,
      status: 'approved',
      published_at: '2026-09-22T14:00:00Z',
    },
    {
      id: 'demo-art-3',
      author_id: 'demo-author-3',
      author_name: 'MNEC Publications',
      title: 'Radioisotopes in Medical Diagnostics & Targeted Oncology',
      slug: 'radioisotopes-medical-diagnostics-oncology',
      excerpt:
        'How technetium-99m SPECT imaging and cyclotron-produced PET tracers support modern clinical diagnostics.',
      body_md: `Peaceful nuclear science transforms modern healthcare. Metastable technetium-99m ($^{99\\text{m}}\\text{Tc}$, $t_{1/2} \\approx 6\\text{ h}$) emits $140\\text{ keV}$ gamma rays ideal for gamma-camera detection while minimizing patient dose.`,
      category: 'medical_applications',
      tags: ['medical-physics', 'isotopes'],
      cover_image_url: null,
      status: 'approved',
      published_at: '2026-09-01T11:15:00Z',
    },
  ],

  article_reactions: [
    { article_id: 'demo-art-1', user_id: 'u1', reaction: 'like' },
    { article_id: 'demo-art-1', user_id: 'u2', reaction: 'insightful' },
    { article_id: 'demo-art-2', user_id: 'u1', reaction: 'insightful' },
  ],

  article_comments: [],

  panel_members: [
    {
      id: 'demo-pm-1',
      section: 'faculty_advisor',
      role_title: 'Faculty Advisor / Club Moderator',
      full_name: null,
      designation: 'Department of Nuclear Science and Engineering, MIST',
      term: null,
      is_current: true,
      display_order: 10,
    },
    {
      id: 'demo-pm-2',
      year: 2026,
      section: 'executive',
      role_title: 'President',
      full_name: null,
      term: null,
      is_current: true,
      display_order: 10,
    },
    {
      id: 'demo-pm-3',
      year: 2026,
      section: 'executive',
      role_title: 'Vice President',
      full_name: null,
      term: null,
      is_current: true,
      display_order: 20,
    },
    {
      id: 'demo-pm-4',
      year: 2026,
      section: 'executive',
      role_title: 'General Secretary',
      full_name: null,
      term: null,
      is_current: true,
      display_order: 30,
    },
    {
      id: 'demo-pm-5',
      year: 2026,
      section: 'executive',
      role_title: 'Treasurer',
      full_name: null,
      term: null,
      is_current: true,
      display_order: 40,
    },
    {
      id: 'demo-pm-6',
      year: 2022,
      section: 'past_executive',
      role_title: 'President',
      full_name: 'Md Nazmul Hassan',
      term: 'Oct 2022 – May 2023',
      is_current: false,
      display_order: 10,
    },
  ],

  alumni: [],

  activities: [
    {
      id: 'demo-act-1',
      title: 'Case Study Competition on Nuclear & Radiological Accidents',
      slug: 'case-study-competition-nuclear-radiological-accidents-2022',
      summary:
        'A case-solving competition where students analysed real nuclear and radiological accidents.',
      description:
        'MNEC organised a case study competition on nuclear and radiological accidents, asking participants to study what went wrong, what was learned, and how safety practice changed as a result.',
      highlights: 'Winning entry: "The Demon Core: Lessons Learned from Consecutive Nuclear Accidents".',
      category: 'competition',
      year: 2022,
      period_label: '2022',
      is_featured: true,
      is_published: true,
    },
    {
      id: 'demo-act-2',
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
      is_featured: true,
      is_published: true,
    },
    {
      id: 'demo-act-3',
      title: 'Nuclear Quiz Competitions',
      slug: 'nuclear-quiz-competitions',
      summary: 'Academic and technical quiz competitions on nuclear science and engineering.',
      description:
        "MNEC has organised academic and technical quiz competitions covering nuclear topics, including an early quiz competition from the club's founding years.",
      highlights: null,
      category: 'competition',
      year: null,
      period_label: 'Founding years',
      is_featured: false,
      is_published: true,
    },
    {
      id: 'demo-act-4',
      title: 'Nuclear Webinars',
      slug: 'nuclear-webinars',
      summary: 'Online webinars on nuclear topics and career and research perspectives.',
      description:
        'The club has run online webinars on nuclear topics and on career and research pathways in nuclear science and engineering, including two webinars from its founding years.',
      highlights: null,
      category: 'webinar',
      year: null,
      period_label: 'Founding years',
      is_featured: false,
      is_published: true,
    },
    {
      id: 'demo-act-5',
      title: 'MNEC Club Magazine',
      slug: 'mnec-club-magazine',
      summary:
        'Club magazine and online and offline educational content on nuclear energy applications.',
      description:
        'MNEC publishes a club magazine and other online and offline educational content that explains applications of nuclear energy, from power generation to medicine, industry, agriculture, radiation protection and safeguards.',
      highlights: null,
      category: 'publication',
      year: null,
      period_label: 'Founding years',
      is_featured: false,
      is_published: true,
    },
    {
      id: 'demo-act-6',
      title: 'Membership & Recruitment Drives',
      slug: 'membership-recruitment-drives',
      summary:
        'Student recruitment and engagement drives that grow active participation across batches.',
      description:
        'MNEC runs recruitment and engagement drives to expand active student participation across cohorts. Approved members gain access to members-only study resources and can publish reviewed technical articles on this site.',
      highlights: null,
      category: 'recruitment',
      year: null,
      period_label: 'Ongoing',
      is_featured: false,
      is_published: true,
    },
  ],

  resources: [
    {
      id: 'demo-res-1',
      title: 'Reactor Physics & Neutron Transport Lecture Notes',
      slug: 'reactor-physics-neutron-transport-notes',
      description:
        'Core derivations covering neutron diffusion, six-factor criticality, reactivity coefficients, and point-kinetics.',
      category: 'lecture_note',
      tags: ['neutronics', 'reactor-physics'],
      is_published: true,
      display_order: 10,
      created_at: '2026-10-01T10:00:00Z',
      resource_files: [],
    },
    {
      id: 'demo-res-2',
      title: 'OpenMC & Computational Reactor Modeling Guide',
      slug: 'openmc-computational-modeling-guide',
      description:
        'Introductory simulation workflow for building fuel pin-cell and hexagonal assembly models in OpenMC.',
      category: 'simulation_guide',
      tags: ['openmc', 'simulation'],
      is_published: true,
      display_order: 20,
      created_at: '2026-09-18T10:00:00Z',
      resource_files: [],
    },
    {
      id: 'demo-res-3',
      title: 'Radiation Protection & Dosimetry Reference Digest',
      slug: 'radiation-protection-dosimetry-digest',
      description:
        'Study guide on shielding attenuation, ALARA operational protocols, and radiation detection instrumentation.',
      category: 'publication',
      tags: ['safety', 'dosimetry'],
      is_published: true,
      display_order: 30,
      created_at: '2026-09-05T10:00:00Z',
      resource_files: [],
    },
  ],

  gallery: [],
}

export function createFallbackQueryBuilder(table) {
  const source = Array.isArray(DB[table]) ? [...DB[table]] : []
  const filters = []
  const sorters = []
  let maxRows = null
  let singleMode = null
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
