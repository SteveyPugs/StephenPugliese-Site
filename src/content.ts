export const links = [
  { label: 'About', href: 'about/' },
  { label: 'Experience', href: 'experience/' },
  { label: 'Projects', href: 'projects/' },
  { label: 'Insights', href: 'insights/' },
  { label: 'Contact', href: 'contact/' },
];
export const experience = [
  {
    company: 'Priceline',
    role: 'Engineering Manager',
    date: 'June 2026 — Present',
    description:
      'Leading engineering across AI agent platforms, shaping context, distribution, and the capabilities that connect intelligent experiences to travelers.',
    tags: ['AI agents', 'Engineering strategy', 'Platform capabilities'],
    responsibilities: [
      'Guide the strategy and roadmap for agent context, including prompts and memory.',
      'Shape platform capabilities and distribution across conversational AI experiences.',
      'Lead people development, hiring, and cross-functional collaboration.',
    ],
  },
  {
    company: 'Nielsen',
    role: 'Engineering Manager',
    date: 'Through June 2026',
    description:
      'Led a team delivering software solutions, balancing technical execution with people leadership and cross-functional collaboration.',
    tags: ['Team leadership', 'Cloud infrastructure', 'Software engineering'],
    responsibilities: [
      'Supported the growth and development of engineers while aligning delivery with team priorities.',
      'Worked across front-end, back-end, and cloud infrastructure initiatives.',
      'Partnered with stakeholders on technical decisions and project execution.',
    ],
  },
];
export const projects = [
  {
    title: 'Fixy',
    category: 'Open-source library',
    description:
      'A Node.js package I created for parsing fixed-width text and files into structured data and generating fixed-width output from JavaScript objects. It supports configurable field widths, data types, and multi-level records.',
    tags: ['Node.js', 'JavaScript', 'npm', 'MIT'],
    href: 'https://github.com/SteveyPugs/fixy',
    live: 'https://www.npmjs.com/package/fixy',
    liveLabel: 'View on npm ↗',
    screenshot: '',
    alt: '',
    install: 'npm install fixy',
    preview: "fixy.parse({ map, options }, '21ABC\\n22DEF');\n\nfixy.unparse(map, rows);",
  },
  {
    title: 'Around the USA in 50 States',
    category: 'Family travel',
    description:
      'A personal project documenting my family’s journey to visit all 50 states. It tracks the places we’ve explored and the adventures still ahead, turning our shared travel goal into something we can revisit and share.',
    tags: ['React', 'Vite', 'Netlify'],
    href: 'https://github.com/SteveyPugs/aroundtheusin50states',
    live: 'https://aroundtheusin50states.com',
    screenshot: 'projects/around-usa.jpg',
    alt: 'Around the USA in 50 States website showing state flags and visit status',
  },
  {
    title: 'Personal website',
    category: 'Web development',
    description:
      'My professional home on the web, built with Astro and TypeScript to bring together my career, interests, and projects. Designed for speed, accessibility, and straightforward deployment.',
    tags: ['Astro', 'TypeScript', 'GitHub Pages'],
    href: 'https://github.com/SteveyPugs/StephenPugliese-Site',
    live: '',
    screenshot: 'projects/personal-site.jpg',
    alt: 'Personal portfolio homepage with Stephen Pugliese introduction and navy monogram',
  },
];
export const identity = [
  {
    title: 'The leader',
    description:
      'I care about developing people and creating an environment where engineering teams can do meaningful work, grow with confidence, and solve problems together.',
    symbol: '◎',
  },
  {
    title: 'The technologist',
    description:
      'I’ve always enjoyed building things and learning how they work. Today, that curiosity takes me into software architecture, AI agents, and new ways technology can help people.',
    symbol: '⌘',
  },
  {
    title: 'The person',
    description:
      'Beyond work, I’m a husband, father, traveler, and Scouting volunteer. Exploring new places with my family and giving back to my community are important parts of who I am.',
    symbol: '✳',
  },
];
export const focus = [
  {
    title: 'Engineering leadership',
    description:
      'Building teams, creating clarity, and connecting engineering strategy to meaningful outcomes.',
    symbol: '01',
  },
  {
    title: 'AI & agent platforms',
    description:
      'Exploring how intelligent agents, context, and platform capabilities shape better experiences.',
    symbol: '02',
  },
  {
    title: 'Software architecture',
    description:
      'Creating practical, maintainable systems with an emphasis on thoughtful technical decisions.',
    symbol: '03',
  },
];
