import crypto from 'crypto';
import fs from 'fs';
import dotenv from 'dotenv';
import path from 'path';
import { getPayload, type Payload } from 'payload';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import { ARTICLES, type ArticleSection } from '../data/articles';
import { CAREER_TIMELINE, CASE_STUDIES } from '../data/experience';
import { TECH_STACK } from '../data/techStack';
import { CURATED_REPOSITORIES, FALLBACK_CONTRIBUTION_TOTALS } from '../data/repositories';
import { PROFILE } from '../data/profile';
import { TECH_ICON_MAP } from '../lib/tech-icons';
import { slugify } from '../lib/slugify';
import type { TECH_ICON_KEYS } from './collections/TechStack';

type TechIconKey = (typeof TECH_ICON_KEYS)[number];

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.pdf') return 'application/pdf';
  return 'application/octet-stream';
}

function toMediaFilename(publicSrc: string): string {
  const rel = publicSrc.replace(/^\/+/, '').replace(/^articles\//, '');
  return rel.replace(/\//g, '-');
}

async function ensureMediaUploaded(
  payload: Payload,
  publicSrc: string,
  alt: string,
  caption: string | undefined,
  cache: Map<string, number>
): Promise<number | undefined> {
  if (cache.has(publicSrc)) {
    return cache.get(publicSrc);
  }

  const absPath = path.resolve(process.cwd(), 'public', publicSrc.replace(/^\/+/, ''));
  if (!fs.existsSync(absPath)) {
    console.warn(`  [warn] Local image not found: ${absPath}`);
    return undefined;
  }

  const cleanFilename = toMediaFilename(publicSrc);

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: cleanFilename } },
    limit: 1,
  });

  if (existing.docs[0]) {
    const id = existing.docs[0].id;
    cache.set(publicSrc, id);
    return id;
  }

  const buffer = fs.readFileSync(absPath);
  const mimetype = getMimeType(absPath);

  console.log(`  Uploading ${publicSrc} -> R2 (${cleanFilename})...`);
  const created = await payload.create({
    collection: 'media',
    data: {
      alt: alt || cleanFilename,
      caption: caption || undefined,
    },
    file: {
      data: buffer,
      mimetype,
      name: cleanFilename,
      size: buffer.length,
    },
  });

  cache.set(publicSrc, created.id);
  return created.id;
}

function makeTextNode(text: string, format = 0) {
  return {
    type: 'text',
    detail: 0,
    format,
    mode: 'normal',
    style: '',
    text,
    version: 1,
  };
}

function makeLinkNode(label: string, url: string, bold = false) {
  return {
    type: 'link',
    id: crypto.randomUUID(),
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 3,
    fields: {
      linkType: 'custom',
      newTab: true,
      url,
    },
    children: [makeTextNode(label, bold ? 1 : 0)],
  };
}

function parseInlineNodes(input: string, inheritedFormat = 0): Record<string, unknown>[] {
  const nodes: Record<string, unknown>[] = [];
  // Order matters: bold-wrapped links first, then links, then bold, then italic, then inline code
  const tokenRegex =
    /\*\*\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(makeTextNode(input.slice(lastIndex, match.index), inheritedFormat));
    }

    if (match[1] && match[2]) {
      // **[Label](https://...)**
      nodes.push(makeLinkNode(match[1], match[2], true));
    } else if (match[3] && match[4]) {
      // [Label](https://...)
      nodes.push(makeLinkNode(match[3], match[4], Boolean(inheritedFormat & 1)));
    } else if (match[5]) {
      // **bold** — recurse so any nested links or italics inside bold also become Lexical nodes
      nodes.push(...parseInlineNodes(match[5], inheritedFormat | 1));
    } else if (match[6]) {
      // *italic*
      nodes.push(...parseInlineNodes(match[6], inheritedFormat | 2));
    } else if (match[7]) {
      // `code`
      nodes.push(makeTextNode(match[7], inheritedFormat | 16));
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(makeTextNode(input.slice(lastIndex), inheritedFormat));
  }

  return nodes.length > 0 ? nodes : [makeTextNode(input, inheritedFormat)];
}

async function sectionsToLexical(
  sections: ArticleSection[],
  payload: Payload,
  mediaCache: Map<string, number>
) {
  const children: { type: string; version: number; [k: string]: unknown }[] = [];

  for (const sec of sections) {
    children.push({
      type: 'heading',
      tag: 'h2',
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      children: [makeTextNode(sec.heading)],
    });

    for (const p of sec.paragraphs) {
      children.push({
        type: 'paragraph',
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        textStyle: '',
        version: 1,
        children: parseInlineNodes(p),
      });
    }

    if (sec.quote) {
      children.push({
        type: 'quote',
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: parseInlineNodes(sec.quote),
      });
    }

    if (sec.bullets && sec.bullets.length > 0) {
      children.push({
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: sec.bullets.map((b, idx) => ({
          type: 'listitem',
          value: idx + 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
          children: parseInlineNodes(b),
        })),
      });
    }

    if (sec.images && sec.images.length > 0) {
      for (const img of sec.images) {
        const mediaId = await ensureMediaUploaded(
          payload,
          img.src,
          img.alt,
          img.caption,
          mediaCache
        );
        children.push({
          type: 'block',
          format: '',
          version: 2,
          fields: {
            id: crypto.randomUUID(),
            blockName: '',
            blockType: 'articleImage',
            ...(mediaId ? { media: mediaId } : {}),
            externalUrl: img.src,
            alt: img.alt,
            caption: img.caption ?? '',
          },
        });
      }
    }

    if (sec.code) {
      children.push({
        type: 'block',
        format: '',
        version: 2,
        fields: {
          id: crypto.randomUUID(),
          blockName: '',
          blockType: 'codeBlock',
          filename: sec.code.filename,
          language: sec.code.language,
          snippet: sec.code.snippet,
        },
      });
    }
  }

  return {
    root: {
      type: 'root',
      children,
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
    },
  };
}

function findIconKey(iconComponent: unknown): TechIconKey {
  for (const [key, comp] of Object.entries(TECH_ICON_MAP)) {
    if (comp === iconComponent) {
      return key as TechIconKey;
    }
  }
  return 'TbApi';
}

function truncateSeo(value: string, maxLength = 158): string {
  const cleaned = value.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

async function seed() {
  console.log('Connecting to Neon PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const mediaCache = new Map<string, number>();
  const defaultOgMediaId = await ensureMediaUploaded(
    payload,
    '/og-image.jpg',
    'Husni Zayyin Ansori — Software Engineer | Web, Mobile & Enterprise Systems',
    'Open Graph banner for husnizayn.com',
    mediaCache
  );

  // 1. Seed Site Profile Global
  console.log('Seeding Site Profile global...');
  await payload.updateGlobal({
    slug: 'site-profile',
    data: {
      name: PROFILE.name,
      shortName: PROFILE.shortName,
      handle: PROFILE.handle,
      githubHandle: PROFILE.githubHandle,
      role: PROFILE.role,
      tagline: PROFILE.tagline,
      location: PROFILE.location,
      timezone: PROFILE.timezone,
      availability: PROFILE.availability,
      email: PROFILE.email,
      cvUrl: PROFILE.cvUrl,
      heroHeadline: PROFILE.heroHeadline,
      heroSubheadline: PROFILE.heroSubheadline,
      education: {
        university: 'Universitas 17 Agustus 1945 Surabaya',
        degree: 'Bachelor of Informatics Engineering',
        gpa: '3.31 / 4.00',
        thesis:
          'Final Project: Developed an integrated Warehouse Management System (WMS) and Courier Management System.',
      },
      ledger: PROFILE.ledger.map((l) => ({
        label: l.label,
        value: l.value,
        detail: l.detail,
      })),
      socials: PROFILE.socials.map((s) => ({
        platformId: s.id,
        label: s.label,
        href: s.href,
      })),
      fallbackContributionTotals: Object.entries(FALLBACK_CONTRIBUTION_TOTALS).map(
        ([year, total]) => ({ year, total })
      ),
      meta: {
        title: 'Husni Zayyin Ansori — Software Engineer | Web, Mobile & Enterprise Systems',
        description: truncateSeo(
          'Official portfolio & engineering articles of Husni Zayyin Ansori (Husni Zayn) — Software Engineer in Jakarta building Next.js web platforms, Flutter apps, Shopify stores & ERP systems.'
        ),
        ...(defaultOgMediaId ? { image: defaultOgMediaId } : {}),
      },
    },
  });

  // 2. Seed Articles + Upload All Article Images to R2 (Media Collection)
  const categoryCache = new Map<string, number>();
  const tagCache = new Map<string, number>();

  async function ensureCategoryId(rawName: string): Promise<number> {
    const name = rawName.trim();
    const slug = slugify(name);
    if (categoryCache.has(slug)) return categoryCache.get(slug)!;
    const existing = await payload.find({
      collection: 'categories',
      where: { slug: { equals: slug } },
      limit: 1,
    });
    if (existing.docs[0]) {
      categoryCache.set(slug, existing.docs[0].id);
      return existing.docs[0].id;
    }
    const created = await payload.create({
      collection: 'categories',
      data: {
        name,
        slug,
        meta: {
          title: `${name} — Engineering Articles | Husni Zayyin Ansori`,
          description: truncateSeo(
            `Explore ${name} articles and production architecture case studies by Husni Zayyin Ansori.`
          ),
          ...(defaultOgMediaId ? { image: defaultOgMediaId } : {}),
        },
      },
    });
    categoryCache.set(slug, created.id);
    return created.id;
  }

  async function ensureTagId(rawName: string): Promise<number> {
    const name = rawName.trim();
    const slug = slugify(name);
    if (tagCache.has(slug)) return tagCache.get(slug)!;
    const existing = await payload.find({
      collection: 'tags',
      where: { slug: { equals: slug } },
      limit: 1,
    });
    if (existing.docs[0]) {
      tagCache.set(slug, existing.docs[0].id);
      return existing.docs[0].id;
    }
    const created = await payload.create({
      collection: 'tags',
      data: {
        name,
        slug,
        meta: {
          title: `${name} Articles & Engineering Notes | Husni Zayyin Ansori`,
          description: truncateSeo(
            `Production engineering articles and technical notes tagged with ${name} by Husni Zayyin Ansori.`
          ),
          ...(defaultOgMediaId ? { image: defaultOgMediaId } : {}),
        },
      },
    });
    tagCache.set(slug, created.id);
    return created.id;
  }

  console.log(`Seeding ${ARTICLES.length} articles & uploading images to Cloudflare R2...`);
  for (const article of ARTICLES) {
    const existing = await payload.find({
      collection: 'articles',
      where: { slug: { equals: article.slug } },
      limit: 1,
    });

    const heroMediaId = article.heroImage
      ? await ensureMediaUploaded(
          payload,
          article.heroImage.src,
          article.heroImage.alt,
          article.heroImage.caption,
          mediaCache
        )
      : undefined;

    const categoryId = await ensureCategoryId(article.category);
    const tagIds = Array.from(
      new Set(await Promise.all(article.tags.map((t) => ensureTagId(t))))
    );

    const lexicalContent = await sectionsToLexical(article.sections, payload, mediaCache);

    const data = {
      slug: article.slug,
      title: article.title,
      subtitle: article.subtitle,
      excerpt: article.excerpt,
      category: categoryId,
      publishedAt: article.publishedAt,
      publishedIso: article.publishedIso,
      readTime: article.readTime,
      featured: article.featured,
      accent: article.accent,
      liveUrl: article.liveUrl,
      liveDomain: article.liveDomain,
      liveCtaLabel: article.liveCtaLabel,
      repoName: article.repoName,
      repoUrl: article.repoUrl,
      heroImage: article.heroImage
        ? {
            ...(heroMediaId ? { media: heroMediaId } : {}),
            url: article.heroImage.src,
            alt: article.heroImage.alt,
            caption: article.heroImage.caption,
          }
        : undefined,
      tags: tagIds,
      keyTakeaways: article.keyTakeaways.map((point) => ({ point })),
      content: lexicalContent,
      meta: {
        title: `${article.title} | Husni Zayyin Ansori`,
        description: truncateSeo(article.excerpt || article.subtitle),
        ...(heroMediaId || defaultOgMediaId ? { image: heroMediaId || defaultOgMediaId } : {}),
      },
      _status: 'published' as const,
    };

    if (existing.docs[0]) {
      await payload.update({
        collection: 'articles',
        id: existing.docs[0].id,
        data,
      });
    } else {
      await payload.create({
        collection: 'articles',
        data,
      });
    }
  }

  // 3. Seed Case Studies
  console.log(`Seeding ${CASE_STUDIES.length} case studies...`);
  for (let i = 0; i < CASE_STUDIES.length; i++) {
    const cs = CASE_STUDIES[i]!;
    const existing = await payload.find({
      collection: 'case-studies',
      where: { slug: { equals: cs.id } },
      limit: 1,
    });

    const data = {
      order: i + 1,
      slug: cs.id,
      indexLabel: cs.index,
      title: cs.title,
      subtitle: cs.subtitle,
      client: cs.client,
      location: cs.location,
      period: cs.period,
      role: cs.role,
      accent: cs.accent,
      productsCount: cs.productsCount,
      heroMetric: cs.heroMetric,
      heroMetricLabel: cs.heroMetricLabel,
      summary: cs.summary,
      challenge: cs.challenge,
      architecture: cs.architecture.map((item) => ({ item })),
      outcomes: cs.outcomes.map((o) => ({ value: o.value, label: o.label })),
      deliverables: cs.deliverables.map((d) => ({
        name: d.name,
        stack: d.stack,
        detail: d.detail,
        url: d.url,
        linkType: d.linkType,
      })),
      tags: cs.tags.map((tag) => ({ tag })),
      meta: {
        title: `${cs.title} — ${cs.client} Case Study | Husni Zayyin Ansori`,
        description: truncateSeo(cs.summary || cs.subtitle),
        ...(defaultOgMediaId ? { image: defaultOgMediaId } : {}),
      },
    };

    if (existing.docs[0]) {
      await payload.update({ collection: 'case-studies', id: existing.docs[0].id, data });
    } else {
      await payload.create({ collection: 'case-studies', data });
    }
  }

  // 4. Seed Experiences
  console.log(`Seeding ${CAREER_TIMELINE.length} career experiences...`);
  for (let i = 0; i < CAREER_TIMELINE.length; i++) {
    const exp = CAREER_TIMELINE[i]!;
    const existing = await payload.find({
      collection: 'experiences',
      where: {
        and: [
          { company: { equals: exp.company } },
          { period: { equals: exp.period } },
        ],
      },
      limit: 1,
    });

    const data = {
      order: i + 1,
      company: exp.company,
      location: exp.location,
      workMode: exp.workMode,
      role: exp.role,
      period: exp.period,
      accent: exp.accent,
      headline: exp.headline,
      description: exp.description,
      highlights: exp.highlights.map((text) => ({ text })),
      stack: exp.stack.map((tech) => ({ tech })),
      metrics: exp.metrics.map((m) => ({ value: m.value, label: m.label })),
    };

    if (existing.docs[0]) {
      await payload.update({ collection: 'experiences', id: existing.docs[0].id, data });
    } else {
      await payload.create({ collection: 'experiences', data });
    }
  }

  // 5. Seed Tech Stack
  console.log(`Seeding ${TECH_STACK.length} tech stack items...`);
  for (let i = 0; i < TECH_STACK.length; i++) {
    const item = TECH_STACK[i]!;
    const existing = await payload.find({
      collection: 'tech-stack',
      where: { name: { equals: item.name } },
      limit: 1,
    });

    const data = {
      order: i + 1,
      name: item.name,
      category: item.category,
      color: item.color,
      role: item.role,
      iconKey: findIconKey(item.Icon),
    };

    if (existing.docs[0]) {
      await payload.update({ collection: 'tech-stack', id: existing.docs[0].id, data });
    } else {
      await payload.create({ collection: 'tech-stack', data });
    }
  }

  // 6. Seed Repositories
  console.log(`Seeding ${CURATED_REPOSITORIES.length} curated repositories...`);
  for (let i = 0; i < CURATED_REPOSITORIES.length; i++) {
    const repo = CURATED_REPOSITORIES[i]!;
    const existing = await payload.find({
      collection: 'repositories',
      where: { name: { equals: repo.name } },
      limit: 1,
    });

    const data = {
      order: i + 1,
      name: repo.name,
      description: repo.description,
      language: repo.language,
      category: repo.category,
      stars: repo.stars,
      forks: repo.forks,
      topics: repo.topics.map((topic) => ({ topic })),
      htmlUrl: repo.html_url,
      homepage: repo.homepage,
      updatedAtDate: repo.updated_at,
    };

    if (existing.docs[0]) {
      await payload.update({ collection: 'repositories', id: existing.docs[0].id, data });
    } else {
      await payload.create({ collection: 'repositories', data });
    }
  }

  console.log('✅ Seed completed successfully!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
