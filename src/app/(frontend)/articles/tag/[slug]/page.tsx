import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { TaxonomyArchiveClient } from '@/components/articles/TaxonomyArchiveClient';
import {
  getAllTags,
  getPublishedArticlesByTagSlug,
  getSiteProfile,
} from '@/lib/cms';
import {
  SITE_URL,
  buildOgImageFromCms,
  buildTaxonomyArchiveJsonLd,
  serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 3600;

interface TagPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const tags = await getAllTags();
  return tags.map((tag) => ({ slug: tag.slug }));
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [data, profile] = await Promise.all([
    getPublishedArticlesByTagSlug(slug),
    getSiteProfile(),
  ]);

  if (!data) {
    return { title: 'Tag Not Found' };
  }

  const { tag, articles } = data;
  const canonicalUrl = `${SITE_URL}/articles/tag/${tag.slug}`;
  const rawMetaTitle = tag.meta?.title?.trim();
  const resolvedTitle = rawMetaTitle
    ? rawMetaTitle.toLowerCase().includes(profile.name.toLowerCase())
      ? { absolute: rawMetaTitle }
      : rawMetaTitle
    : `${tag.name} Articles & Engineering Notes`;
  const ogTitle = rawMetaTitle || `${tag.name} Articles & Engineering Notes | ${profile.name}`;
  const description =
    tag.meta?.description?.trim() ||
    tag.description ||
    `Explore ${articles.length} engineering ${articles.length === 1 ? 'article' : 'articles'} tagged with ${tag.name} by ${profile.name}.`;

  const ogImage = buildOgImageFromCms(
    tag.meta?.image || profile.meta?.image,
    articles[0]?.heroImage?.src || '/og-image.jpg',
    `${tag.name} Articles — ${profile.name}`
  );

  const isThinArchive = articles.length < 2;

  return {
    title: resolvedTitle,
    description,
    keywords: [tag.name, `${tag.name} articles`, profile.name, 'Software Engineering'],
    alternates: {
      canonical: `/articles/tag/${tag.slug}`,
    },
    ...(isThinArchive
      ? {
          robots: {
            index: false,
            follow: true,
            googleBot: {
              index: false,
              follow: true,
            },
          },
        }
      : {}),
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      siteName: profile.name,
      title: ogTitle,
      description,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      site: profile.handle,
      creator: profile.handle,
      title: ogTitle,
      description,
      images: [ogImage.url],
    },
  };
}

export default async function TagArchivePage({ params }: TagPageProps) {
  const { slug } = await params;
  const [data, allTags, profile] = await Promise.all([
    getPublishedArticlesByTagSlug(slug),
    getAllTags(),
    getSiteProfile(),
  ]);

  if (!data) {
    notFound();
  }

  const { tag, articles } = data;
  const jsonLd = buildTaxonomyArchiveJsonLd('tag', tag, articles, profile);

  // Prioritize co-occurring tags from matching articles, then fill from allTags
  const coTagMap = new Map(
    articles.flatMap((a) => a.tagItems).map((t) => [t.slug, t])
  );
  for (const t of allTags) {
    if (coTagMap.size >= 14) break;
    if (!coTagMap.has(t.slug)) coTagMap.set(t.slug, t);
  }

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <Navbar />
      <TaxonomyArchiveClient
        kind="tag"
        term={tag}
        articles={articles}
        relatedTags={Array.from(coTagMap.values())}
      />
      <Footer profile={profile} />
    </div>
  );
}
