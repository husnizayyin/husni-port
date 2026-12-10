export const PROFILE = {
  name: 'Husni Zayyin Ansori',
  shortName: 'Husni Zayn',
  handle: '@husnizayn',
  githubHandle: 'husnizayyin',
  role: 'Software Engineer',
  tagline: 'Web, Mobile & Enterprise Systems',
  location: 'Jakarta, Indonesia',
  timezone: 'WIB',
  availability: 'Open to Remote & Full-Time Roles',
  email: 'husni.zayyin98@gmail.com',
  cvUrl: '/cv/CV-Husni-Zayyin-Ansori.pdf',
  heroHeadline:
    'Software engineered for real operations—from consumer storefronts to internal ERP.',
  heroSubheadline:
    '5+ years shipping production Next.js platforms, Flutter & React Native apps, and Laravel/PostgreSQL back-office systems for teams across Singapore and Indonesia.',
  education: {
    university: 'Universitas 17 Agustus 1945 Surabaya',
    degree: 'Bachelor of Informatics Engineering',
    gpa: '3.31 / 4.00',
    thesis:
      'Final Project: Developed an integrated Warehouse Management System (WMS) and Courier Management System.',
  },
  ledger: [
    {
      label: 'Currently',
      value: 'Archangel Digital (SG)',
      detail: 'Remote Software Engineer · Web, Mobile & Shopify',
    },
    {
      label: 'Production Track',
      value: '15 Live Systems',
      detail: 'Portals, mobile apps, POS/ERP & mining HRIS',
    },
    {
      label: 'Open Source',
      value: '3,766+ Commits',
      detail: '27+ public repositories on GitHub',
    },
  ],
  socials: [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/husnizayn/',
    },
    {
      id: 'github',
      label: 'GitHub',
      href: 'https://github.com/husnizayyin',
    },
    {
      id: 'x',
      label: 'X (Twitter)',
      href: 'https://x.com/husnizayn',
    },
  ],
} as const;

export const NAV_ITEMS = [
  { id: 'about', label: 'About Me' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'articles', label: 'Articles' },
  { id: 'contact', label: 'Contact' },
] as const;
