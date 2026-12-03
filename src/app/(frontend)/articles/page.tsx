import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ArticlesIndexClient } from '@/components/articles/ArticlesIndexClient';
import { getAllCategories, getPublishedArticles, getSiteProfile } from '@/lib/cms';
import {
  SITE_URL,
  buildArticlesIndexJsonLd,
  buildOgImageFromCms,
  serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [articles, profile] = await Promise.all([
    getPublishedArticles(),
    getSiteProfile(),
  ]);

  const categories = Array.from(new Set(articles.map((a) => a.category)));
  const title = 'Engineering Articles & Architecture Case Notes';
  const ogTitle = `Engineering Articles & Production Breakdowns — ${profile.name}`;
  const description = `In-depth software engineering articles (${articles.length} published) and production case studies by ${profile.name} covering ${categories.slice(0, 4).join(', ')}.`;
  const ogImage = buildOgImageFromCms(
    profile.meta?.image,
    articles[0]?.heroImage?.src || '/og-image.jpg',
    `Engineering Articles by ${profile.name}`
  );

  return {
    title,
    description,
    keywords: [
      ...categories,
      profile.name,
      'Software Engineering Articles',
      'Architecture Case Studies',
    ],
    alternates: {
      canonical: '/articles',
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/articles`,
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

export default async function ArticlesPage() {
  const [articles, categories, profile] = await Promise.all([
    getPublishedArticles(),
    getAllCategories(),
    getSiteProfile(),
  ]);

  const collectionJsonLd = buildArticlesIndexJsonLd(articles, profile);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionJsonLd) }}
      />
      <Navbar />
      <ArticlesIndexClient articles={articles} categories={categories} />
      <Footer profile={profile} />
    </div>
  );
}
