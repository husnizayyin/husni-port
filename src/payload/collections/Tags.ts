import type { CollectionConfig } from 'payload';
import { slugify } from '../../lib/slugify';
import { revalidateTagRoutes } from '../revalidate';

export const Tags: CollectionConfig = {
  slug: 'tags',
  labels: {
    singular: 'Tag',
    plural: 'Tags',
  },
  admin: {
    group: 'Content & Editorial',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'updatedAt'],
    description: 'Manage article tags and their individual SEO metadata.',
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
        revalidateTagRoutes(doc?.slug);
        if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
          revalidateTagRoutes(previousDoc.slug);
        }
        return doc;
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidateTagRoutes(doc?.slug);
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
        description: 'URL slug for /articles/tag/[slug] (auto-generated from name if blank).',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'Short editorial summary shown on the tag archive page and used as fallback SEO description.',
      },
    },
  ],
};
