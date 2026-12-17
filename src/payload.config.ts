import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { redirectsPlugin } from '@payloadcms/plugin-redirects';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { s3Storage } from '@payloadcms/storage-s3';
import type { Plugin } from 'payload';
import { safeRevalidateTag } from './payload/revalidate';

import { Users } from './payload/collections/Users';
import { Media } from './payload/collections/Media';
import { Articles } from './payload/collections/Articles';
import { Categories } from './payload/collections/Categories';
import { Tags } from './payload/collections/Tags';
import { CaseStudies } from './payload/collections/CaseStudies';
import { Experiences } from './payload/collections/Experiences';
import { TechStack } from './payload/collections/TechStack';
import { Repositories } from './payload/collections/Repositories';
import { SiteProfile } from './payload/globals/SiteProfile';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://husnizayn.com';

function truncateMeta(value: unknown, maxLength = 160): string {
  if (typeof value !== 'string') return '';
  const cleaned = value.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

const hasS3Config = Boolean(
  process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
);

const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['articles', 'categories', 'tags'],
    redirectTypes: ['301', '302'],
    redirectTypeFieldOverride: {
      label: 'Redirect Type (HTTP Status)',
    },
    overrides: {
      admin: {
        description:
          'Manage 301/302 URL redirects to prevent 404 dead links and preserve SEO equity.',
      },
      hooks: {
        afterChange: [
          ({ doc }) => {
            safeRevalidateTag('redirects');
            return doc;
          },
        ],
        afterDelete: [
          ({ doc }) => {
            safeRevalidateTag('redirects');
            return doc;
          },
        ],
      },
    },
  }),
  seoPlugin({
    collections: ['articles', 'case-studies', 'tags', 'categories'],
    globals: ['site-profile'],
    uploadsCollection: 'media',
    tabbedUI: true,
    generateTitle: ({ doc, collectionConfig, globalConfig }) => {
      if (collectionConfig?.slug === 'articles') {
        return doc?.title
          ? `${doc.title} | Husni Zayyin Ansori`
          : 'Engineering Article | Husni Zayyin Ansori';
      }
      if (collectionConfig?.slug === 'tags') {
        return doc?.name
          ? `${doc.name} Articles & Engineering Notes | Husni Zayyin Ansori`
          : 'Tag Archive | Husni Zayyin Ansori';
      }
      if (collectionConfig?.slug === 'categories') {
        return doc?.name
          ? `${doc.name} — Engineering Articles | Husni Zayyin Ansori`
          : 'Category Archive | Husni Zayyin Ansori';
      }
      if (collectionConfig?.slug === 'case-studies') {
        return doc?.title
          ? `${doc.title} — Case Study | Husni Zayyin Ansori`
          : 'Case Study | Husni Zayyin Ansori';
      }
      if (globalConfig?.slug === 'site-profile') {
        return doc?.name && doc?.role
          ? `${doc.name} — ${doc.role}`
          : 'Husni Zayyin Ansori — Software Engineer | Web, Mobile & Enterprise Systems';
      }
      return 'Husni Zayyin Ansori — Software Engineer';
    },
    generateDescription: ({ doc, collectionConfig, globalConfig }) => {
      if (collectionConfig?.slug === 'articles') {
        return truncateMeta(doc?.excerpt || doc?.subtitle);
      }
      if (collectionConfig?.slug === 'tags') {
        return truncateMeta(
          doc?.description ||
            `Production engineering articles, architecture case studies, and technical notes tagged with ${doc?.name || 'this topic'} by Husni Zayyin Ansori.`
        );
      }
      if (collectionConfig?.slug === 'categories') {
        return truncateMeta(
          doc?.description ||
            `Explore ${doc?.name || 'software engineering'} articles and production system breakdowns written by Husni Zayyin Ansori.`
        );
      }
      if (collectionConfig?.slug === 'case-studies') {
        return truncateMeta(doc?.summary || doc?.subtitle);
      }
      if (globalConfig?.slug === 'site-profile') {
        return truncateMeta(doc?.heroSubheadline || doc?.tagline);
      }
      return '';
    },
    generateImage: ({ doc, collectionConfig }) => {
      if (collectionConfig?.slug === 'articles') {
        const media = doc?.heroImage?.media;
        if (media && typeof media === 'object' && 'id' in media) {
          return media.id;
        }
        if (typeof media === 'number' || typeof media === 'string') {
          return media;
        }
      }
      return '';
    },
    generateURL: ({ doc, collectionConfig, globalConfig }) => {
      if (collectionConfig?.slug === 'articles' && doc?.slug) {
        return `${SITE_URL}/articles/${doc.slug}`;
      }
      if (collectionConfig?.slug === 'tags' && doc?.slug) {
        return `${SITE_URL}/articles/tag/${doc.slug}`;
      }
      if (collectionConfig?.slug === 'categories' && doc?.slug) {
        return `${SITE_URL}/articles/category/${doc.slug}`;
      }
      if (collectionConfig?.slug === 'case-studies') {
        return `${SITE_URL}/#work`;
      }
      if (globalConfig?.slug === 'site-profile') {
        return SITE_URL;
      }
      return SITE_URL;
    },
  }),
  ...(hasS3Config
    ? [
        s3Storage({
          collections: {
            media: {
              prefix: 'media',
              ...(process.env.S3_PUBLIC_URL
                ? {
                    generateFileURL: ({ filename: file, prefix }) =>
                      `${process.env.S3_PUBLIC_URL!.replace(/\/$/, '')}/${prefix ? `${prefix}/` : ''}${file}`,
                  }
                : {}),
            },
          },
          bucket: process.env.S3_BUCKET!,
          config: {
            credentials: {
              accessKeyId: process.env.S3_ACCESS_KEY_ID!,
              secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
            },
            region: process.env.S3_REGION || 'auto',
            ...(process.env.S3_ENDPOINT ? { endpoint: process.env.S3_ENDPOINT } : {}),
            forcePathStyle: true,
          },
        }),
      ]
    : []),
];

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '— Husni Portfolio CMS',
    },
    components: {
      graphics: {
        Logo: './payload/components/admin/AdminBrandLogo#AdminLoginLogo',
        Icon: './payload/components/admin/AdminBrandLogo#AdminNavIcon',
      },
      beforeNavLinks: ['./payload/components/analytics/AnalyticsNavLink#AnalyticsNavLink'],
      beforeDashboard: [
        './payload/components/admin/AdminDashboardOverview#AdminDashboardOverview',
        './payload/components/analytics/AnalyticsDashboardBanner#AnalyticsDashboardBanner',
      ],
      views: {
        analytics: {
          Component: './payload/components/analytics/AnalyticsView#AnalyticsView',
          path: '/analytics',
          meta: {
            title: 'Google Analytics',
          },
        },
      },
    },
  },
  collections: [
    Articles,
    Categories,
    Tags,
    CaseStudies,
    Experiences,
    TechStack,
    Repositories,
    Media,
    Users,
  ],
  globals: [SiteProfile],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'dev-fallback-secret-change-in-production',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  sharp,
  plugins,
});
