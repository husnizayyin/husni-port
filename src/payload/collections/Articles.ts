import type { CollectionConfig } from 'payload';
import {
  BlocksFeature,
  BoldFeature,
  HeadingFeature,
  InlineCodeFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnderlineFeature,
  UnorderedListFeature,
  BlockquoteFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical';
import { CodeBlock } from '../blocks/CodeBlock';
import { ArticleImageBlock } from '../blocks/ArticleImageBlock';
import { revalidateArticleRoutes } from '../revalidate';

export const ARTICLE_CATEGORY_OPTIONS = [
  'Next.js Platforms',
  'E-Commerce & F&B',
  'Hospitality & Web',
  'Full-Stack & DevOps',
  'Video & AI Systems',
  'Mobile Architecture',
] as const;

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedIso', '_status'],
  },
  versions: {
    drafts: true,
  },
  access: {
    read: ({ req }) => {
      if (req.user) return true;
      return {
        _status: {
          equals: 'published',
        },
      };
    },
  },
  hooks: {
    afterChange: [
      ({ doc, previousDoc }) => {
        if (doc?._status === 'published' || previousDoc?._status === 'published') {
          revalidateArticleRoutes(doc?.slug);
          if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
            revalidateArticleRoutes(previousDoc.slug);
          }
        }
        return doc;
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidateArticleRoutes(doc?.slug);
        return doc;
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'URL slug (e.g. building-veyronix-shopify-pickup-and-local-delivery-app)',
      },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      required: true,
    },
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: ARTICLE_CATEGORY_OPTIONS.map((c) => ({ label: c, value: c })),
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'publishedAt',
      type: 'text',
      required: true,
      admin: {
        position: 'sidebar',
        description: 'Display date (e.g. 28 Nov 2026)',
      },
    },
    {
      name: 'publishedIso',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'ISO date for sorting & SEO (YYYY-MM-DD, e.g. 2026-11-28)',
      },
    },
    {
      name: 'readTime',
      type: 'text',
      required: true,
      defaultValue: '8 min read',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'accent',
      type: 'text',
      required: true,
      defaultValue: '#111318',
      admin: {
        position: 'sidebar',
      },
    },
    {
      type: 'collapsible',
      label: 'Live Product & Repository Links',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'liveUrl', type: 'text' },
            { name: 'liveDomain', type: 'text' },
          ],
        },
        {
          name: 'liveCtaLabel',
          type: 'text',
        },
        {
          type: 'row',
          fields: [
            { name: 'repoName', type: 'text' },
            { name: 'repoUrl', type: 'text' },
          ],
        },
      ],
    },
    {
      name: 'heroImage',
      type: 'group',
      label: 'Hero Figure',
      fields: [
        {
          name: 'media',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Upload or select from Media Library (takes priority over URL below).',
          },
        },
        {
          name: 'url',
          type: 'text',
          admin: {
            description: 'Optional public path or external URL (e.g. /articles/veyronix/screen-dashboard.png).',
          },
        },
        {
          name: 'alt',
          type: 'text',
        },
        {
          name: 'caption',
          type: 'textarea',
        },
      ],
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'keyTakeaways',
      type: 'array',
      label: 'Key Engineering Takeaways',
      fields: [
        {
          name: 'point',
          type: 'textarea',
          required: true,
        },
      ],
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      label: 'Article Body',
      admin: {
        description:
          'Use H2 headings to auto-populate the left Table of Contents. Insert Code Snippets and Article Figures using the slash (/) block menu.',
      },
      editor: lexicalEditor({
        features: () => [
          ParagraphFeature(),
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
          BoldFeature(),
          ItalicFeature(),
          UnderlineFeature(),
          InlineCodeFeature(),
          LinkFeature(),
          UnorderedListFeature(),
          OrderedListFeature(),
          BlockquoteFeature(),
          BlocksFeature({
            blocks: [CodeBlock, ArticleImageBlock],
          }),
        ],
      }),
    },
  ],
};
