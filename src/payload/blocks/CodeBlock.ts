import type { Block } from 'payload';

export const CodeBlock: Block = {
  slug: 'codeBlock',
  interfaceName: 'CodeBlockType',
  labels: {
    singular: 'Code Snippet',
    plural: 'Code Snippets',
  },
  fields: [
    {
      name: 'filename',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'e.g. app/[category]/[slug]/page.tsx',
      },
    },
    {
      name: 'language',
      type: 'text',
      required: true,
      defaultValue: 'typescript',
      admin: {
        placeholder: 'e.g. typescript, javascript, tsx, liquid, bash',
      },
    },
    {
      name: 'snippet',
      type: 'code',
      required: true,
      admin: {
        language: 'typescript',
      },
    },
  ],
};
