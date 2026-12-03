import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getPayload, type Payload } from 'payload';
import { slugify } from '../lib/slugify';
import { ARTICLES } from '../data/articles';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface ScrapedArticleTaxonomy {
  id?: number;
  slug: string;
  title: string;
  category?: string;
  tags: string[];
}

const CATEGORY_METADATA: Record<
  string,
  { order: number; description: string }
> = {
  'Next.js Platforms': {
    order: 1,
    description:
      'Production Next.js web platforms, technical SEO architecture, Payload CMS integrations, and high-performance App Router systems.',
  },
  'E-Commerce & F&B': {
    order: 2,
    description:
      'Custom Shopify Liquid storefronts, Shopify Functions, catering checkout engines, and conversion-focused F&B commerce architectures.',
  },
  'Hospitality & Web': {
    order: 3,
    description:
      'Hospitality web architecture, table reservation funnels, Wix Studio Velo systems, and local SEO for dining brands.',
  },
  'Full-Stack & DevOps': {
    order: 4,
    description:
      'End-to-end full-stack systems, Dockerized deployments, REST API design, enterprise HRIS/ERP engineering, and software career insights.',
  },
  'Video & AI Systems': {
    order: 5,
    description:
      'Local-first AI pipelines, Whisper.cpp transcription, FFmpeg hardware-accelerated video rendering, and BullMQ background job queues.',
  },
  'Mobile Architecture': {
    order: 6,
    description:
      'Production Flutter, React Native, and Kotlin mobile architectures covering MVVM, Riverpod, BLoC, offline sync, and POS apps.',
  },
};

function truncateSeo(value: string, maxLength = 158): string {
  const cleaned = value.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

async function getDefaultOgImageId(payload: Payload): Promise<number | undefined> {
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  return existing.docs[0]?.id;
}

async function ensureCategory(
  payload: Payload,
  rawName: string,
  defaultOgId?: number
): Promise<number> {
  const name = rawName.trim();
  const slug = slugify(name);
  const metaInfo = CATEGORY_METADATA[name];
  const description =
    metaInfo?.description ||
    `Production engineering articles and technical breakdowns in ${name} by Husni Zayyin Ansori.`;

  const existing = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  });

  if (existing.docs[0]) {
    const doc = existing.docs[0];
    await payload.update({
      collection: 'categories',
      id: doc.id,
      data: {
        name,
        order: doc.order ?? metaInfo?.order ?? 99,
        description: doc.description || description,
        meta: {
          title: doc.meta?.title || `${name} — Engineering Articles | Husni Zayyin Ansori`,
          description: doc.meta?.description || truncateSeo(description),
          ...(doc.meta?.image
            ? {}
            : defaultOgId
              ? { image: defaultOgId }
              : {}),
        },
      },
    });
    return doc.id;
  }

  const created = await payload.create({
    collection: 'categories',
    data: {
      name,
      slug,
      order: metaInfo?.order ?? 99,
      description,
      meta: {
        title: `${name} — Engineering Articles | Husni Zayyin Ansori`,
        description: truncateSeo(description),
        ...(defaultOgId ? { image: defaultOgId } : {}),
      },
    },
  });
  return created.id;
}

async function ensureTag(
  payload: Payload,
  rawName: string,
  defaultOgId?: number
): Promise<number> {
  const name = rawName.trim();
  const slug = slugify(name);
  const description = `Production engineering articles, architecture case studies, and technical notes tagged with ${name} by Husni Zayyin Ansori.`;

  const existing = await payload.find({
    collection: 'tags',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  });

  if (existing.docs[0]) {
    const doc = existing.docs[0];
    await payload.update({
      collection: 'tags',
      id: doc.id,
      data: {
        description: doc.description || description,
        meta: {
          title: doc.meta?.title || `${doc.name} Articles & Engineering Notes | Husni Zayyin Ansori`,
          description: doc.meta?.description || truncateSeo(description),
          ...(doc.meta?.image
            ? {}
            : defaultOgId
              ? { image: defaultOgId }
              : {}),
        },
      },
    });
    return doc.id;
  }

  const created = await payload.create({
    collection: 'tags',
    data: {
      name,
      slug,
      description,
      meta: {
        title: `${name} Articles & Engineering Notes | Husni Zayyin Ansori`,
        description: truncateSeo(description),
        ...(defaultOgId ? { image: defaultOgId } : {}),
      },
    },
  });
  return created.id;
}

async function seedTaxonomy() {
  const snapshotPath = process.env.TAXONOMY_SNAPSHOT;
  let sourceArticles: ScrapedArticleTaxonomy[];

  if (snapshotPath && fs.existsSync(snapshotPath)) {
    console.log(`Loading scraped DB taxonomy snapshot from ${snapshotPath}...`);
    sourceArticles = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
  } else {
    console.log('No TAXONOMY_SNAPSHOT provided; using src/data/articles.ts as source...');
    sourceArticles = ARTICLES.map((a) => ({
      slug: a.slug,
      title: a.title,
      category: a.category,
      tags: a.tags,
    }));
  }

  console.log('Connecting to PostgreSQL via Payload (pushing Categories & Tags schema)...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const defaultOgId = await getDefaultOgImageId(payload);

  // 1. Seed unique Categories
  const uniqueCategoryNames = Array.from(
    new Set(
      sourceArticles
        .map((a) => a.category?.trim())
        .filter((c): c is string => Boolean(c))
    )
  );
  const categoryIdBySlug = new Map<string, number>();

  console.log(`Seeding ${uniqueCategoryNames.length} dynamic categories with SEO...`);
  for (const catName of uniqueCategoryNames) {
    const id = await ensureCategory(payload, catName, defaultOgId);
    categoryIdBySlug.set(slugify(catName), id);
    console.log(`  ✓ Category: "${catName}" -> /articles/category/${slugify(catName)} (id=${id})`);
  }

  // 2. Seed unique Tags (trimmed & deduplicated by slug)
  const tagNameBySlug = new Map<string, string>();
  for (const article of sourceArticles) {
    for (const rawTag of article.tags) {
      const cleaned = rawTag.trim();
      if (!cleaned) continue;
      const slug = slugify(cleaned);
      if (!tagNameBySlug.has(slug)) {
        tagNameBySlug.set(slug, cleaned);
      }
    }
  }

  const tagIdBySlug = new Map<string, number>();
  console.log(`Seeding ${tagNameBySlug.size} unique tags with SEO...`);
  for (const [slug, name] of tagNameBySlug.entries()) {
    const id = await ensureTag(payload, name, defaultOgId);
    tagIdBySlug.set(slug, id);
  }
  console.log(`  ✓ ${tagIdBySlug.size} tags synced with SEO metadata.`);

  // 3. Re-assign Category + Multi-Tags to every Article in DB
  console.log(`Re-assigning categories & multi-tags to ${sourceArticles.length} articles...`);
  for (const src of sourceArticles) {
    const found = await payload.find({
      collection: 'articles',
      where: { slug: { equals: src.slug } },
      limit: 1,
      depth: 0,
      draft: true,
    });

    const doc = found.docs[0];
    if (!doc) {
      console.warn(`  [warn] Article slug "${src.slug}" not found in DB, skipping.`);
      continue;
    }

    const catSlug = src.category ? slugify(src.category) : undefined;
    const categoryId = catSlug ? categoryIdBySlug.get(catSlug) : undefined;

    const tagIds = Array.from(
      new Set(
        src.tags
          .map((t) => tagIdBySlug.get(slugify(t)))
          .filter((id): id is number => typeof id === 'number')
      )
    );

    await payload.update({
      collection: 'articles',
      id: doc.id,
      data: {
        ...(categoryId ? { category: categoryId } : {}),
        tags: tagIds,
      },
    });
    console.log(
      `  ✓ Article [${src.slug}] -> categoryId=${categoryId ?? 'none'}, tags=${tagIds.length}`
    );
  }

  console.log('✅ Taxonomy migration, seeding & article reassignment completed!');
  process.exit(0);
}

seedTaxonomy().catch((err) => {
  console.error('❌ Taxonomy seed failed:', err);
  process.exit(1);
});
