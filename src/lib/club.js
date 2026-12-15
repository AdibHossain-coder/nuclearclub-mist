// Club facts & official MNEC constitutional charter. Edit here, not in components.

export const club = {
  name: 'MIST Nuclear Engineering Club',
  shortName: 'MNEC',
  motto: 'Nuclear for Peace · Safe Energy for Tomorrow',
  tagline: 'Promoting the Safe Use of Nuclear Energy & Empowering MIST Nuclear Engineers.',
  altTagline: 'Bridging Classroom Reactor Theory, Radiation Safety & Career Pathways.',
  charter:
    "The club is for the students who are interested in the field of Nuclear Engineering at MIST. Each of our club's activities will be dedicated to creating awareness to promote the safe use of Nuclear Energy. To explore the job opportunities for students of MIST in the field of Nuclear Engineering through organizing job seminars conducted by scholars of MIST & other educational & professional organization of relevant field.",
  host: 'Military Institute of Science and Technology (MIST)',
  hostShort: 'MIST',
  department: 'Department of Nuclear Science and Engineering (NSE)',
  address: 'Mirpur Cantonment, Dhaka-1216, Bangladesh',
  email: 'mnec@mist.ac.bd',
  links: {
    facebook: 'https://www.facebook.com/mistnuclearclub/',
    nse: 'https://mist.ac.bd/department/nuclear_science_and_engineering/home/11',
    mistClub: 'https://mist.ac.bd/page/nuclear-engineering-club',
  },
}

export const about = {
  intro:
    'The MIST Nuclear Engineering Club (MNEC) is the official student-led academic and professional society of the Department of Nuclear Science and Engineering (NSE) at the Military Institute of Science and Technology (MIST). Built for every student interested in Nuclear Engineering at MIST, MNEC unites safety advocacy, hands-on reactor science, and direct industry-scholar career mentorship.',
  mission: club.charter,
  mandates: [
    {
      code: 'MANDATE §01',
      title: 'For MIST Nuclear Engineering Enthusiasts',
      subtitle: 'Academic & Technical Community',
      description:
        'A dedicated platform for students interested in Nuclear Engineering at MIST—turning classroom neutronics and thermal-hydraulics into simulations, research articles, and national competition teams.',
      accent: 'glow',
      metric: 'NSE & Interdisciplinary MIST Cohorts',
    },
    {
      code: 'MANDATE §02',
      title: 'Awareness for Safe Use of Nuclear Energy',
      subtitle: 'Safety Culture & Public Literacy',
      description:
        'Every club activity is dedicated to creating awareness to promote the safe use of Nuclear Energy—highlighting ALARA radiation protection, Generation III+ defence-in-depth containment, and clean baseload power.',
      accent: 'ok',
      metric: '100% IAEA Safety-Aligned Outreach',
    },
    {
      code: 'MANDATE §03',
      title: 'Job Seminars by MIST Scholars & Industry',
      subtitle: 'Career & Fellowship Pathways',
      description:
        'Exploring job opportunities for students of MIST in Nuclear Engineering through career seminars conducted by scholars of MIST alongside BAEC, Rooppur NPP (NPCBL), NINMAS, and international nuclear organizations.',
      accent: 'fuel',
      metric: 'Direct Scholar & Industry Pipeline',
    },
  ],
  careerSeminars: [
    {
      badge: 'Flagship Job Seminar',
      title: 'Career Pathways at Rooppur NPP (VVER-1200) & BAEC',
      speakers: 'MIST NSE Senior Scholars & Commissioning Engineers, NPCBL',
      org: 'MIST NSE × Bangladesh Atomic Energy Commission (BAEC)',
      summary:
        'Recruitment stages, reactor operator licensing, thermal-hydraulics engineering roles, and radiation safety officer tracks for MIST graduates.',
    },
    {
      badge: 'Scholar Career Seminar',
      title: 'IAEA Fellowships & Funded Nuclear Graduate Research Abroad',
      speakers: 'MIST Faculty Scholars & Doctoral Alumni (KAIST, Texas A&M, IAEA)',
      org: 'MIST Scholars & Global Nuclear Research Network',
      summary:
        'Securing fully funded Ph.D./M.Sc. assistantships, Marie Skłodowska-Curie fellowships, and international safeguards internships.',
    },
    {
      badge: 'Professional Org Seminar',
      title: 'Medical Physics, Radiation Protection & Industrial NDT Careers',
      speakers: 'Clinical Physicists & Regulatory Specialists (NINMAS & BAERA)',
      org: 'National Institute of Nuclear Medicine & Allied Sciences',
      summary:
        'High-demand domestic and global career pathways in oncology radiotherapy physics, cyclotron isotope production, and regulatory safety.',
    },
  ],
  purposes: [
    'Unite students interested in the field of Nuclear Engineering at MIST across undergraduate and postgraduate cohorts.',
    'Dedicate every club activity to creating public and academic awareness that promotes the safe, peaceful use of Nuclear Energy.',
    'Explore job opportunities for MIST students in Nuclear Engineering by organizing career seminars conducted by scholars of MIST and partner educational & professional organizations.',
    'Publish technical articles, club magazines, and educational resources covering reactor physics, medical diagnostics, radiation protection, and nuclear safeguards.',
  ],
  pillars: [
    {
      title: 'Career & job seminars with MIST scholars',
      text: 'Structured job seminars conducted by scholars of MIST, BAEC scientists, Rooppur NPP engineers, and partner professional organizations to map out national and international nuclear careers.',
    },
    {
      title: 'Safe nuclear energy awareness campaigns',
      text: 'Outreach exhibitions, case-study competitions, and technical briefings promoting ALARA radiation protection, defence-in-depth safety systems, and clean nuclear energy literacy.',
    },
    {
      title: 'Technical workshops and reactor simulation',
      text: 'Hands-on training covering computational neutronics, point-kinetics reactor modeling, Monte Carlo radiation transport, CAD, and scientific computing.',
    },
    {
      title: 'Competitions and innovation showcases',
      text: 'Intra-university and national engineering challenges, nuclear accident safety case studies, technical quizzes, and the campus-wide Nuclear Marathon.',
    },
    {
      title: 'Industrial visits and research collaboration',
      text: 'Guided field visits to research reactors, atomic energy establishments, and national facilities alongside youth forums such as the Bangladesh Youth Nuclear Congress (BYNC).',
    },
  ],
  whyJoin: [
    'Explore career and job opportunities directly from MIST scholars, Rooppur NPP engineers, and BAEC scientists.',
    'Champion awareness for the safe use of nuclear energy through hands-on workshops, seminars, and publications.',
    'Access members-only simulation guides, lecture dossiers, and publish peer-reviewed technical articles with LaTeX support.',
  ],
  timeline:
    "Early club initiatives and nuclear safety competitions are documented from 2022, with MIST's NSE department formally supervising MNEC's expanding academic, safety-awareness, and career-seminar programs from 2023 onward.",
}

export const department = {
  history:
    'The NSE Department at MIST was raised in 2014. Its first academic session began on 5 February 2015 with 40 undergraduate students in the maiden batch, and postgraduate programs (M.Sc., M.Engg., Ph.D.) started with the October 2015 session.',
  programs: [
    'B.Sc. in Nuclear Engineering (NE)',
    'M.Sc. and M.Engg. in Nuclear Science and Engineering (NSE)',
    'Ph.D. in NSE',
    'Short courses of 1–4 weeks',
  ],
  vision:
    'To create skilled and competent professionals in the field of Nuclear Engineering with high morals to meet national and global needs through creative research and innovations.',
  mission: [
    'Provide advanced Nuclear Engineering knowledge and learning through quality education and research.',
    'Discover, demonstrate, and secure innovative nuclear technology-aided solutions and critical infrastructure.',
  ],
  ecosystem:
    'The department connects students with a field tied to national milestones like the Rooppur Nuclear Power Plant, and with institutions such as the Bangladesh Atomic Energy Commission (BAEC), the Atomic Energy Research Establishment (AERE), and nuclear medicine and industrial facilities.',
}

export const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/news', label: 'News' },
  { to: '/articles', label: 'Articles' },
  { to: '/panel', label: 'Panel' },
  { to: '/alumni', label: 'Alumni' },
  { to: '/activities', label: 'Activities' },
  { to: '/resources', label: 'Resources' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
]
