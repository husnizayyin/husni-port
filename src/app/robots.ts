import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// Note: /articles/tag/* is intentionally crawlable so Googlebot can read its meta robots="noindex, follow"
// and X-Robots-Tag header to cleanly de-index legacy tag pages without robots.txt conflicts.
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
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'GPTBot',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'ClaudeBot',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'PerplexityBot',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'Google-Extended',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'ChatGPT-User',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'Applebot-Extended',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'anthropic-ai',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'FacebookBot',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'Amazonbot',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'Bytespider',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: 'CCBot',
        allow: ['/', '/api/media/file/'],
        disallow: SHARED_DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
