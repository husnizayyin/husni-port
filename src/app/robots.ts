import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/media/file/'],
        disallow: ['/admin', '/admin/', '/api', '/api/'],
      },
    ],
    sitemap: 'https://www.husnizayn.com/sitemap.xml',
    host: 'https://www.husnizayn.com',
  };
}
