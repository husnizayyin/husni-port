import type {
  CmsArticle,
  CmsCareerEntry,
  CmsCaseStudy,
  CmsCategory,
  CmsProfile,
  CmsTag,
  CmsTechItem,
} from './cms-types';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://husnizayn.com'
)
  .replace(/^http:\/\//i, 'https://')
  .replace(/^https:\/\/www\./i, 'https://')
  .replace(/\/+$/, '');

export const INDONESIAN_ARTICLE_SLUGS = new Set<string>([
  'dari-wfo-ke-wfa-software-engineer-remote-singapore',
  'perjalanan-karir-software-engineer-dari-bandung-jakarta-hingga-singapura',
]);

export function getArticleLanguage(slug: string): 'id' | 'en' {
  if (
    INDONESIAN_ARTICLE_SLUGS.has(slug) ||
    slug.startsWith('perjalanan-karir') ||
    slug.startsWith('dari-kubikel-wfo-ke-wfa') ||
    slug.startsWith('dari-wfo-ke-wfa')
  ) {
    return 'id';
  }
  return 'en';
}

export interface SiteFaqItem {
  question: string;
  answer: string;
}

export const SITE_FAQS: SiteFaqItem[] = [
  {
    question:
      'What full-stack product and SaaS systems does Husni Zayyin Ansori architect?',
    answer:
      'Husni Zayyin Ansori is a Senior Full-Stack Software Engineer with 5+ years of experience shipping 15+ production systems—architecting scalable Next.js + Payload CMS v3 platforms on PostgreSQL, cross-platform Flutter enterprise ERP/HRIS apps, and custom Shopify apps (such as Cartivern) built with Remix, Checkout UI Extensions, and Shopify Functions in 3 to 6 weeks.',
  },
  {
    question:
      'Why does Next.js + Payload CMS v3 on PostgreSQL outperform separate headless backends?',
    answer:
      'Payload CMS v3 runs natively inside the Next.js App Router, giving Server Components direct Local API access to PostgreSQL with zero external HTTP round-trips, unified TypeScript types, and instant on-demand ISR revalidation—cutting latency, infrastructure overhead, and maintenance compared to decoupled SaaS CMS platforms.',
  },
  {
    question:
      'Are you available for full-time remote product engineering across Singapore (SGT), APAC, and EU time zones?',
    answer:
      'Yes. Based in Jakarta (WIB / UTC+7), Husni Zayyin Ansori collaborates daily with Singapore (SGT / UTC+8) and APAC product teams with near-complete workday overlap, plus afternoon/evening overlap for European (CET/GMT) remote engineering teams—available for full-time remote Senior Full-Stack roles as well as focused Next.js, Flutter, and custom Shopify builds.',
  },
];

export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/og-image.jpg`,
  width: 1200,
  height: 630,
  alt: 'Husni Zayyin Ansori | Senior Full-Stack Software Engineer',
};

export function toAbsoluteUrl(src: string): string {
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`;
}

/**
 * Safely serializes JSON-LD so `</script>` sequences cannot break out of a <script> tag.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function parseReadTimeIso(readTime?: string): string | undefined {
  if (!readTime) return undefined;
  const match = readTime.match(/(\d+)/);
  if (!match) return undefined;
  return `PT${match[1]}M`;
}

export function buildOgImageFromCms(
  metaImage?: { url: string; alt?: string; width?: number; height?: number },
  fallbackSrc?: string,
  fallbackAlt?: string
): { url: string; width: number; height: number; alt: string } {
  if (metaImage?.url) {
    return {
      url: toAbsoluteUrl(metaImage.url),
      width: metaImage.width || 1200,
      height: metaImage.height || 630,
      alt: metaImage.alt || fallbackAlt || DEFAULT_OG_IMAGE.alt,
    };
  }
  if (fallbackSrc) {
    return {
      url: toAbsoluteUrl(fallbackSrc),
      width: 1200,
      height: 630,
      alt: fallbackAlt || DEFAULT_OG_IMAGE.alt,
    };
  }
  return {
    ...DEFAULT_OG_IMAGE,
    alt: fallbackAlt || DEFAULT_OG_IMAGE.alt,
  };
}

export function buildPersonAndWebsiteJsonLd(
  profile: CmsProfile,
  techStack: CmsTechItem[],
  experiences: CmsCareerEntry[]
): Record<string, unknown> {
  const locationParts = profile.location.split(',').map((s) => s.trim());
  const city = locationParts[0] || 'Jakarta';
  const country = locationParts[1] || 'Indonesia';

  const coreSkills = [
    'Next.js',
    'TypeScript',
    'React',
    'Payload CMS',
    'PostgreSQL',
    'Flutter',
    'System Architecture',
    'Shopify App Development',
    'Shopify Checkout UI Extensions',
    'Enterprise ERP & HRIS Systems',
  ];

  const dynamicSkills = Array.from(
    new Set([
      ...coreSkills,
      ...techStack.map((item) => item.name),
      'Technical SEO',
      'Full-Stack Engineering',
    ])
  );

  const cleanHandle = profile.handle.replace(/^@/, '').trim();
  const sameAsUrls = Array.from(
    new Set([
      'https://github.com/husnizayyin',
      'https://www.linkedin.com/in/husnizayn/',
      ...profile.socials.map((s) => s.href),
    ])
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: profile.name,
        alternateName: Array.from(
          new Set(
            [
              'Husni',
              'Husnizayn',
              profile.shortName,
              'Husni Zayyin',
              cleanHandle,
              'husnizayn.com',
            ].filter(Boolean)
          )
        ),
        description:
          'Senior Full-Stack Software Engineer (5+ yrs) architecting scalable Next.js, Payload CMS v3, Flutter & custom Shopify systems for global remote product teams.',
        inLanguage: ['en', 'id'],
        publisher: {
          '@id': `${SITE_URL}/#person`,
        },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: 'Husni Zayyin Ansori',
        alternateName: ['Husni', 'Husnizayn'],
        ...(cleanHandle ? { identifier: cleanHandle } : {}),
        jobTitle: 'Senior Full-Stack Software Engineer',
        description:
          'Husni Zayyin Ansori is a Senior Full-Stack Software Engineer with 5+ years of experience shipping 15+ production web, mobile, and commerce systems—specializing in Next.js, TypeScript, Payload CMS v3, Flutter, PostgreSQL, and custom Shopify apps for global and Singapore teams.',
        url: SITE_URL,
        image: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/husni-portrait-hd.jpg`,
          caption: 'Husni Zayyin Ansori — Senior Full-Stack Software Engineer',
        },
        email: `mailto:${profile.email}`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: city,
          addressRegion: city === 'Jakarta' ? 'DKI Jakarta' : city,
          addressCountry: country.toLowerCase().includes('indonesia')
            ? 'ID'
            : country,
        },
        worksFor: {
          '@type': 'Organization',
          name: 'Archangel Digital Studios',
          address: {
            '@type': 'PostalAddress',
            addressCountry: 'SG',
          },
        },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'Universitas 17 Agustus 1945 Surabaya',
        },
        knowsAbout: dynamicSkills,
        sameAs: sameAsUrls,
        ...(experiences.length > 0
          ? {
              hasOccupation: {
                '@type': 'Occupation',
                name: 'Senior Full-Stack Software Engineer',
                occupationLocation: [
                  { '@type': 'Country', name: 'Singapore' },
                  { '@type': 'Country', name: 'Indonesia' },
                ],
              },
            }
          : {}),
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${SITE_URL}/#service`,
        name: 'Husni Zayyin Ansori — Custom Shopify App & Next.js Full-Stack Development',
        url: `${SITE_URL}/services/shopify-nextjs-developer`,
        description:
          'Custom Shopify app development (Remix, Checkout UI Extensions, Shopify Functions), enterprise Next.js + Payload CMS v3 platforms on PostgreSQL, and cross-platform Flutter ERP/HRIS systems.',
        provider: {
          '@id': `${SITE_URL}/#person`,
        },
        areaServed: ['Worldwide', 'Singapore', 'Indonesia', 'Malaysia'],
        serviceType: [
          'Custom Shopify App Development',
          'Shopify Checkout UI & Functions',
          'Next.js & Payload CMS v3 Development',
          'Flutter & Enterprise ERP/HRIS Engineering',
        ],
      },
    ],
  };
}

export function buildServicesFaqJsonLd(pageUrl: string): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: SITE_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildHomePageJsonLd(
  profile: CmsProfile,
  caseStudies: CmsCaseStudy[],
  articles: CmsArticle[]
): Record<string, unknown> {
  const featuredArticles = articles.filter((a) => a.featured).slice(0, 6);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        name:
          profile.meta?.title ||
          `${profile.name} — ${profile.role}`,
        description: profile.meta?.description || profile.heroSubheadline,
        mainEntity: {
          '@id': `${SITE_URL}/#person`,
        },
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
        hasPart: featuredArticles.map((article) => ({
          '@type': ['TechArticle', 'BlogPosting'],
          headline: article.title,
          description: article.meta?.description || article.excerpt,
          url: `${SITE_URL}/articles/${article.slug}`,
          datePublished: `${article.publishedIso}T08:00:00+07:00`,
          image: buildOgImageFromCms(
            article.meta?.image,
            article.heroImage?.src,
            article.heroImage?.alt || article.title
          ).url,
          author: {
            '@id': `${SITE_URL}/#person`,
          },
          articleSection: article.category,
        })),
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#case-studies`,
        name: `Selected Engineering Case Studies by ${profile.name}`,
        itemListElement: caseStudies.map((cs, idx) => {
          const metaDesc = cs.meta?.description?.trim();
          const hasTruncatedMeta =
            Boolean(metaDesc) &&
            (metaDesc!.endsWith('…') || metaDesc!.endsWith('...'));
          const cleanDescription =
            metaDesc && !hasTruncatedMeta ? metaDesc : cs.summary;
          const itemUrl = cs.id
            ? `${SITE_URL}/#work-${cs.id}`
            : `${SITE_URL}/#work-${idx + 1}`;

          return {
            '@type': 'ListItem',
            position: idx + 1,
            url: itemUrl,
            item: {
              '@type': 'CreativeWork',
              name: cs.title,
              description: cleanDescription,
              url: itemUrl,
              creator: {
                '@id': `${SITE_URL}/#person`,
              },
              keywords: cs.tags.join(', '),
            },
          };
        }),
      },
    ],
  };
}

export function buildArticlesIndexJsonLd(
  articles: CmsArticle[],
  profile: CmsProfile
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/articles#collection`,
        name: `Engineering Articles & Production Breakdowns — ${profile.name}`,
        url: `${SITE_URL}/articles`,
        description: `Technical articles and production architecture case studies written by ${profile.name}.`,
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
        author: {
          '@id': `${SITE_URL}/#person`,
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: articles.length,
          itemListElement: articles.map((article, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${SITE_URL}/articles/${article.slug}`,
            item: {
              '@type': ['TechArticle', 'BlogPosting'],
              headline: article.title,
              description: article.meta?.description || article.excerpt,
              url: `${SITE_URL}/articles/${article.slug}`,
              datePublished: `${article.publishedIso}T08:00:00+07:00`,
              image: buildOgImageFromCms(
                article.meta?.image,
                article.heroImage?.src,
                article.heroImage?.alt || article.title
              ).url,
              author: {
                '@id': `${SITE_URL}/#person`,
              },
              articleSection: article.category,
            },
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Articles',
            item: `${SITE_URL}/articles`,
          },
        ],
      },
    ],
  };
}

export function buildArticleDetailJsonLd(
  article: CmsArticle,
  profile: CmsProfile,
  bodyImageUrls: string[]
): Record<string, unknown> {
  const canonicalUrl = `${SITE_URL}/articles/${article.slug}`;
  const primaryImage = buildOgImageFromCms(
    article.meta?.image,
    article.heroImage?.src,
    article.heroImage?.alt || article.title
  );
  const schemaImages = Array.from(new Set([primaryImage.url, ...bodyImageUrls]));
  const timeRequired = parseReadTimeIso(article.readTime);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['TechArticle', 'BlogPosting'],
        '@id': `${canonicalUrl}#article`,
        headline: article.title,
        alternativeHeadline: article.subtitle,
        description: article.meta?.description || article.excerpt,
        image: schemaImages,
        datePublished: `${article.publishedIso}T08:00:00+07:00`,
        dateModified: article.updatedAt || `${article.publishedIso}T08:00:00+07:00`,
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: profile.name,
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: profile.name,
          url: SITE_URL,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
        keywords: article.tags.join(', '),
        articleSection: article.category,
        about: article.tags.slice(0, 6).map((tag) => ({
          '@type': 'Thing',
          name: tag,
        })),
        proficiencyLevel: 'Expert',
        ...(timeRequired ? { timeRequired } : {}),
        inLanguage: getArticleLanguage(article.slug),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Articles',
            item: `${SITE_URL}/articles`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: article.title,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };
}

export function buildTaxonomyArchiveJsonLd(
  kind: 'tag' | 'category',
  term: CmsTag | CmsCategory,
  articles: CmsArticle[],
  profile: CmsProfile
): Record<string, unknown> {
  const pathPrefix = kind === 'tag' ? '/articles/tag' : '/articles/category';
  const canonicalUrl = `${SITE_URL}${pathPrefix}/${term.slug}`;
  const label = kind === 'tag' ? `Tag: ${term.name}` : term.name;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        name: term.meta?.title || `${term.name} — ${profile.name}`,
        url: canonicalUrl,
        description:
          term.meta?.description ||
          term.description ||
          `Engineering articles for ${term.name} by ${profile.name}.`,
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
        author: {
          '@id': `${SITE_URL}/#person`,
        },
        about: {
          '@type': 'Thing',
          name: term.name,
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: articles.length,
          itemListElement: articles.map((article, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${SITE_URL}/articles/${article.slug}`,
            item: {
              '@type': ['TechArticle', 'BlogPosting'],
              headline: article.title,
              description: article.meta?.description || article.excerpt,
              url: `${SITE_URL}/articles/${article.slug}`,
              datePublished: `${article.publishedIso}T08:00:00+07:00`,
              image: buildOgImageFromCms(
                article.meta?.image,
                article.heroImage?.src,
                article.heroImage?.alt || article.title
              ).url,
              author: {
                '@id': `${SITE_URL}/#person`,
              },
              articleSection: article.category,
            },
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Articles',
            item: `${SITE_URL}/articles`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: label,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };
}
