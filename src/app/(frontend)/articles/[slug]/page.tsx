import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ArticleDetailClient } from '@/components/articles/ArticleDetailClient';
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
  getSiteProfile,
} from '@/lib/cms';
import { extractLexicalImageUrls } from '@/lib/lexical-utils';

const SITE_URL = 'https://www.husnizayn.com';

export const revalidate = 3600;

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

function toAbsoluteUrl(src: string): string {
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`;
}

export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [article, profile] = await Promise.all([
    getPublishedArticleBySlug(slug),
    getSiteProfile(),
  ]);

  if (!article) {
    return { title: 'Article Not Found' };
  }

  const canonicalUrl = `${SITE_URL}/articles/${article.slug}`;
  const ogImageUrl = article.heroImage
    ? toAbsoluteUrl(article.heroImage.src)
    : `${SITE_URL}/og-image.jpg`;
  const ogImageAlt = article.heroImage?.alt ?? article.title;

  return {
    title: article.title,
    description: article.excerpt,
    keywords: [...article.tags, profile.name, 'Software Engineering Case Study'],
    authors: [{ name: profile.name, url: SITE_URL }],
    alternates: {
      canonical: `/articles/${article.slug}`,
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      siteName: profile.name,
      title: article.title,
      description: article.excerpt,
      publishedTime: `${article.publishedIso}T08:00:00.000Z`,
      authors: [profile.name],
      tags: article.tags,
      images: [
        {
          url: ogImageUrl,
          width: 1600,
          height: 900,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      site: profile.handle,
      creator: profile.handle,
      title: article.title,
      description: article.excerpt,
      images: [ogImageUrl],
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const [article, allArticles, profile] = await Promise.all([
    getPublishedArticleBySlug(slug),
    getPublishedArticles(),
    getSiteProfile(),
  ]);

  if (!article) {
    notFound();
  }

  const relatedArticles = allArticles
    .filter((a) => a.slug !== article.slug)
    .slice(0, 2);

  const canonicalUrl = `${SITE_URL}/articles/${article.slug}`;
  const primaryImageUrl = article.heroImage
    ? toAbsoluteUrl(article.heroImage.src)
    : `${SITE_URL}/og-image.jpg`;
  const bodyImageUrls = extractLexicalImageUrls(article.content).map(toAbsoluteUrl);
  const schemaImages = Array.from(new Set([primaryImageUrl, ...bodyImageUrls]));

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.excerpt,
        image: schemaImages,
        datePublished: `${article.publishedIso}T08:00:00+07:00`,
        dateModified: `${article.publishedIso}T08:00:00+07:00`,
        author: {
          '@type': 'Person',
          name: profile.name,
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Person',
          name: profile.name,
          url: SITE_URL,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        keywords: article.tags.join(', '),
        articleSection: article.category,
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

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <Navbar />
      <ArticleDetailClient
        article={article}
        relatedArticles={relatedArticles}
        authorName={profile.name}
      />
      <Footer profile={profile} />
    </div>
  );
}
