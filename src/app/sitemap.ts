import type { MetadataRoute } from "next";
import { getAllCategories, getPublishedArticles } from "@/lib/cms";
import { SITE_URL } from "@/lib/seo";
import { slugify } from "@/lib/slugify";

export const revalidate = 3600;

function toValidDate(value?: string | null): Date {
  if (!value) return new Date('2026-01-01T00:00:00.000Z');
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date('2026-01-01T00:00:00.000Z') : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let articles: Awaited<ReturnType<typeof getPublishedArticles>> = [];
  let categories: Awaited<ReturnType<typeof getAllCategories>> = [];

  try {
    [articles, categories] = await Promise.all([
      getPublishedArticles(),
      getAllCategories(),
    ]);
  } catch (error) {
    console.error('[sitemap] Failed to load CMS entries, falling back to core routes:', error);
  }

  // Track real article counts & latest modification timestamps per category
  const categoryStats = new Map<string, { count: number; latest: Date }>();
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
  }

  const seenUrls = new Set<string>();
  const addUnique = (entry: MetadataRoute.Sitemap[number], list: MetadataRoute.Sitemap) => {
    if (!seenUrls.has(entry.url)) {
      seenUrls.add(entry.url);
      list.push(entry);
    }
  };

  const entries: MetadataRoute.Sitemap = [];
  const coreEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: latestSiteDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/services/shopify-nextjs-developer`,
      lastModified: latestSiteDate,
      changeFrequency: "monthly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/articles`,
      lastModified: latestSiteDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/sitemap`,
      lastModified: latestSiteDate,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  for (const entry of coreEntries) {
    addUnique(entry, entries);
  }

  for (const article of articles) {
    if (!article.slug || article.slug.includes('[')) continue;
    addUnique(
      {
        url: `${SITE_URL}/articles/${article.slug}`,
        lastModified: toValidDate(article.updatedAt || article.publishedIso),
        changeFrequency: "monthly",
        priority: article.featured ? 0.9 : 0.85,
      },
      entries
    );
  }

  // Only include categories that have at least 1 published article, using real lastModified
  for (const category of categories) {
    if (!category.slug || (categoryStats.get(category.slug)?.count ?? 0) < 1) continue;
    addUnique(
      {
        url: `${SITE_URL}/articles/category/${category.slug}`,
        lastModified: categoryStats.get(category.slug)!.latest,
        changeFrequency: "weekly",
        priority: 0.75,
      },
      entries
    );
  }

  // Note: /articles/tag/* URLs are intentionally excluded from sitemap and marked noindex
  return entries;
}
