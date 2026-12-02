import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';

import { Users } from './payload/collections/Users';
import { Media } from './payload/collections/Media';
import { Articles } from './payload/collections/Articles';
import { CaseStudies } from './payload/collections/CaseStudies';
import { Experiences } from './payload/collections/Experiences';
import { TechStack } from './payload/collections/TechStack';
import { Repositories } from './payload/collections/Repositories';
import { SiteProfile } from './payload/globals/SiteProfile';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const hasS3Config = Boolean(
  process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
);

const plugins = hasS3Config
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
  : [];

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '— Husni Portfolio CMS',
    },
  },
  collections: [
    Articles,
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
