export interface CaseStudy {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  client: string;
  location: string;
  period: string;
  role: string;
  accent: string;
  productsCount: number;
  heroMetric: string;
  heroMetricLabel: string;
  summary: string;
  challenge: string;
  architecture: string[];
  outcomes: { value: string; label: string }[];
  deliverables: { name: string; stack: string; detail: string; url?: string; linkType?: 'web' | 'play' }[];
  tags: string[];
}

export interface CareerEntry {
  company: string;
  location: string;
  workMode: string;
  role: string;
  period: string;
  accent: string;
  headline: string;
  description: string;
  highlights: string[];
  stack: string[];
  metrics: { value: string; label: string }[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'archangel-global-platforms',
    index: '01',
    title: 'Web Portals, Mobile App & E-Commerce',
    subtitle: 'Next.js web portals, Flutter mobile app, and custom Shopify & Wix storefronts',
    client: 'Archangel Digital Studios Singapore',
    location: 'Singapore (Remote)',
    period: 'Oct 2025 – Present',
    role: 'Software Engineer',
    accent: '#FF5C1A',
    productsCount: 6,
    heroMetric: '6 Products',
    heroMetricLabel: 'Shipped to Production',
    summary:
      'Shipped six web, mobile, and e-commerce products for clients in Singapore—covering media portals, a community app, restaurant storefronts, and an online course platform.',
    challenge:
      'Multiple client teams needed custom web portals, a cross-platform mobile app, and tailored e-commerce checkouts delivered on tight schedules with clean backend integrations.',
    architecture: [
      'Built the Parent Guide and SGAT Temple web portals with Next.js, React, and PostgreSQL using server-side rendering.',
      'Built the SGAT Mobile App in Flutter (BLoC and GetX) for iOS and Android community members.',
      'Customized Shopify Liquid themes for Tora Tora Tora Resto and Delish, and built course enrollment flows in Wix Studio Velo for Jiang Education.',
    ],
    outcomes: [
      { value: '6 Products', label: 'Shipped to production' },
      { value: 'Web & Mobile', label: 'Next.js + Flutter' },
      { value: 'SG & Global', label: 'Multi-client delivery' },
    ],
    deliverables: [
      { name: 'Parent Guide', stack: 'Next.js · PostgreSQL', detail: 'Family media and community web portal', url: 'https://parentguide.sg/', linkType: 'web' },
      { name: 'SGAT Temple', stack: 'Next.js · PostgreSQL', detail: 'Community web portal and event management', url: 'https://sgat-ten.vercel.app/homepage', linkType: 'web' },
      { name: 'SGAT Mobile App', stack: 'Flutter · BLoC & GetX', detail: 'iOS and Android community member app' },
      { name: 'Tora Tora Tora Resto', stack: 'Shopify Liquid', detail: 'Restaurant ordering and reservation storefront', url: 'https://delivery.toratoratora.sg/', linkType: 'web' },
      { name: 'Delish Storefront', stack: 'Shopify Liquid', detail: 'F&B online store and custom checkout', url: 'https://delish.sg/', linkType: 'web' },
      { name: 'Jiang Education', stack: 'Wix Studio Velo', detail: 'Course scheduling and student enrollment portal', url: 'https://enrolment.jiang.edu.sg/', linkType: 'web' },
    ],
    tags: ['Next.js', 'React', 'Flutter', 'PostgreSQL', 'Shopify Liquid', 'Wix Velo'],
  },
  {
    id: 'anyar-retail-ecosystem',
    index: '02',
    title: 'Multi-Branch Retail ERP, POS & Loyalty Apps',
    subtitle: 'Staff attendance app, two customer loyalty apps, and a central POS backoffice',
    client: 'PT Anyar Retail Indonesia',
    location: 'Bandung, Indonesia',
    period: 'May 2022 – Aug 2025',
    role: 'Mobile Developer',
    accent: '#3FA98A',
    productsCount: 4,
    heroMetric: '4 Products',
    heroMetricLabel: 'Shipped to Production',
    summary:
      'Built and maintained four applications for multi-branch retail stores: staff attendance, two customer loyalty apps on Google Play, and a central POS backoffice.',
    challenge:
      'Retail branches needed reliable mobile apps for daily staff attendance and customer loyalty points, synced directly with the central ERP and POS databases.',
    architecture: [
      'Built and led the Daily A Team Flutter app for branch staff schedules, attendance, and store operations.',
      'Built and maintained the Triwarna Member and RKM Member apps in React Native for digital member cards, points, and catalogs.',
      'Connected the mobile clients to Daily Enterprise (React, Laravel, MS SQL Server, and MySQL) for live store data sync.',
    ],
    outcomes: [
      { value: '4 Products', label: 'Shipped to production' },
      { value: '3+ Years', label: 'Production maintenance' },
      { value: 'Multi-Store', label: 'Retail ERP & POS sync' },
    ],
    deliverables: [
      { name: 'Daily A Team App', stack: 'Flutter · Dart', detail: 'Staff attendance, shift schedules, and store operations', url: 'https://play.google.com/store/apps/details?id=id.co.anyargroup.hris', linkType: 'play' },
      { name: 'Triwarna Member App', stack: 'React Native', detail: 'Customer loyalty app with digital cards and points', url: 'https://play.google.com/store/apps/details?id=id.co.triwarna.member', linkType: 'play' },
      { name: 'RKM Member App', stack: 'React Native', detail: 'Retail membership rewards and product catalog', url: 'https://play.google.com/store/apps/details?id=id.co.rkm.member', linkType: 'play' },
      { name: 'Daily Enterprise ERP', stack: 'React · Laravel · MS SQL', detail: 'Central retail ERP and multi-store POS dashboard' },
    ],
    tags: ['Flutter', 'React Native', 'React.js', 'Laravel', 'MS SQL Server', 'MySQL'],
  },
  {
    id: 'stars-mining-hris',
    index: '03',
    title: 'Mining HRIS & Automated Payroll',
    subtitle: 'Facial-recognition attendance paired with shift-based payroll and reporting APIs',
    client: 'PT Stars Global Resources Indonesia',
    location: 'Jakarta, Indonesia',
    period: 'Aug 2025 – Oct 2025',
    role: 'Full Stack Developer',
    accent: '#7B6CF6',
    productsCount: 2,
    heroMetric: '2 Products',
    heroMetricLabel: 'Shipped to Production',
    summary:
      'Built two internal systems for mining operations: facial-recognition attendance tracking and automated shift-based payroll, cutting monthly processing effort by 30%.',
    challenge:
      'Manual attendance checks and complex mining shift rules slowed down monthly payroll runs and management reporting.',
    architecture: [
      'Built an automated payroll engine in Laravel and PostgreSQL tailored to mining shift rules, reducing manual processing effort by 30%.',
      'Integrated facial-recognition attendance tracking to verify site check-ins without manual spreadsheets.',
      'Built REST APIs for workforce and payroll reporting used by HR and finance teams.',
    ],
    outcomes: [
      { value: '2 Products', label: 'Shipped to production' },
      { value: '30% Faster', label: 'Payroll processing' },
      { value: 'REST APIs', label: 'HR & finance reporting' },
    ],
    deliverables: [
      { name: 'Biometric Attendance HRIS', stack: 'Laravel · Facial Recognition', detail: 'Facial-recognition check-ins and attendance records' },
      { name: 'Automated Payroll System', stack: 'Laravel · PostgreSQL', detail: 'Mining shift rules, tax calculation, and payroll reports' },
    ],
    tags: ['Laravel', 'PHP', 'PostgreSQL', 'Facial Recognition', 'RESTful APIs'],
  },
  {
    id: 'logistics-wms-mobility',
    index: '04',
    title: 'Warehouse Management & Android E-Ticketing',
    subtitle: 'Parcel warehouse and courier system alongside native Kotlin bus-booking apps',
    client: 'PT HS Budiman & PT Media Baru Digital',
    location: 'Tasikmalaya & Jakarta',
    period: '2019 – 2020',
    role: 'Full Stack & Mobile Developer',
    accent: '#F59E0B',
    productsCount: 3,
    heroMetric: '3 Products',
    heroMetricLabel: 'Shipped to Production',
    summary:
      'Delivered a web-based warehouse and courier management system alongside two native Kotlin Android apps for intercity bus ticketing.',
    challenge:
      'Logistics depots and bus operators needed parcel tracking and mobile ticket booking connected to live seat availability.',
    architecture: [
      'Built a Warehouse Management System (WMS) and courier dispatch portal in Laravel and MySQL at PT HS Budiman.',
      'Connected REST APIs to mobile e-ticketing apps and wrote Functional Specification Documents (FSD) and operational SOPs.',
      'Built the native Kotlin Android Bosbis Ticket App at PT Media Baru Digital with seat selection across screen sizes.',
    ],
    outcomes: [
      { value: '3 Products', label: 'Shipped to production' },
      { value: 'WMS + App', label: 'Logistics & e-ticketing' },
      { value: 'Kotlin SDK', label: 'Native Android UI' },
    ],
    deliverables: [
      { name: 'Warehouse & Courier WMS', stack: 'Laravel · MySQL', detail: 'Parcel tracking, warehouse inventory, and courier dispatch' },
      { name: 'Fleet E-Ticketing App', stack: 'Kotlin · REST API', detail: 'Mobile passenger ticket booking and API integration' },
      { name: 'Bosbis Ticket App', stack: 'Kotlin · Android SDK', detail: 'Native Android intercity bus booking and seat selection' },
    ],
    tags: ['Kotlin', 'Android SDK', 'Laravel', 'MySQL', 'RESTful APIs'],
  },
];

/**
 * Work experience aligned directly with Husni Zayyin Ansori's LinkedIn & official CV.
 */
export const CAREER_TIMELINE: CareerEntry[] = [
  {
    company: 'Archangel Digital Studios Singapore',
    location: 'Singapore',
    workMode: 'Remote · Full-Time',
    role: 'Software Engineer',
    period: 'Oct 2025 – Present',
    accent: '#FF5C1A',
    headline: 'Full-Stack Engineering, Cross-Platform Flutter & Custom Shopify/Wix Platforms',
    description:
      'Developing end-to-end web and mobile applications using Next.js, React, PostgreSQL, and Flutter, while extending Shopify (Liquid) and Wix Studio (Velo) for enterprise and international clients.',
    highlights: [
      'Full-Stack Engineering: Developing end-to-end applications using Next.js, React, and PostgreSQL, focusing on clean system integration and reliable API structures.',
      'Cross-Platform Mobile Development: Building and maintaining high-performance mobile apps using Flutter (BLoC & GetX), ensuring a native-like experience across iOS and Android.',
      'Advanced Platform Integration: Extending the capabilities of Shopify (Liquid) and Wix Studio (Velo) through custom-coded solutions with rapid time-to-market.',
      'System Architecture: Engineering complex software ecosystems, including multi-store retail systems, WMS, and POS components.',
      'Linux & Infrastructure: Leveraging Linux environments, headless CLI tools, and kernel-level performance tuning for efficient development and production workflows.',
    ],
    stack: ['Next.js', 'React', 'Flutter', 'PostgreSQL', 'Shopify Liquid', 'Wix Studio Velo', 'Linux CLI'],
    metrics: [
      { value: '6 Products', label: 'Launched live' },
      { value: 'Full-Stack', label: 'Web & Mobile' },
    ],
  },
  {
    company: 'PT Stars Global Resources Indonesia',
    location: 'Jakarta, Indonesia',
    workMode: 'On-Site · Full-Time',
    role: 'Full Stack Developer',
    period: 'Aug 2025 – Oct 2025',
    accent: '#7B6CF6',
    headline: 'Automated Mining Payroll System & Facial Recognition Attendance',
    description:
      'Contributed to PT Stars Global Resources Indonesia in Jakarta by building automated payroll and biometric employee attendance solutions for the mining industry.',
    highlights: [
      'Developed an automated payroll system for the mining industry, enhancing operational efficiency by 30%.',
      'Integrated facial recognition attendance tracking to streamline employee management processes.',
      'Created RESTful APIs for comprehensive reporting, improving data accessibility and management decision-making.',
    ],
    stack: ['Laravel', 'PHP', 'PostgreSQL', 'Facial Recognition', 'RESTful APIs'],
    metrics: [
      { value: '2 Products', label: 'Launched live' },
      { value: '+30%', label: 'Efficiency gain' },
    ],
  },
  {
    company: 'PT Anyar Retail Indonesia',
    location: 'Bandung, Indonesia',
    workMode: 'Full-Time',
    role: 'Mobile Developer',
    period: 'May 2022 – Aug 2025',
    accent: '#3FA98A',
    headline: 'High-Performance Flutter & React Native Retail Mobile Applications',
    description:
      'Developed and led high-performance mobile application projects for multi-branch retail operations and customer loyalty ecosystems.',
    highlights: [
      'Architected and maintained the Daily A Team Flutter app powering attendance, shift schedules, and store ops across branches.',
      'Built and shipped Triwarna Member and RKM Member apps in React Native with digital member cards, loyalty points, and store catalogs on Google Play.',
      'Integrated mobile clients with Daily Enterprise (React, Laravel, MS SQL Server & MySQL) for real-time POS and inventory synchronization.',
    ],
    stack: ['Flutter', 'Dart', 'React Native', 'React.js', 'Laravel', 'MS SQL Server', 'MySQL'],
    metrics: [
      { value: '4 Products', label: 'Launched live' },
      { value: '3.3 Years', label: 'Experience' },
    ],
  },
  {
    company: 'PT HS Budiman',
    location: 'Tasikmalaya, Indonesia',
    workMode: 'Internship',
    role: 'Full Stack Developer',
    period: 'Jul 2020 – Dec 2020',
    accent: '#F59E0B',
    headline: 'Warehouse Management System (WMS), Courier System & E-Ticketing API',
    description:
      'Developed warehouse and courier logistics platforms while integrating backend APIs for mobile passenger e-ticketing.',
    highlights: [
      'Developed an integrated Warehouse Management System (WMS) and Courier Management System.',
      'Helped integrate backend REST APIs with mobile applications (E-Ticketing).',
      'Assisted in creating new Standard Operating Procedures (SOP) for operational teams.',
      'Authored Functional Specification Documents (FSD) and final university engineering reports.',
    ],
    stack: ['Laravel', 'PHP', 'Kotlin', 'MySQL', 'RESTful APIs'],
    metrics: [
      { value: '2 Products', label: 'WMS & Ticketing' },
      { value: 'FSD & SOP', label: 'Documentation' },
    ],
  },
  {
    company: 'PT Media Baru Digital',
    location: 'Jakarta, Indonesia',
    workMode: 'Internship',
    role: 'Mobile Developer',
    period: 'Jul 2019 – Dec 2019',
    accent: '#EC4899',
    headline: 'Native Kotlin Android Application Development',
    description:
      'Developed native Android mobile applications using Kotlin with responsive layouts and reliable API integration.',
    highlights: [
      'Built the native Kotlin Android Bosbis intercity bus ticketing app with live route lookup and interactive seat selection.',
      'Integrated RESTful booking and payment APIs with reliable error handling across unstable mobile networks.',
    ],
    stack: ['Kotlin', 'Android SDK', 'Java', 'RESTful APIs'],
    metrics: [
      { value: '1 Product', label: 'Bosbis App' },
      { value: 'Kotlin', label: 'Android Native' },
    ],
  },
];
