import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { TaxonomyArchiveClient } from '@/components/articles/TaxonomyArchiveClient';
import {
  getAllCategories,
  getPublishedArticlesByCategorySlug,
  getSiteProfile,
} from '@/lib/cms';
import {
  SITE_URL,
  buildOgImageFromCms,
  buildTaxonomyArchiveJsonLd,
  serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 3600;
export const dynamicParams = true;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

// Render category archives on-demand via ISR to keep builds fast
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [data, profile] = await Promise.all([
    getPublishedArticlesByCategorySlug(slug),
    getSiteProfile(),
  ]);

  if (!data) {
    return {
      title: 'Category Not Found',
      robots: { index: false, follow: false },
    };
  }

  const { category, articles } = data;
  const canonicalUrl = `${SITE_URL}/articles/category/${category.slug}`;
  const rawMetaTitle = category.meta?.title?.trim();
  const resolvedTitle = rawMetaTitle
    ? rawMetaTitle.toLowerCase().includes(profile.name.toLowerCase())
      ? { absolute: rawMetaTitle }
      : rawMetaTitle
    : `${category.name}: Engineering Articles`;
  const ogTitle =
    rawMetaTitle || `${category.name}: Engineering Articles | ${profile.name}`;
  const description =
    category.meta?.description?.trim() ||
    category.description ||
    `Explore ${articles.length} ${category.name} engineering ${articles.length === 1 ? 'article' : 'articles'} by ${profile.name}.`;

  const ogImage = buildOgImageFromCms(
    category.meta?.image || profile.meta?.image,
    articles[0]?.heroImage?.src || '/og-image.jpg',
    `${category.name} | ${profile.name}`
  );

  return {
    title: resolvedTitle,
    description,
    keywords: [
      category.name,
      `${category.name} case studies`,
      profile.name,
      'Software Engineering',
    ],
    alternates: {
      canonical: `/articles/category/${category.slug}`,
    },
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

export default async function CategoryArchivePage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [data, allCategories, profile] = await Promise.all([
    getPublishedArticlesByCategorySlug(slug),
    getAllCategories(),
    getSiteProfile(),
  ]);

  if (!data) {
    notFound();
  }

  const { category, articles } = data;
  const jsonLd = buildTaxonomyArchiveJsonLd('category', category, articles, profile);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <Navbar />
      <TaxonomyArchiveClient
        kind="category"
        term={category}
        articles={articles}
        allCategories={allCategories}
      />
      <Footer profile={profile} />
    </div>
  );
}
