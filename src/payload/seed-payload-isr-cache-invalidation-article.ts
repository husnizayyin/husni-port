import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getPayload, type Payload } from 'payload';
import { slugify } from '../lib/slugify';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface SeedCodeBlock {
  filename: string;
  language: string;
  snippet: string;
}

interface SeedSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  quote?: string;
  code?: SeedCodeBlock;
}

export const PAYLOAD_ISR_CACHE_SEED = {
  title: 'On-Demand ISR and Cache Invalidation Patterns in Payload CMS v3',
  slug: 'on-demand-isr-cache-invalidation-payload-cms-v3',
  subtitle:
    'How to wire Next.js revalidatePath and revalidateTag inside Payload CMS v3 lifecycle hooks, handle draft transitions and slug renames safely, and invalidate caches from external CLI seed scripts.',
  excerpt:
    'Pair Next.js On-Demand ISR with Payload CMS v3 afterChange and afterDelete hooks to serve public routes from CDN cache while updating pages seconds after an editor hits publish. Includes safe CLI wrappers, cache tag design, and webhook revalidation.',
  category: 'Full-Stack & DevOps',
  publishedAt: '19 Dec 2026',
  publishedIso: '2026-12-19',
  readTime: '11 min read',
  featured: true,
  accent: '#10B981',
  liveUrl: 'https://husnizayn.com/services/shopify-nextjs-developer',
  liveDomain: 'husnizayn.com',
  liveCtaLabel: 'Work with Husni on Next.js & Payload CMS Architecture',
  heroImage: {
    localPath: '/articles/payload-cms-scalability-production/img-3-isr-on-demand-revalidation.jpg',
    alt: 'On-Demand ISR and cache invalidation flow from Payload CMS v3 hooks to Next.js App Router edge cache',
    caption:
      'Event-driven cache invalidation from Payload CMS v3 afterChange and afterDelete hooks into Next.js revalidatePath and revalidateTag.',
  },
  tags: [
    'Payload CMS',
    'Next.js',
    'ISR',
    'Caching',
    'Vercel',
    'App Router',
    'TypeScript',
    'System Architecture',
  ],
  seo: {
    metaTitle: 'On-Demand ISR & Cache Invalidation Patterns in Payload CMS v3',
    metaDescription:
      'Implement Next.js On-Demand ISR with Payload CMS v3 hooks: safe revalidatePath and revalidateTag wrappers, draft and slug rename handling, and CLI webhook triggers.',
  },
  keyTakeaways: [
    'Wrap revalidatePath and revalidateTag in try/catch helpers so CLI scripts, migrations, and standalone workers do not crash outside a Next.js request context.',
    'Trigger cache invalidation in afterChange only when doc._status or previousDoc._status is published, and skip revalidation when context.disableRevalidate or autosave is active.',
    'Invalidate both the new slug and previousDoc.slug on slug edits, plus archive routes, dynamic tag/category templates, /sitemap.xml, and /llms.txt.',
    'Combine granular cache tags in unstable_cache with a timed route fallback (such as export const revalidate = 3600) and dynamicParams = true so newly seeded slugs render immediately.',
  ],
  sections: [
    {
      heading:
        'Direct Verdict: How Should You Implement On-Demand ISR in Payload CMS v3?',
      paragraphs: [
        'To serve Payload CMS v3 pages from CDN cache while reflecting editorial edits within seconds, combine three layers: route-level ISR fallback (`export const revalidate = 3600` with `export const dynamicParams = true`), tagged data queries via `unstable_cache`, and event-driven invalidation inside Payload `afterChange` and `afterDelete` collection hooks.',
        'Because Payload v3 runs inside the same Next.js App Router deployment as your frontend, your hooks can call `revalidatePath` and `revalidateTag` directly from `next/cache` without building a separate webhook service for admin edits. Wrap those calls in `try/catch` helpers so CLI scripts and database seeds that import `payload.config.ts` outside the Next.js runtime do not throw.',
        'Two edge cases cause most stale-cache bugs in production: forgetting to invalidate `previousDoc.slug` when an editor renames a URL, and assuming CLI scripts trigger Vercel edge invalidation. Handle slug renames inside `afterChange`, and expose a secret-protected `/api/revalidate` route when external scripts or CI pipelines write straight to PostgreSQL.',
      ],
    },
    {
      heading: 'Why Does Time-Based ISR Alone Fall Short for Payload CMS v3 Sites?',
      paragraphs: [
        'Setting `export const revalidate = 60` on every App Router page is easy to ship, but it creates an awkward tradeoff between database load and editorial freshness. If you set the interval low (such as 30 or 60 seconds), crawlers and background traffic keep waking your serverless functions and querying PostgreSQL even when no content has changed for days.',
        'If you raise the interval to 3600 seconds (one hour) or 86400 seconds (one day) to protect your Neon or PostgreSQL connection pool, editors complain that typo fixes, price updates, and newly published articles stay invisible until the timer expires. Worse, an unpublished or deleted document can remain live on the CDN until the next revalidation window passes.',
        'On-Demand ISR breaks that tradeoff. You keep a long fallback window (`revalidate = 3600` or longer) so anonymous readers hit cached HTML on Vercel Edge, while Payload hooks purge only the affected routes and cache tags the moment a published record changes.',
      ],
    },
    {
      heading: 'How Do You Write Safe Revalidation Helpers That Do Not Break CLI Scripts?',
      paragraphs: [
        'In Payload CMS v3, collection configs are imported in two very different environments: inside Next.js server requests (where `next/cache` has an active request store) and inside standalone Node.js processes such as `npx tsx` seed scripts, data migrations, and integration tests.',
        'If your `afterChange` hook calls `revalidatePath` or `revalidateTag` directly without a guard, any CLI script that calls `payload.create` or `payload.update` will throw `Error: Invariant: static generation store missing`. Wrapping both functions in small `safeRevalidatePath` and `safeRevalidateTag` utilities isolates that boundary cleanly.',
        'Centralizing route and tag invalidation in one module (such as `src/payload/revalidate.ts`, which I use on `husnizayn.com`) also prevents drift. When you add a new machine-readable route like `/llms.txt` or `/llms-full.txt`, you add it in one function instead of hunting across five collection files.',
      ],
      code: {
        filename: 'src/payload/revalidate.ts',
        language: 'typescript',
        snippet: `import { revalidatePath, revalidateTag } from 'next/cache';

export function safeRevalidatePath(path: string, type?: 'page' | 'layout') {
  try {
    if (type) {
      revalidatePath(path, type);
    } else {
      revalidatePath(path);
    }
  } catch {
    // Expected when invoked from CLI seed scripts or migrations outside Next.js.
  }
}

export function safeRevalidateTag(tag: string) {
  try {
    revalidateTag(tag);
  } catch {
    // Expected outside Next.js request context.
  }
}

export function revalidateArticleRoutes(slug?: string | null) {
  safeRevalidatePath('/');
  safeRevalidatePath('/articles');
  safeRevalidatePath('/articles/tag/[slug]', 'page');
  safeRevalidatePath('/articles/category/[slug]', 'page');
  safeRevalidatePath('/sitemap.xml');
  safeRevalidatePath('/llms.txt');
  safeRevalidatePath('/llms-full.txt');

  if (slug) {
    safeRevalidatePath(\`/articles/\${slug}\`);
    safeRevalidateTag(\`article-\${slug}\`);
  }

  safeRevalidateTag('articles');
  safeRevalidateTag('tags');
  safeRevalidateTag('categories');
}`,
      },
      quote:
        'Notice the second argument on revalidatePath("/articles/tag/[slug]", "page"). Passing "page" tells Next.js to invalidate all cached dynamic pages matching that route pattern rather than looking for a literal bracket path.',
    },
    {
      heading: 'How Should afterChange and afterDelete Hooks Handle Drafts, Unpublishes, and Slug Renames?',
      paragraphs: [
        'Payload collections with `versions: { drafts: true }` fire `afterChange` on every draft save and autosave. If you purge the cache unconditionally inside `afterChange`, a writer editing an unpublished draft triggers unnecessary cache rebuilds for public visitors.',
        'Check both `doc._status` and `previousDoc._status`. You want to revalidate in three cases: a new document is published (`doc._status === "published"`), a published document is edited while staying published, or a previously published document is reverted to draft (`previousDoc._status === "published"`). Checking `doc?._status === "published" || previousDoc?._status === "published"` covers all three transitions cleanly.',
        'Two additional guards keep production saves fast and predictable. First, honor a `context.disableRevalidate` flag so batch import scripts or bulk backfills can opt out of per-row invalidation and purge once at the end. Second, skip `req.query?.autosave` or `context.autosave` when drafts are enabled. Third, if `previousDoc?.slug` differs from `doc?.slug`, invalidate the old slug path as well so the stale URL stops serving cached HTML and returns 404 or hits your redirect rule.',
      ],
      code: {
        filename: 'src/payload/collections/Articles.ts',
        language: 'typescript',
        snippet: `import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';
import { revalidateArticleRoutes } from '../revalidate';

export const revalidateArticleAfterChange: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  req: { context },
}) => {
  if (context?.disableRevalidate || context?.autosave) {
    return doc;
  }

  const isPublished = doc?._status === 'published';
  const wasPublished = previousDoc?._status === 'published';

  if (isPublished || wasPublished) {
    revalidateArticleRoutes(doc?.slug);

    if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
      revalidateArticleRoutes(previousDoc.slug);
    }
  }

  return doc;
};

export const revalidateArticleAfterDelete: CollectionAfterDeleteHook = ({
  doc,
  req: { context },
}) => {
  if (!context?.disableRevalidate) {
    revalidateArticleRoutes(doc?.slug);
  }
  return doc;
};`,
      },
      bullets: [
        'Publish transition: doc._status is published, so the new detail page, archive listing, taxonomy pages, and sitemap refresh.',
        'Unpublish transition: previousDoc._status was published, so the removed URL is purged instead of lingering on the CDN.',
        'Slug rename: both doc.slug and previousDoc.slug are invalidated so the old path does not stay cached.',
        'Draft autosave: neither status is published (or context.autosave is set), so zero cache purges run.',
      ],
    },
    {
      heading: 'When Should You Use revalidateTag vs revalidatePath with Payload Local API?',
      paragraphs: [
        'Payload v3 queries run through the Local API (`payload.find`, `payload.findGlobal`), not `fetch()`. Because Local API calls hit PostgreSQL directly instead of the Next.js patched `fetch`, Next.js does not automatically attach cache tags to them unless you wrap the query in `unstable_cache` (or Next.js `"use cache"` with `cacheTag` on newer Next.js releases).',
        'Use `revalidateTag` when the same dataset appears across many routes. A global navigation document (`SiteProfile` or `Header`) is read by every page on your site. Wrapping `getSiteProfile()` in `unstable_cache` with tag `site-profile` lets a single `revalidateTag("site-profile")` invalidate that data everywhere without calling `revalidatePath("/", "layout")` on every minor edit.',
        'Use `revalidatePath` when you want to flush the Full Route Cache for specific URLs such as `/articles/[slug]`, `/sitemap.xml`, and `/llms.txt`. In practice, pairing both gives you predictable behavior: `revalidateTag` clears shared Local API data caches, and `revalidatePath` ensures static HTML and route handlers regenerate cleanly.',
      ],
      code: {
        filename: 'src/lib/cms.ts',
        language: 'typescript',
        snippet: `import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import configPromise from '@payload-config';

export const getPublishedArticles = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise });
    const result = await payload.find({
      collection: 'articles',
      where: { _status: { equals: 'published' } },
      sort: '-publishedIso',
      depth: 1,
      limit: 100,
    });
    return result.docs;
  },
  ['published-articles-list'],
  {
    tags: ['articles', 'portfolio-home'],
    revalidate: 3600,
  }
);

export const getPublishedArticleBySlug = (slug: string) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config: configPromise });
      const result = await payload.find({
        collection: 'articles',
        where: {
          slug: { equals: slug },
          _status: { equals: 'published' },
        },
        depth: 2,
        limit: 1,
      });
      return result.docs[0] ?? null;
    },
    [\`published-article-\${slug}\`],
    {
      tags: ['articles', \`article-\${slug}\`],
      revalidate: 3600,
    }
  )();`,
      },
    },
    {
      heading: 'How Do You Trigger Cache Revalidation When CLI Scripts or External Workers Write to Payload?',
      paragraphs: [
        'One limitation surprises almost every team the first time they run a seed script or scheduled cron sync against production Neon PostgreSQL: `revalidatePath` and `revalidateTag` only invalidate the Next.js cache when executed inside the deployed Vercel (or Node.js) server runtime.',
        'When you run `npx tsx src/payload/seed-article.ts` from your laptop or GitHub Actions, the database row is created immediately, and `safeRevalidatePath` silently catches the missing Next.js request context. If `export const dynamicParams = true` is set on `/articles/[slug]/page.tsx`, visiting the brand-new slug works right away because that URL was not previously cached. However, `/articles`, `/`, and `/sitemap.xml` are already cached and will stay stale until their `revalidate` timer expires.',
        'To make external writes refresh cached listings immediately, add a small `POST /api/revalidate` route protected by a shared secret header (`REVALIDATE_SECRET`) and call it at the end of your seed script or CI job. Keep the endpoint allowlisted to specific collection types or path prefixes so a leaked secret cannot trigger unbounded invalidations.',
      ],
      code: {
        filename: 'src/app/api/revalidate/route.ts',
        language: 'typescript',
        snippet: `import { NextRequest, NextResponse } from 'next/server';
import { revalidateArticleRoutes, revalidatePortfolioHome } from '@/payload/revalidate';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret');
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    scope?: 'articles' | 'home';
    slug?: string;
  };

  if (body.scope === 'home') {
    revalidatePortfolioHome();
    return NextResponse.json({ revalidated: true, scope: 'home' });
  }

  revalidateArticleRoutes(body.slug);
  return NextResponse.json({
    revalidated: true,
    scope: 'articles',
    slug: body.slug ?? null,
  });
}`,
      },
    },
    {
      heading: 'What Common Cache Invalidation Pitfalls Break Production Payload CMS v3 Apps?',
      paragraphs: [
        'Even with hooks wired up, several subtle Next.js App Router behaviors can cause either stale pages or accidental dynamic rendering (zero caching). Checking these five points during staging review saves hours of debugging in production.',
      ],
      bullets: [
        'Calling cookies() or headers() in a shared root layout forces every child route into dynamic rendering, silently disabling ISR across the whole site. Keep draftMode() or session checks scoped to preview routes and /admin.',
        'Forgetting dynamicParams = true on detail routes means newly published slugs return 404 until the next full Vercel build runs.',
        'Awaiting slow third-party HTTP calls (like IndexNow pings, Slack alerts, or Algolia syncs) synchronously inside afterChange hooks delays the admin Save button and holds the PostgreSQL transaction open. Fire non-critical side effects without blocking the hook or offload them via Vercel waitUntil.',
        'Caching empty or error fallbacks inside unstable_cache can pin a temporary database hiccup for an entire hour. Let genuine DB errors throw inside the cached fetcher so Next.js serves stale-while-revalidate content instead of caching an empty array.',
        'Skipping taxonomy collections (Tags and Categories) leaves stale tag names or descriptions on archive pages after an editor renames a category. Attach afterChange and afterDelete hooks to taxonomy collections too.',
      ],
    },
    {
      heading: 'Frequently Asked Questions About On-Demand ISR in Payload CMS v3',
      paragraphs: [
        'Do I need a separate webhook server to trigger Next.js revalidation from Payload CMS v3? No. When Payload v3 is embedded in your Next.js App Router project, `afterChange` and `afterDelete` hooks execute inside the same Next.js server process and can call `revalidatePath` and `revalidateTag` directly. You only need an HTTP `/api/revalidate` endpoint when external CLI scripts, workers, or CI pipelines write directly to PostgreSQL.',
        'Should I call revalidatePath("/", "layout") on every article publish? Avoid doing that for routine content updates. Layout-level invalidation at the root purges every cached page on your site at once, which creates a burst of database queries when crawlers and visitors hit uncached routes simultaneously. Target the exact article path, archive routes, and specific cache tags instead.',
        'Why does a newly seeded article load on /articles/[slug] even before /articles lists it? When `dynamicParams = true` is enabled on `/articles/[slug]/page.tsx`, Next.js renders any previously unseen slug on demand on the first request and caches the result. The `/articles` index page already has a cached HTML entry, so it updates only after `revalidatePath("/articles")` runs on the server or its `revalidate` window elapses.',
        'How does On-Demand ISR affect PostgreSQL connection pooling on Vercel and Neon? Serving anonymous traffic from Vercel Edge cache removes the vast majority of read queries from PostgreSQL. Your Neon pooler then handles only cache regenerations, Payload Admin edits, and authenticated API requests, keeping connection usage predictable during traffic spikes.',
      ],
    },
  ] as SeedSection[],
};

function makeTextNode(text: string, format = 0) {
  return {
    detail: 0,
    format,
    mode: 'normal',
    style: '',
    text,
    type: 'text',
    version: 1,
  };
}

function parseInlineNodes(text: string) {
  const nodes: ReturnType<typeof makeTextNode>[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(makeTextNode(text.slice(lastIndex, match.index), 0));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(makeTextNode(token.slice(2, -2), 1));
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(makeTextNode(token.slice(1, -1), 16));
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(makeTextNode(text.slice(lastIndex), 0));
  }

  return nodes.length > 0 ? nodes : [makeTextNode(text, 0)];
}

async function ensureLocalImageUploaded(
  payload: Payload,
  localPublicPath: string,
  alt: string,
  caption: string
): Promise<number | undefined> {
  const relPath = localPublicPath.replace(/^\//, '');
  const absPath = path.resolve(process.cwd(), 'public', relPath);
  const cleanFilename = path.basename(absPath);

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: cleanFilename } },
    limit: 1,
  });

  if (existing.docs[0]) {
    return existing.docs[0].id;
  }

  if (!fs.existsSync(absPath)) {
    console.warn(`  [warn] Local image not found: ${absPath}`);
    return undefined;
  }

  const buffer = fs.readFileSync(absPath);
  const ext = path.extname(cleanFilename).toLowerCase();
  const mimetype =
    ext === '.png'
      ? 'image/png'
      : ext === '.webp'
        ? 'image/webp'
        : ext === '.svg'
          ? 'image/svg+xml'
          : 'image/jpeg';

  const created = await payload.create({
    collection: 'media',
    data: { alt, caption },
    file: {
      data: buffer,
      mimetype,
      name: cleanFilename,
      size: buffer.length,
    },
  });
  return created.id;
}

function extractTextFromLexical(node: unknown): string {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'object') {
    const n = node as Record<string, unknown>;
    if (typeof n.text === 'string') return n.text;
    if (Array.isArray(n.children)) return n.children.map(extractTextFromLexical).join(' ');
    if (n.root) return extractTextFromLexical(n.root);
  }
  return '';
}

function buildLexicalContent() {
  const children: { type: string; version: number; [k: string]: unknown }[] = [];

  for (const sec of PAYLOAD_ISR_CACHE_SEED.sections) {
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
        children: sec.bullets.map((bullet, idx) => ({
          type: 'listitem',
          direction: 'ltr',
          format: '',
          indent: 0,
          value: idx + 1,
          version: 1,
          children: parseInlineNodes(bullet),
        })),
      });
    }
  }

  return {
    root: {
      type: 'root',
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
      children,
    },
  };
}

async function ensureCategory(payload: Payload, name: string): Promise<number> {
  const slug = slugify(name);
  const existing = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const created = await payload.create({
    collection: 'categories',
    data: {
      name,
      slug,
      meta: {
        title: `${name}: Engineering Articles | Husni Zayyin Ansori`,
        description: `Explore ${name} articles and production architecture breakdowns by Husni Zayyin Ansori.`,
      },
    },
  });
  return created.id;
}

async function ensureTag(
  payload: Payload,
  name: string,
  defaultOgId?: number
): Promise<number> {
  const cleaned = name.trim();
  const slug = slugify(cleaned);
  const existing = await payload.find({
    collection: 'tags',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const description = `Production engineering articles, architecture case studies, and technical notes tagged with ${cleaned} by Husni Zayyin Ansori.`;
  const created = await payload.create({
    collection: 'tags',
    data: {
      name: cleaned,
      slug,
      description,
      meta: {
        title: `${cleaned} Articles & Engineering Notes | Husni Zayyin Ansori`,
        description: description.slice(0, 158),
        ...(defaultOgId ? { image: defaultOgId } : {}),
      },
    },
  });
  console.log(`  + Created new Tag: "${cleaned}" (/articles/tag/${slug})`);
  return created.id;
}

async function seedPayloadIsrCacheArticle() {
  console.log('Connecting to husni-port PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    PAYLOAD_ISR_CACHE_SEED.heroImage.localPath,
    PAYLOAD_ISR_CACHE_SEED.heroImage.alt,
    PAYLOAD_ISR_CACHE_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, PAYLOAD_ISR_CACHE_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        PAYLOAD_ISR_CACHE_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
      )
    )
  );

  const lexicalContent = buildLexicalContent();
  const plainText = extractTextFromLexical(lexicalContent);
  const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;
  console.log(`  Verified article body word count: ${wordCount} words`);

  if (wordCount < 1300) {
    throw new Error(`Article word count (${wordCount}) is below 1,300 words!`);
  }

  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: PAYLOAD_ISR_CACHE_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: PAYLOAD_ISR_CACHE_SEED.slug,
    title: PAYLOAD_ISR_CACHE_SEED.title,
    subtitle: PAYLOAD_ISR_CACHE_SEED.subtitle,
    excerpt: PAYLOAD_ISR_CACHE_SEED.excerpt,
    category: categoryId,
    publishedAt: PAYLOAD_ISR_CACHE_SEED.publishedAt,
    publishedIso: PAYLOAD_ISR_CACHE_SEED.publishedIso,
    readTime: PAYLOAD_ISR_CACHE_SEED.readTime,
    featured: PAYLOAD_ISR_CACHE_SEED.featured,
    accent: PAYLOAD_ISR_CACHE_SEED.accent,
    liveUrl: PAYLOAD_ISR_CACHE_SEED.liveUrl,
    liveDomain: PAYLOAD_ISR_CACHE_SEED.liveDomain,
    liveCtaLabel: PAYLOAD_ISR_CACHE_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: PAYLOAD_ISR_CACHE_SEED.heroImage.localPath,
      alt: PAYLOAD_ISR_CACHE_SEED.heroImage.alt,
      caption: PAYLOAD_ISR_CACHE_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: PAYLOAD_ISR_CACHE_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: PAYLOAD_ISR_CACHE_SEED.seo.metaTitle,
      description: PAYLOAD_ISR_CACHE_SEED.seo.metaDescription,
      ...(heroMediaId || defaultOgId ? { image: heroMediaId || defaultOgId } : {}),
    },
    _status: 'published' as const,
  };

  if (existing.docs[0]) {
    await payload.update({
      collection: 'articles',
      id: existing.docs[0].id,
      data,
    });
    console.log(
      `Updated & published existing article [${PAYLOAD_ISR_CACHE_SEED.slug}] (id=${existing.docs[0].id})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(
      `Created & published new article [${PAYLOAD_ISR_CACHE_SEED.slug}] (id=${created.id})`
    );
  }

  process.exit(0);
}

seedPayloadIsrCacheArticle().catch((err) => {
  console.error('Failed to seed Payload ISR cache invalidation article:', err);
  process.exit(1);
});
