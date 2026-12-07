import type { MetadataRoute } from "next";
import { getAllCategories, getAllTags, getPublishedArticles } from "@/lib/cms";
import { slugify } from "@/lib/slugify";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://husnizayn.com').replace(/\/$/, '');

/** Minimum published articles required before a tag archive is submitted to the sitemap. */
const MIN_ARTICLES_FOR_TAG_SITEMAP = 2;

export const revalidate = 3600;

function toValidDate(value?: string | null): Date {
  if (!value) return new Date('2026-01-01T00:00:00.000Z');
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date('2026-01-01T00:00:00.000Z') : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, tags] = await Promise.all([
    getPublishedArticles(),
    getAllCategories(),
    getAllTags(),
  ]);

  // Track real article counts & latest modification timestamps per category and tag
  const categoryStats = new Map<string, { count: number; latest: Date }>();
  const tagStats = new Map<string, { count: number; latest: Date }>();
  let latestSiteDate = new Date('2026-01-01T00:00:00.000Z');

  for (const article of articles) {
    const modDate = toValidDate(article.updatedAt || article.publishedIso);
    if (modDate > latestSiteDate) {
      latestSiteDate = modDate;
    }

    const catSlug = slugify(article.category);
    const prevCat = categoryStats.get(catSlug);
    if (!prevCat) {
      categoryStats.set(catSlug, { count: 1, latest: modDate });
    } else {
      categoryStats.set(catSlug, {
        count: prevCat.count + 1,
        latest: modDate > prevCat.latest ? modDate : prevCat.latest,
      });
    }

    const articleTagSlugs = article.tags.map((t) => slugify(t));

    for (const tagSlug of articleTagSlugs) {
      const prevTag = tagStats.get(tagSlug);
      if (!prevTag) {
        tagStats.set(tagSlug, { count: 1, latest: modDate });
      } else {
        tagStats.set(tagSlug, {
          count: prevTag.count + 1,
          latest: modDate > prevTag.latest ? modDate : prevTag.latest,
        });
      }
    }
  }

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}`,
    lastModified: toValidDate(article.updatedAt || article.publishedIso),
    changeFrequency: "monthly",
    priority: article.featured ? 0.9 : 0.85,
  }));

  // Only include categories that have at least 1 published article, using real lastModified
  const categoryEntries: MetadataRoute.Sitemap = categories
    .filter((category) => (categoryStats.get(category.slug)?.count ?? 0) >= 1)
    .map((category) => ({
      url: `${SITE_URL}/articles/category/${category.slug}`,
      lastModified: categoryStats.get(category.slug)!.latest,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

  // Only include rich tag hubs (>= 2 articles) to prevent thin-content crawl bloat in GSC
  const tagEntries: MetadataRoute.Sitemap = tags
    .filter((tag) => (tagStats.get(tag.slug)?.count ?? 0) >= MIN_ARTICLES_FOR_TAG_SITEMAP)
    .map((tag) => ({
      url: `${SITE_URL}/articles/tag/${tag.slug}`,
      lastModified: tagStats.get(tag.slug)!.latest,
      changeFrequency: "weekly",
      priority: 0.65,
    }));

  return [
    {
      url: SITE_URL,
      lastModified: latestSiteDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/articles`,
      lastModified: latestSiteDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...articleEntries,
    ...categoryEntries,
    ...tagEntries,
  ];
}
