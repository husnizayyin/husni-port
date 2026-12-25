import type { CollectionConfig } from 'payload';
import { revalidatePortfolioHome } from '../revalidate';

export const TECH_ICON_KEYS = [
  'SiNextdotjs',
  'SiReact',
  'SiTypescript',
  'SiTailwindcss',
  'SiThreedotjs',
  'SiJavascript',
  'SiFlutter',
  'SiDart',
  'SiKotlin',
  'SiSwift',
  'SiAndroid',
  'SiLaravel',
  'SiNodedotjs',
  'SiPhp',
  'SiPython',
  'TbApi',
  'SiGraphql',
  'SiPostgresql',
  'TbDatabase',
  'SiMysql',
  'SiFirebase',
  'SiMongodb',
  'SiShopify',
  'SiWix',
  'SiLinux',
  'SiDocker',
  'SiGithub',
  'SiVercel',
  'SiGooglecloud',
  'SiFigma',
  'SiPostman',
  'SiJira',
] as const;

export const TechStack: CollectionConfig = {
  slug: 'tech-stack',
  admin: {
    group: 'Portfolio & Career',
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'role', 'order'],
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
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Frontend & 3D', value: 'frontend' },
        { label: 'Mobile Core', value: 'mobile' },
        { label: 'Backend & APIs', value: 'backend' },
        { label: 'Data & Storage', value: 'database' },
        { label: 'Commerce & CMS', value: 'platform' },
        { label: 'Cloud & DevOps', value: 'tools' },
      ],
    },
    {
      name: 'color',
      type: 'text',
      required: true,
      defaultValue: '#111318',
    },
    {
      name: 'role',
      type: 'text',
      required: true,
    },
    {
      name: 'iconKey',
      type: 'select',
      required: true,
      defaultValue: 'TbApi',
      options: TECH_ICON_KEYS.map((key) => ({ label: key, value: key })),
    },
  ],
};
