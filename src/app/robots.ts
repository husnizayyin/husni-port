import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://husnizayn.com').replace(/\/$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/media/file/'],
        disallow: ['/admin', '/admin/', '/api/', '/_next/data/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
