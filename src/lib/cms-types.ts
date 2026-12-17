export interface LexicalNode {
  type: string;
  tag?: string;
  text?: string;
  format?: number | string;
  listType?: 'bullet' | 'number' | 'check';
  children?: LexicalNode[];
  fields?: Record<string, unknown>;
  url?: string;
  newTab?: boolean;
  [key: string]: unknown;
}

export interface LexicalContent {
  root: {
    type: string;
    children: LexicalNode[];
    direction?: 'ltr' | 'rtl' | null;
    format?: string;
    indent?: number;
    version?: number;
  };
}

export interface CmsSeoMeta {
  title?: string;
  description?: string;
  image?: {
    url: string;
    alt?: string;
    width?: number;
    height?: number;
  };
}

export interface CmsTag {
  id: number;
  name: string;
  slug: string;
  description?: string;
  meta?: CmsSeoMeta;
}

export interface CmsCategory {
  id: number;
  name: string;
  slug: string;
  order: number;
  description?: string;
  meta?: CmsSeoMeta;
}

export interface CmsArticleImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface ChatArticlePreview {
  slug: string;
  title: string;
  url: string;
  image?: string;
  imageAlt?: string;
  category?: string;
  readTime?: string;
}

export interface CmsArticle {
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  category: string;
  categoryObj?: CmsCategory;
  publishedAt: string;
  publishedIso: string;
  updatedAt?: string;
  readTime: string;
  featured: boolean;
  accent: string;
  liveUrl?: string;
  liveDomain?: string;
  liveCtaLabel?: string;
  repoName?: string;
  repoUrl?: string;
  heroImage?: CmsArticleImage;
  tags: string[];
  tagItems: CmsTag[];
  keyTakeaways: string[];
  content: LexicalContent;
  meta?: CmsSeoMeta;
}

export interface CmsCaseStudy {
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
  deliverables: {
    name: string;
    stack: string;
    detail: string;
    url?: string;
    linkType?: 'web' | 'play';
  }[];
  coverImage?: {
    url: string;
    alt?: string;
  };
  gallery?: {
    url: string;
    label: string;
    caption?: string;
    alt?: string;
  }[];
  tags: string[];
  meta?: CmsSeoMeta;
}

export interface CmsCareerEntry {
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

export type CmsTechCategory =
  | 'all'
  | 'frontend'
  | 'mobile'
  | 'backend'
  | 'database'
  | 'platform'
  | 'tools';

export interface CmsTechItem {
  name: string;
  category: Exclude<CmsTechCategory, 'all'>;
  color: string;
  role: string;
  iconKey: string;
}

export const CMS_TECH_CATEGORIES: { id: CmsTechCategory; label: string }[] = [
  { id: 'all', label: 'All Stack' },
  { id: 'frontend', label: 'Frontend & 3D' },
  { id: 'mobile', label: 'Mobile Core' },
  { id: 'backend', label: 'Backend & APIs' },
  { id: 'database', label: 'Data & Storage' },
  { id: 'platform', label: 'Commerce & CMS' },
  { id: 'tools', label: 'Cloud & DevOps' },
];

export interface CmsRepositoryItem {
  name: string;
  description: string;
  language: string;
  category: 'Mobile' | 'Frontend' | 'Backend' | 'AI & Python';
  stars: number;
  forks: number;
  topics: string[];
  html_url: string;
  homepage?: string;
  updated_at: string;
}

export interface CmsProfile {
  name: string;
  shortName: string;
  handle: string;
  githubHandle: string;
  role: string;
  tagline: string;
  location: string;
  timezone: string;
  availability: string;
  email: string;
  cvUrl: string;
  heroHeadline: string;
  heroSubheadline: string;
  education: {
    university: string;
    degree: string;
    gpa: string;
    thesis: string;
  };
  ledger: {
    label: string;
    value: string;
    detail: string;
  }[];
  socials: {
    id: 'linkedin' | 'github' | 'x';
    label: string;
    href: string;
  }[];
  fallbackContributionTotals: Record<string, number>;
  meta?: CmsSeoMeta;
}
