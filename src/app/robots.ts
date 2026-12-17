import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://husnizayn.com').replace(/\/$/, '');

// Note: /articles/tag/* is intentionally crawlable so Googlebot can read its meta robots="noindex, follow"
// and permanently de-index legacy tag pages instead of leaving them stuck in the index.
const SHARED_DISALLOW = ['/api/', '/admin', '/admin/', '/_next/data/'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'OAI-SearchBot',
        allow: ['/', '/api/media/file/'],
        disallow: ['/api/', '/admin/'],
      },
      {
        userAgent: 'GPTBot',
        allow: ['/', '/api/media/file/'],
        disallow: ['/api/', '/admin/'],
      },
      {
        userAgent: 'ClaudeBot',
        allow: ['/', '/api/media/file/'],
        disallow: ['/api/', '/admin/'],
      },
      {
        userAgent: 'PerplexityBot',
        allow: ['/', '/api/media/file/'],
        disallow: ['/api/', '/admin/'],
      },
      {
        userAgent: 'Google-Extended',
        allow: ['/', '/api/media/file/'],
        disallow: ['/api/', '/admin/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
