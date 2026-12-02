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
  safeRevalidatePath('/sitemap.xml');
  if (slug) {
    safeRevalidatePath(`/articles/${slug}`);
  }
  safeRevalidateTag('articles');
  safeRevalidateTag('portfolio-home');
}
