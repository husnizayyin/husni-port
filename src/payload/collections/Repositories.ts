import type { CollectionConfig } from 'payload';
import { revalidatePortfolioHome } from '../revalidate';

export const Repositories: CollectionConfig = {
  slug: 'repositories',
  admin: {
    group: 'Portfolio & Career',
    useAsTitle: 'name',
    defaultColumns: ['name', 'language', 'category', 'stars', 'order'],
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
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
    },
    {
      type: 'row',
      fields: [
        { name: 'language', type: 'text', required: true },
        {
          name: 'category',
          type: 'select',
          required: true,
          options: [
            { label: 'Mobile', value: 'Mobile' },
            { label: 'Frontend', value: 'Frontend' },
            { label: 'Backend', value: 'Backend' },
            { label: 'AI & Python', value: 'AI & Python' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'stars', type: 'number', required: true, defaultValue: 0 },
        { name: 'forks', type: 'number', required: true, defaultValue: 0 },
      ],
    },
    {
      name: 'topics',
      type: 'array',
      fields: [{ name: 'topic', type: 'text', required: true }],
    },
    {
      type: 'row',
      fields: [
        { name: 'htmlUrl', type: 'text', required: true },
        { name: 'homepage', type: 'text' },
      ],
    },
    {
      name: 'updatedAtDate',
      type: 'text',
      required: true,
      admin: { description: 'YYYY-MM-DD' },
    },
  ],
};
