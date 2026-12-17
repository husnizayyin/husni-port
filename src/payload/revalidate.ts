import { revalidatePath, revalidateTag } from 'next/cache';
import { pingIndexNow } from '@/lib/indexnow';

export function safeRevalidatePath(path: string, type?: 'page' | 'layout') {
  try {
    if (type) {
      revalidatePath(path, type);
    } else {
      revalidatePath(path);
    }
  } catch {
    // Running outside Next.js request context (e.g., CLI seed script)
  }
}

export function safeRevalidateTag(tag: string) {
  try {
    revalidateTag(tag);
  } catch {
    // Running outside Next.js request context (e.g., CLI seed script)
  }
}

export function revalidatePortfolioHome() {
  safeRevalidatePath('/');
  safeRevalidatePath('/sitemap');
  safeRevalidatePath('/llms.txt');
  safeRevalidateTag('portfolio-home');
  void pingIndexNow(['/', '/sitemap', '/llms.txt']);
}

export function revalidateArticleRoutes(slug?: string | null) {
  safeRevalidatePath('/');
  safeRevalidatePath('/articles');
  safeRevalidatePath('/articles/tag/[slug]', 'page');
  safeRevalidatePath('/articles/category/[slug]', 'page');
  safeRevalidatePath('/sitemap.xml');
  safeRevalidatePath('/sitemap');
  safeRevalidatePath('/llms.txt');
  safeRevalidatePath('/llms-full.txt');
  if (slug) {
    safeRevalidatePath(`/articles/${slug}`);
  }
  safeRevalidateTag('articles');
  safeRevalidateTag('tags');
  safeRevalidateTag('categories');
  safeRevalidateTag('portfolio-home');
  void pingIndexNow([
    '/',
    '/articles',
    '/sitemap',
    ...(slug ? [`/articles/${slug}`] : []),
  ]);
}

export function revalidateTagRoutes(slug?: string | null) {
  safeRevalidatePath('/articles');
  safeRevalidatePath('/sitemap.xml');
  if (slug) {
    safeRevalidatePath(`/articles/tag/${slug}`);
  }
  safeRevalidateTag('tags');
  safeRevalidateTag('articles');
}

export function revalidateCategoryRoutes(slug?: string | null) {
  safeRevalidatePath('/');
  safeRevalidatePath('/articles');
  safeRevalidatePath('/sitemap.xml');
  if (slug) {
    safeRevalidatePath(`/articles/category/${slug}`);
  }
  safeRevalidateTag('categories');
  safeRevalidateTag('articles');
  safeRevalidateTag('portfolio-home');
}
