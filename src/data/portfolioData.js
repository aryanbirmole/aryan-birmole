export const PROFILE = {
  name: 'ARYAN BIRMOLE',
  role: 'Web Developer, B.Sc. IT',
  location: 'Mumbai, India',
  summary:
    'Second Year B.Sc. IT student at Jai Hind College, building responsive web applications with a focus on clean architecture and intuitive user experiences.',
  email: 'aryanbirmole@gmail.com',
  github: 'https://github.com/aryanbirmole',
  linkedin: 'https://www.linkedin.com/in/aryan-birmole-6230612b4/',
  heroImage: null,
}

export const NAV_LINKS = [
  { label: 'WORK', href: '#work' },
  { label: 'EXPERIENCE', href: '#experience' },
  { label: 'SKILLS', href: '#skills' },
  { label: 'CONTACT', href: '#contact' },
]

export const EXPERIENCE = [
  {
    id: 'prodigy-intern',
    period: 'NOV 2026',
    title: 'Web Developer Intern',
    org: 'Prodigy InfoTech',
    detail:
      'Built responsive web projects with HTML, CSS, and JavaScript, alongside full-stack web applications.',
    accent: '#E11D48',
  },
  {
    id: 'jai-hind-bsc',
    period: 'SECOND YEAR',
    title: 'B.Sc. in Information Technology',
    org: 'Jai Hind College, Mumbai',
    detail:
      'Studying Information Technology subjects including software design, database systems, computer networking, and web development fundamentals.',
    accent: '#FACC15',
  },
]

export const COURSEWORK_AND_FOCUS = {
  coursework: [
    'Software Design',
    'Database Systems',
    'Computer Networking',
    'Web Development Fundamentals',
  ],
  exploring: [
    'Full-Stack Architecture',
    'REST API Security',
    'Web Development & Career Opportunities',
  ],
}

export const SKILL_GROUPS = [
  {
    category: 'FRONTEND & UI',
    items: [
      'React (Vite)',
      'JavaScript',
      'HTML5 & Semantic Markup',
      'CSS3, Flexbox, Grid',
      'Tailwind CSS',
      'Responsive Layouts & Media Queries',
      'DOM & State Logic',
    ],
  },
  {
    category: 'BACKEND & DATABASE',
    items: [
      'Node.js',
      'Express.js',
      'REST APIs',
      'MySQL',
      'JWT Authentication',
    ],
  },
  {
    category: 'DEPLOYMENT & TOOLS',
    items: [
      'Vercel & Render',
      'Git & GitHub',
      'Chrome DevTools',
      'VS Code',
      'Cross-Browser Testing',
    ],
  },
]

export const PROJECTS = [
  {
    id: 'easeacad',
    title: 'EASEACAD',
    subtitle: 'Smart Study Planner & Notes System',
    role: 'Full-Stack Web App',
    year: '2026',
    stack: ['MYSQL', 'NODE.JS', 'EXPRESS', 'REACT', 'JWT'],
    summary:
      'A full-stack centralized academic workspace that ties notes, tasks, and deadlines together by subject—eliminating the need to juggle multiple apps.',
    highlights: [
      'Subject-first dashboard surfacing overdue tasks, upcoming deadlines, and weekly workload',
      'Unified search across subjects, notes, tasks, and dates with link-based resource attachments',
      'JWT-authenticated Express API deployed on Render, React frontend on Vercel, and MySQL on Aiven',
    ],
    liveUrl: 'https://easeacad.vercel.app',
    frontendRepoUrl: 'https://github.com/aryanbirmole/easeacad',
    backendRepoUrl: 'https://github.com/aryanbirmole/easeacad-backend',
    repoUrl: null,
    accent: '#E11D48',
    image: '/images/easeacad.png',
    previewFit: 'cover',
    imageWidth: 1917,
    imageHeight: 902,
    caseStudy: {
      overview:
        'Most academic productivity apps treat notes, tasks, and reminders as unrelated—even though in college they all belong to the same course. EaseAcad organizes every module around subjects so academic life stays in a single place.',
      architecture: [
        { layer: 'FRONTEND', tech: 'React (Vite)', host: 'Vercel' },
        { layer: 'API & AUTH', tech: 'Node.js / Express + JWT', host: 'Render' },
        { layer: 'DATABASE', tech: 'MySQL', host: 'Aiven' },
      ],
      modulesShipped: [
        'JWT Authentication & Protected Routes',
        'Subject-Linked Notes & Tasks',
        'Important Deadlines & Weekly Dashboard',
        'Lightweight Link-Based Resource Attachments (PDFs, Videos, Links)',
      ],
      intentionalScope:
        'Focused on getting a student’s daily planning and workflow right first—intentionally deferring multi-account note sharing, heavy file uploads, attendance tracking, and native mobile builds.',
    },
  },
  {
    id: 'studio-nord',
    title: 'STUDIO NORD',
    subtitle: 'Editorial Multi-Page Storefront (PRODIGY_WD_01)',
    role: 'Prodigy InfoTech Intern',
    year: '2026',
    stack: ['HTML5', 'CSS3', 'JAVASCRIPT'],
    summary:
      'A minimalist multi-page showcase for crafted home goods featuring a sticky navigation bar that switches color schemes when scrolling past 40px.',
    highlights: [
      'Scroll-threshold sticky header switching color schemes past 40px',
      'Multi-page responsive layout built from scratch with Flexbox and CSS Grid',
    ],
    liveUrl: 'https://abprodigywd01.vercel.app/',
    repoUrl: 'https://github.com/aryanbirmole/PRODIGY_WD_01',
    accent: '#FACC15',
    image: '/images/studio-nord.png',
    previewFit: 'contain',
    imageWidth: 1024,
    imageHeight: 491,
    caseStudy: {
      overview:
        'Built a static editorial multi-page showcase for crafted home goods using semantic HTML5, responsive CSS Grid/Flexbox, and scroll-reactive JavaScript navigation without external UI frameworks.',
      architecture: [
        { layer: 'MARKUP', tech: 'Semantic HTML5 Pages', host: 'Vercel' },
        { layer: 'LAYOUT', tech: 'CSS3 Flexbox & Grid', host: 'Static Assets' },
        { layer: 'INTERACTIVITY', tech: 'Vanilla JavaScript Scroll Logic', host: 'Client' },
      ],
      modulesShipped: [
        'Sticky 40px Scroll-Threshold Color-Switching Navbar',
        'Multi-Page Collection, Philosophy & Contact Views',
        'Responsive Product Grid with Zero External Frameworks',
      ],
      intentionalScope:
        'Scoped strictly to static responsive layout and navigation behavior using vanilla HTML, CSS, and JavaScript—without backend checkout or CMS tooling.',
    },
  },
  {
    id: 'prodigy-wd-03',
    title: 'TIC-TAC-TOE',
    subtitle: 'Interactive Grid Game & CPU Mode (PRODIGY_WD_03)',
    role: 'Prodigy InfoTech Intern',
    year: '2026',
    stack: ['JAVASCRIPT', 'DOM', 'CSS GRID'],
    summary:
      'An interactive 3×3 grid game supporting local 2-player and vs. Computer modes with deterministic win/draw detection, score tracking, and an automated restart timer.',
    highlights: [
      'Dual game modes: Local 2-Player and vs. Computer opponent',
      'Win/draw state evaluation with persistent Ties & Total Games counters',
      'Automated post-round restart timer using JavaScript timing functions',
    ],
    liveUrl: 'https://abprodigywd03.vercel.app/',
    repoUrl: 'https://github.com/aryanbirmole/PRODIGY_WD_03',
    accent: '#E11D48',
    image: '/images/tic-tac-toe.png',
    previewFit: 'contain',
    imageWidth: 1024,
    imageHeight: 488,
    caseStudy: {
      overview:
        'Implemented clean game-state management for a dual-mode 3×3 grid game in vanilla JavaScript, pairing deterministic win/draw matrix evaluation with automatic round reset timers and persistent session counters.',
      architecture: [
        { layer: 'VIEW LAYER', tech: 'HTML5 + CSS Grid Board', host: 'Vercel' },
        { layer: 'GAME ENGINE', tech: 'Deterministic State Evaluation', host: 'Client' },
        { layer: 'STATE & TIMING', tech: 'DOM Counters & Auto-Reset Timers', host: 'Client' },
      ],
      modulesShipped: [
        'Local 2-Player & vs. Computer Mode Switcher',
        'Win/Draw Detection with Live Ties & Total Games Counters',
        'Automated Post-Round Board Reset via JS Timing Functions',
      ],
      intentionalScope:
        'Focused on pure client-side DOM manipulation and bug-free turn/reset edge cases without external state libraries or multiplayer networking.',
    },
  },
]
