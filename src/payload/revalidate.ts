import { revalidatePath, revalidateTag } from 'next/cache';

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
  safeRevalidateTag('portfolio-home');
}

export function revalidateArticleRoutes(slug?: string | null) {
  safeRevalidatePath('/');
  safeRevalidatePath('/articles');
  safeRevalidatePath('/articles/tag/[slug]', 'page');
  safeRevalidatePath('/articles/category/[slug]', 'page');
  safeRevalidatePath('/sitemap.xml');
  if (slug) {
    safeRevalidatePath(`/articles/${slug}`);
  }
  safeRevalidateTag('articles');
  safeRevalidateTag('tags');
  safeRevalidateTag('categories');
  safeRevalidateTag('portfolio-home');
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
