import type { CollectionConfig } from 'payload';
import { revalidatePortfolioHome } from '../revalidate';

export const CaseStudies: CollectionConfig = {
  slug: 'case-studies',
  admin: {
    group: 'Portfolio & Career',
    useAsTitle: 'title',
    defaultColumns: ['indexLabel', 'title', 'client', 'order'],
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidatePortfolioHome();
        return doc;
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidatePortfolioHome();
        return doc;
      },
    ],
  },
  fields: [
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'indexLabel',
      type: 'text',
      required: true,
      admin: { position: 'sidebar', description: 'e.g. 01, 02, 03, 04' },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'subtitle',
      type: 'text',
      required: true,
    },
    {
      type: 'row',
      fields: [
        { name: 'client', type: 'text', required: true },
        { name: 'location', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'period', type: 'text', required: true },
        { name: 'role', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'accent', type: 'text', required: true, defaultValue: '#FF5C1A' },
        { name: 'productsCount', type: 'number', required: true, defaultValue: 1 },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'heroMetric', type: 'text', required: true },
        { name: 'heroMetricLabel', type: 'text', required: true },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
    },
    {
      name: 'challenge',
      type: 'textarea',
      required: true,
    },
    {
      name: 'architecture',
      type: 'array',
      fields: [{ name: 'item', type: 'textarea', required: true }],
    },
    {
      name: 'outcomes',
      type: 'array',
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
      ],
    },
    {
      name: 'deliverables',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'stack', type: 'text', required: true },
        { name: 'detail', type: 'text', required: true },
        { name: 'url', type: 'text' },
        {
          name: 'linkType',
          type: 'select',
          options: [
            { label: 'Web', value: 'web' },
            { label: 'Google Play', value: 'play' },
          ],
        },
      ],
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Primary cover banner shown in the Works showcase and preview cards.',
      },
    },
    {
      name: 'gallery',
      type: 'array',
      label: 'Project UI Gallery',
      admin: {
        description: 'Additional product screens or design frames displayed in the showcase switcher.',
      },
      fields: [
        {
          name: 'media',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'caption',
          type: 'text',
        },
      ],
    },
    {
      name: 'tags',
      type: 'array',
      fields: [{ name: 'tag', type: 'text', required: true }],
    },
  ],
};
