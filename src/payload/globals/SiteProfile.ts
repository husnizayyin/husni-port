import type { GlobalConfig } from 'payload';
import { safeRevalidatePath, safeRevalidateTag } from '../revalidate';

export const SiteProfile: GlobalConfig = {
  slug: 'site-profile',
  label: 'Site Profile',
  admin: {
    group: 'System',
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        safeRevalidatePath('/', 'layout');
        safeRevalidateTag('site-profile');
        return doc;
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'shortName', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'handle', type: 'text', required: true },
        { name: 'githubHandle', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'role', type: 'text', required: true },
        { name: 'tagline', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'location', type: 'text', required: true },
        { name: 'timezone', type: 'text', required: true },
      ],
    },
    {
      name: 'availability',
      type: 'text',
      required: true,
    },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email', required: true },
        { name: 'cvUrl', type: 'text', required: true },
      ],
    },
    {
      name: 'heroHeadline',
      type: 'textarea',
      required: true,
    },
    {
      name: 'heroSubheadline',
      type: 'textarea',
      required: true,
    },
    {
      name: 'education',
      type: 'group',
      fields: [
        { name: 'university', type: 'text', required: true },
        { name: 'degree', type: 'text', required: true },
        { name: 'gpa', type: 'text', required: true },
        { name: 'thesis', type: 'textarea', required: true },
      ],
    },
    {
      name: 'ledger',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        { name: 'detail', type: 'text', required: true },
      ],
    },
    {
      name: 'socials',
      type: 'array',
      fields: [
        {
          name: 'platformId',
          type: 'select',
          required: true,
          options: [
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'GitHub', value: 'github' },
            { label: 'X (Twitter)', value: 'x' },
          ],
        },
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
      ],
    },
    {
      name: 'fallbackContributionTotals',
      type: 'array',
      fields: [
        { name: 'year', type: 'text', required: true },
        { name: 'total', type: 'number', required: true },
      ],
    },
  ],
};
