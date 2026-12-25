import type { CollectionConfig } from 'payload';
import { revalidatePortfolioHome } from '../revalidate';

export const Experiences: CollectionConfig = {
  slug: 'experiences',
  admin: {
    group: 'Portfolio & Career',
    useAsTitle: 'company',
    defaultColumns: ['company', 'role', 'period', 'order'],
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
      name: 'company',
      type: 'text',
      required: true,
    },
    {
      type: 'row',
      fields: [
        { name: 'location', type: 'text', required: true },
        { name: 'workMode', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'role', type: 'text', required: true },
        { name: 'period', type: 'text', required: true },
      ],
    },
    {
      name: 'accent',
      type: 'text',
      required: true,
      defaultValue: '#FF5C1A',
      admin: { position: 'sidebar' },
    },
    {
      name: 'headline',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
    },
    {
      name: 'highlights',
      type: 'array',
      fields: [{ name: 'text', type: 'textarea', required: true }],
    },
    {
      name: 'stack',
      type: 'array',
      fields: [{ name: 'tech', type: 'text', required: true }],
    },
    {
      name: 'metrics',
      type: 'array',
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
      ],
    },
  ],
};
