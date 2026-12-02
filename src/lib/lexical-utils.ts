import type { LexicalContent, LexicalNode } from './cms-types';

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function extractNodeText(node: LexicalNode): string {
  if (typeof node.text === 'string') return node.text;
  if (!Array.isArray(node.children)) return '';
  return node.children.map(extractNodeText).join('');
}

export function extractTocHeadings(content?: LexicalContent | null): { heading: string; id: string }[] {
  const children = content?.root?.children;
  if (!Array.isArray(children)) return [];

  const headings: { heading: string; id: string }[] = [];
  for (const node of children) {
    if (node.type === 'heading' && node.tag === 'h2') {
      const heading = extractNodeText(node).trim();
      if (heading) {
        headings.push({ heading, id: slugifyHeading(heading) });
      }
    }
  }
  return headings;
}

export function extractLexicalImageUrls(content?: LexicalContent | null): string[] {
  const children = content?.root?.children;
  if (!Array.isArray(children)) return [];

  const urls: string[] = [];
  for (const node of children) {
    if (node.type === 'block' && node.fields && node.fields.blockType === 'articleImage') {
      const media = node.fields.media as { url?: string } | null | undefined;
      const externalUrl = node.fields.externalUrl as string | undefined;
      const src = (media && typeof media === 'object' ? media.url : undefined) || externalUrl;
      if (src) urls.push(src);
    }
  }
  return urls;
}
