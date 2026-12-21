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
import {
  SITE_URL,
  buildArticleDetailJsonLd,
  buildOgImageFromCms,
  getArticleLanguage,
  serializeJsonLd,
  toAbsoluteUrl,
} from '@/lib/seo';

export const revalidate = 3600;
export const dynamicParams = true;

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

// Pre-render published article routes at build time with safe fallback for DB-less environments
export async function generateStaticParams() {
  try {
    const articles = await getPublishedArticles();
    return articles.map((article) => ({ slug: article.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [article, profile] = await Promise.all([
    getPublishedArticleBySlug(slug),
    getSiteProfile(),
  ]);

  if (!article) {
    return {
      title: 'Article Not Found',
      robots: { index: false, follow: false },
    };
  }

  const canonicalUrl = `${SITE_URL}/articles/${article.slug}`;
  const rawMetaTitle = article.meta?.title?.trim();
  const resolvedTitle = rawMetaTitle
    ? rawMetaTitle.toLowerCase().includes(profile.name.toLowerCase())
      ? { absolute: rawMetaTitle }
      : rawMetaTitle
    : article.title;
  const ogTitle = rawMetaTitle || article.title;
  const metaDescription = article.meta?.description?.trim() || article.excerpt;

  const ogImage = buildOgImageFromCms(
    article.meta?.image,
    article.heroImage?.src,
    article.heroImage?.alt || article.title
  );

  const articleLang = getArticleLanguage(article.slug);

  return {
    title: resolvedTitle,
    description: metaDescription,
    keywords: [...article.tags, article.category, profile.name, 'Software Engineering Case Study'],
    authors: [{ name: profile.name, url: SITE_URL }],
    alternates: {
      canonical: `/articles/${article.slug}`,
      languages: {
        [articleLang]: canonicalUrl,
        'x-default': canonicalUrl,
      },
    },
    other: {
      'content-language': articleLang,
    },
    openGraph: {
      type: 'article',
      locale: articleLang === 'id' ? 'id_ID' : 'en_US',
      url: canonicalUrl,
      siteName: profile.name,
      title: ogTitle,
      description: metaDescription,
      publishedTime: `${article.publishedIso}T08:00:00.000Z`,
      ...(article.updatedAt ? { modifiedTime: article.updatedAt } : {}),
      section: article.category,
      authors: [profile.name],
      tags: article.tags,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      site: profile.handle,
      creator: profile.handle,
      title: ogTitle,
      description: metaDescription,
      images: [ogImage.url],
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

  const currentTagSet = new Set(article.tags.map((t) => t.toLowerCase()));
  const relatedArticles = allArticles
    .filter((a) => a.slug !== article.slug)
    .map((candidate) => {
      let score = candidate.category === article.category ? 3 : 0;
      for (const tag of candidate.tags) {
        if (currentTagSet.has(tag.toLowerCase())) {
          score += 2;
        }
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((entry) => entry.candidate);

  const bodyImageUrls = extractLexicalImageUrls(article.content).map(toAbsoluteUrl);
  const articleJsonLd = buildArticleDetailJsonLd(article, profile, bodyImageUrls);
  const articleLang = getArticleLanguage(article.slug);

  return (
    <div lang={articleLang} className="relative min-h-screen overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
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
