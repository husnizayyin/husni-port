import type { Block } from 'payload';

export const ArticleImageBlock: Block = {
  slug: 'articleImage',
  interfaceName: 'ArticleImageBlockType',
  labels: {
    singular: 'Article Figure',
    plural: 'Article Figures',
  },
  fields: [
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Upload or pick an image from Media Library (takes priority over URL below).',
      },
    },
    {
      name: 'externalUrl',
      type: 'text',
      admin: {
        description: 'Optional public path or external URL (e.g. /articles/cartivern/screen-dashboard.png).',
      },
    },
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      type: 'textarea',
    },
  ],
};
