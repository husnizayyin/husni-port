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
).replace(/\/$/, '');

export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/og-image.jpg`,
  width: 1983,
  height: 793,
  alt: 'Husni Zayyin Ansori — Software Engineer | Web, Mobile & Enterprise Systems',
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
      width: 1600,
      height: 900,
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

  const currentRole = experiences[0];
  const dynamicSkills = Array.from(
    new Set([
      ...techStack.map((item) => item.name),
      'System Architecture',
      'Technical SEO',
      'Full-Stack Engineering',
    ])
  );

  const cleanHandle = profile.handle.replace(/^@/, '').trim();
  const sameAsUrls = Array.from(
    new Set([
      ...profile.socials.map((s) => s.href),
      ...(cleanHandle
        ? [
            `https://www.instagram.com/${cleanHandle}/`,
            `https://www.tiktok.com/@${cleanHandle}`,
          ]
        : []),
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
          new Set([
            profile.shortName,
            'Husni Zayyin',
            cleanHandle,
            'husnizayn.com',
          ].filter(Boolean))
        ),
        description:
          profile.meta?.description ||
          `Official portfolio and engineering journal of ${profile.name} (${cleanHandle}), ${profile.role} based in ${profile.location}.`,
        inLanguage: ['en', 'id'],
        publisher: {
          '@id': `${SITE_URL}/#person`,
        },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: profile.name,
        alternateName: Array.from(
          new Set([
            profile.shortName,
            'Husni Zayyin',
            cleanHandle,
            profile.handle,
            profile.githubHandle,
          ].filter(Boolean))
        ),
        ...(cleanHandle ? { identifier: cleanHandle } : {}),
        jobTitle: profile.role,
        description: profile.heroSubheadline || profile.tagline,
        url: SITE_URL,
        image: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/husni-portrait-hd.jpg`,
          caption: `${profile.name} — ${profile.role}`,
        },
        email: `mailto:${profile.email}`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: city,
          addressRegion: city === 'Jakarta' ? 'DKI Jakarta' : city,
          addressCountry: country.toLowerCase().includes('indonesia') ? 'ID' : country,
        },
        ...(currentRole
          ? {
              worksFor: {
                '@type': 'Organization',
                name: currentRole.company,
              },
            }
          : {}),
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: profile.education.university,
        },
        knowsAbout: dynamicSkills,
        sameAs: sameAsUrls,
      },
    ],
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
        name: `Selected Engineering Case Studies — ${profile.name}`,
        itemListElement: caseStudies.map((cs, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'CreativeWork',
            name: cs.title,
            description: cs.meta?.description || cs.summary,
            url: `${SITE_URL}/#work`,
            creator: {
              '@id': `${SITE_URL}/#person`,
            },
            keywords: cs.tags.join(', '),
          },
        })),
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
        inLanguage:
          article.slug.startsWith('perjalanan-karir') ||
          article.slug.startsWith('dari-kubikel-wfo-ke-wfa') ||
          article.slug.startsWith('dari-wfo-ke-wfa')
            ? 'id'
            : 'en',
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
