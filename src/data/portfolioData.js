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
      'React 19 (Vite)',
      'Framer Motion',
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
      'Express 5',
      'REST APIs',
      'MySQL / TiDB Cloud',
      'JWT & bcrypt Auth',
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
    subtitle: 'Academic Workspace & Study Planner',
    role: 'Full-Stack Web App',
    year: '2026',
    stack: ['REACT 19', 'FRAMER MOTION', 'EXPRESS 5', 'MYSQL', 'TIDB CLOUD', 'JWT'],
    summary:
      'A course-first academic workspace combining a 4-zone Bento dashboard, 7-day & exam radars, markdown-ready notes, optimistic tasks, global ⌘K search, and a 25/5 focus timer.',
    highlights: [
      'Single-frame Bento overview pairing a 7-Day Week Radar, Exam & Overdue Radar, Pinned Notes, Quick-Add Task bar, and 25/5 Pomodoro timer',
      'Scoped course workspaces with Write/Preview notes, deterministic 7-color #tags, print export CSS, optimistic task toggles, and monthly calendar aggregation',
      'React 19, Router 7 & Framer Motion on Vercel paired with Express 5 JWT/bcrypt API on Render and TiDB Cloud serverless MySQL (TLS 1.2 + retry pooling)',
    ],
    liveUrl: 'https://easeacad.vercel.app',
    frontendRepoUrl: 'https://github.com/aryanbirmole/easeacad',
    backendRepoUrl: 'https://github.com/aryanbirmole/easeacad-backend',
    repoUrl: null,
    accent: '#E11D48',
    image: '/images/easeacad.jpg',
    previewFit: 'cover',
    imageWidth: 1600,
    imageHeight: 900,
    caseStudy: {
      overview:
        'Built EaseAcad v2 around a single-frame academic workspace rather than scattered stat cards. A split Navbar (⌘K command palette, breadcrumbs, account menu) and Sidebar (Overview, Courses, All Tasks, Calendar, Quick Jump, 25/5 Pomodoro timer) tie courses, formatted notes, tasks, and exam schedules into one cohesive full-stack workflow with real JWT authentication.',
      architecture: [
        { layer: 'FRONTEND', tech: 'React 19, Router 7, Framer Motion', host: 'Vercel' },
        { layer: 'API & AUTH', tech: 'Node.js, Express 5, JWT + bcrypt', host: 'Render' },
        { layer: 'DATABASE', tech: 'MySQL 8.0 via mysql2 (TLS 1.2)', host: 'TiDB Cloud' },
      ],
      modulesShipped: [
        'Hybrid Shell with ⌘K Command Palette & 25/5 SVG Focus Timer',
        '4-Zone Bento Overview (Week & Exam Radars, Quick-Add, Pinned Notes)',
        'Course Workspaces, Write/Preview Tagged Notes & Monthly Calendar',
        'Session-Gated Choreography, Custom 404 & TiDB Cloud Retry Pool',
      ],
      intentionalScope:
        'Scoped intentionally to single-student academic clarity—deferring collaborative note sharing, binary file/PDF server uploads (using lightweight URL attachments with domain favicons instead), attendance/GPA calculators, and native mobile or .ics calendar sync.',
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
    image: '/images/studio-nord.jpg',
    previewFit: 'cover',
    imageWidth: 1600,
    imageHeight: 900,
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
    previewFit: 'cover',
    imageWidth: 1600,
    imageHeight: 900,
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
