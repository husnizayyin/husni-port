import type { CollectionConfig } from 'payload';
import { slugify } from '../../lib/slugify';
import { revalidateCategoryRoutes } from '../revalidate';

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: 'Category',
    plural: 'Categories',
  },
  admin: {
    group: 'Content & Editorial',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order', 'updatedAt'],
    description: 'Manage dynamic article categories and their individual SEO metadata.',
  },
  access: {
    read: () => true,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data;
        if (typeof data.name === 'string') {
          data.name = data.name.trim();
        }
        if (typeof data.slug === 'string' && data.slug.trim()) {
          data.slug = slugify(data.slug);
        } else if (typeof data.name === 'string' && data.name.trim()) {
          data.slug = slugify(data.name);
        }
        return data;
      },
    ],
    afterChange: [
      ({ doc, previousDoc }) => {
        revalidateCategoryRoutes(doc?.slug);
        if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
          revalidateCategoryRoutes(previousDoc.slug);
        }
        return doc;
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidateCategoryRoutes(doc?.slug);
        return doc;
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'URL slug for /articles/category/[slug] (auto-generated from name if blank).',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Sort order for category tabs (lower appears first).',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'Short editorial summary shown on the category archive page and used as fallback SEO description.',
      },
    },
  ],
};
