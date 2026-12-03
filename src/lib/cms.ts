import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import configPromise from '@payload-config';
import type {
  Article as PayloadArticle,
  CaseStudy as PayloadCaseStudy,
  Experience as PayloadExperience,
  Media as PayloadMedia,
  Repository as PayloadRepository,
  SiteProfile as PayloadSiteProfile,
  TechStack as PayloadTechStack,
} from '@/payload-types';
import type {
  CmsArticle,
  CmsArticleImage,
  CmsCareerEntry,
  CmsCaseStudy,
  CmsProfile,
  CmsRepositoryItem,
  CmsSeoMeta,
  CmsTechItem,
  LexicalContent,
} from './cms-types';

async function getPayloadClient() {
  return getPayload({ config: configPromise });
}

function resolveMediaUrl(
  media: number | PayloadMedia | null | undefined,
  fallbackUrl?: string | null
): string | undefined {
  if (media && typeof media === 'object' && media.url) {
    return media.url;
  }
  return fallbackUrl || undefined;
}

function mapSeoMeta(
  meta:
    | {
        title?: string | null;
        description?: string | null;
        image?: number | PayloadMedia | null;
      }
    | null
    | undefined
): CmsSeoMeta | undefined {
  if (!meta) return undefined;
  const img =
    meta.image && typeof meta.image === 'object' && meta.image.url
      ? {
          url: meta.image.url,
          alt: meta.image.alt || undefined,
          width: meta.image.width ?? undefined,
          height: meta.image.height ?? undefined,
        }
      : undefined;

  if (!meta.title && !meta.description && !img) return undefined;
  return {
    title: meta.title || undefined,
    description: meta.description || undefined,
    image: img,
  };
}

function mapArticle(doc: PayloadArticle): CmsArticle {
  const heroSrc = resolveMediaUrl(doc.heroImage?.media, doc.heroImage?.url);
  const heroImage: CmsArticleImage | undefined = heroSrc
    ? {
        src: heroSrc,
        alt:
          doc.heroImage?.alt ||
          (doc.heroImage?.media && typeof doc.heroImage.media === 'object'
            ? doc.heroImage.media.alt
            : '') ||
          doc.title,
        caption: doc.heroImage?.caption || undefined,
      }
    : undefined;

  return {
    slug: doc.slug,
    title: doc.title,
    subtitle: doc.subtitle,
    excerpt: doc.excerpt,
    category: doc.category,
    publishedAt: doc.publishedAt,
    publishedIso: doc.publishedIso,
    updatedAt: doc.updatedAt || undefined,
    readTime: doc.readTime,
    featured: Boolean(doc.featured),
    accent: doc.accent,
    liveUrl: doc.liveUrl || undefined,
    liveDomain: doc.liveDomain || undefined,
    liveCtaLabel: doc.liveCtaLabel || undefined,
    repoName: doc.repoName || undefined,
    repoUrl: doc.repoUrl || undefined,
    heroImage,
    tags: (doc.tags ?? []).map((t) => t.tag),
    keyTakeaways: (doc.keyTakeaways ?? []).map((k) => k.point),
    content: doc.content as unknown as LexicalContent,
    meta: mapSeoMeta(doc.meta),
  };
}

function mapCaseStudy(doc: PayloadCaseStudy): CmsCaseStudy {
  return {
    id: doc.slug,
    index: doc.indexLabel,
    title: doc.title,
    subtitle: doc.subtitle,
    client: doc.client,
    location: doc.location,
    period: doc.period,
    role: doc.role,
    accent: doc.accent,
    productsCount: doc.productsCount,
    heroMetric: doc.heroMetric,
    heroMetricLabel: doc.heroMetricLabel,
    summary: doc.summary,
    challenge: doc.challenge,
    architecture: (doc.architecture ?? []).map((a) => a.item),
    outcomes: (doc.outcomes ?? []).map((o) => ({ value: o.value, label: o.label })),
    deliverables: (doc.deliverables ?? []).map((d) => ({
      name: d.name,
      stack: d.stack,
      detail: d.detail,
      url: d.url || undefined,
      linkType: d.linkType || undefined,
    })),
    tags: (doc.tags ?? []).map((t) => t.tag),
    meta: mapSeoMeta(doc.meta),
  };
}

function mapExperience(doc: PayloadExperience): CmsCareerEntry {
  return {
    company: doc.company,
    location: doc.location,
    workMode: doc.workMode,
    role: doc.role,
    period: doc.period,
    accent: doc.accent,
    headline: doc.headline,
    description: doc.description,
    highlights: (doc.highlights ?? []).map((h) => h.text),
    stack: (doc.stack ?? []).map((s) => s.tech),
    metrics: (doc.metrics ?? []).map((m) => ({ value: m.value, label: m.label })),
  };
}

function mapTechItem(doc: PayloadTechStack): CmsTechItem {
  return {
    name: doc.name,
    category: doc.category,
    color: doc.color,
    role: doc.role,
    iconKey: doc.iconKey,
  };
}

function mapRepository(doc: PayloadRepository): CmsRepositoryItem {
  return {
    name: doc.name,
    description: doc.description,
    language: doc.language,
    category: doc.category,
    stars: doc.stars,
    forks: doc.forks,
    topics: (doc.topics ?? []).map((t) => t.topic),
    html_url: doc.htmlUrl,
    homepage: doc.homepage || undefined,
    updated_at: doc.updatedAtDate,
  };
}

function mapSiteProfile(doc: PayloadSiteProfile): CmsProfile {
  const fallbackContributionTotals: Record<string, number> = {};
  for (const row of doc.fallbackContributionTotals ?? []) {
    fallbackContributionTotals[row.year] = row.total;
  }

  return {
    name: doc.name,
    shortName: doc.shortName,
    handle: doc.handle,
    githubHandle: doc.githubHandle,
    role: doc.role,
    tagline: doc.tagline,
    location: doc.location,
    timezone: doc.timezone,
    availability: doc.availability,
    email: doc.email,
    cvUrl: doc.cvUrl,
    heroHeadline: doc.heroHeadline,
    heroSubheadline: doc.heroSubheadline,
    education: {
      university: doc.education?.university ?? '',
      degree: doc.education?.degree ?? '',
      gpa: doc.education?.gpa ?? '',
      thesis: doc.education?.thesis ?? '',
    },
    ledger: (doc.ledger ?? []).map((item) => ({
      label: item.label,
      value: item.value,
      detail: item.detail,
    })),
    socials: (doc.socials ?? []).map((s) => ({
      id: s.platformId,
      label: s.label,
      href: s.href,
    })),
    fallbackContributionTotals,
    meta: mapSeoMeta(doc.meta),
  };
}

export const getPublishedArticles = unstable_cache(
  async (): Promise<CmsArticle[]> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'articles',
      where: {
        _status: {
          equals: 'published',
        },
      },
      sort: '-publishedIso',
      limit: 100,
      depth: 2,
    });
    return res.docs.map(mapArticle);
  },
  ['cms-published-articles'],
  { tags: ['articles', 'portfolio-home'], revalidate: 60 }
);

export const getPublishedArticleBySlug = unstable_cache(
  async (slug: string): Promise<CmsArticle | null> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'articles',
      where: {
        and: [
          { slug: { equals: slug } },
          { _status: { equals: 'published' } },
        ],
      },
      limit: 1,
      depth: 2,
    });
    const doc = res.docs[0];
    return doc ? mapArticle(doc) : null;
  },
  ['cms-published-article-by-slug'],
  { tags: ['articles'], revalidate: 60 }
);

export const getPortfolioCaseStudies = unstable_cache(
  async (): Promise<CmsCaseStudy[]> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'case-studies',
      sort: 'order',
      limit: 50,
      depth: 2,
    });
    return res.docs.map(mapCaseStudy);
  },
  ['cms-case-studies'],
  { tags: ['portfolio-home'] }
);

export const getPortfolioExperiences = unstable_cache(
  async (): Promise<CmsCareerEntry[]> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'experiences',
      sort: 'order',
      limit: 50,
      depth: 1,
    });
    return res.docs.map(mapExperience);
  },
  ['cms-experiences'],
  { tags: ['portfolio-home'] }
);

export const getPortfolioTechStack = unstable_cache(
  async (): Promise<CmsTechItem[]> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'tech-stack',
      sort: 'order',
      limit: 100,
      depth: 1,
    });
    return res.docs.map(mapTechItem);
  },
  ['cms-tech-stack'],
  { tags: ['portfolio-home'] }
);

export const getPortfolioRepositories = unstable_cache(
  async (): Promise<CmsRepositoryItem[]> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'repositories',
      sort: 'order',
      limit: 50,
      depth: 1,
    });
    return res.docs.map(mapRepository);
  },
  ['cms-repositories'],
  { tags: ['portfolio-home'] }
);

export const getSiteProfile = unstable_cache(
  async (): Promise<CmsProfile> => {
    const payload = await getPayloadClient();
    const doc = await payload.findGlobal({
      slug: 'site-profile',
      depth: 2,
    });
    return mapSiteProfile(doc);
  },
  ['cms-site-profile'],
  { tags: ['site-profile', 'portfolio-home'] }
);
