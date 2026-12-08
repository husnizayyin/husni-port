import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getPayload, type Payload } from 'payload';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

function truncateSeo(value: string, maxLength = 158): string {
  const cleaned = value.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

async function ensureDefaultOgImage(payload: Payload): Promise<number | undefined> {
  const filename = 'og-image.jpg';
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
  });

  if (existing.docs[0]) {
    return existing.docs[0].id;
  }

  const absPath = path.resolve(process.cwd(), 'public', filename);
  if (!fs.existsSync(absPath)) {
    console.warn(`  [warn] ${absPath} not found; skipping default OG upload.`);
    return undefined;
  }

  const buffer = fs.readFileSync(absPath);
  console.log(`  Uploading /${filename} to Media collection...`);
  const created = await payload.create({
    collection: 'media',
    data: {
      alt: 'Husni Zayyin Ansori — Software Engineer | Web, Mobile & Enterprise Systems',
      caption: 'Default Open Graph image for husnizayn.com',
    },
    file: {
      data: buffer,
      mimetype: 'image/jpeg',
      name: filename,
      size: buffer.length,
    },
  });

  return created.id;
}

function getMediaId(val: unknown): number | undefined {
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && 'id' in val && typeof (val as { id: unknown }).id === 'number') {
    return (val as { id: number }).id;
  }
  return undefined;
}

async function seedSeo() {
  console.log('Connecting to PostgreSQL via Payload (syncing SEO schema)...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const defaultOgId = await ensureDefaultOgImage(payload);

  // 1. Backfill Site Profile SEO metadata
  console.log('Checking Site Profile SEO metadata...');
  const siteProfile = await payload.findGlobal({
    slug: 'site-profile',
    depth: 0,
  });

  const cleanHandle = (siteProfile.handle || '@husnizayn').replace(/^@/, '').trim();
  const existingSiteTitle = siteProfile.meta?.title?.trim() || '';
  const existingSiteDesc = siteProfile.meta?.description?.trim() || '';

  const siteMetaTitle =
    existingSiteTitle && existingSiteTitle.toLowerCase().includes(cleanHandle.toLowerCase())
      ? existingSiteTitle
      : `${siteProfile.name} (${siteProfile.shortName}) — Software Engineer | ${cleanHandle}`;
  const siteMetaDescription =
    existingSiteDesc && existingSiteDesc.toLowerCase().includes(cleanHandle.toLowerCase())
      ? existingSiteDesc
      : truncateSeo(
          `Official portfolio of ${siteProfile.name} (${cleanHandle} / ${siteProfile.shortName}) — ${siteProfile.role} in ${siteProfile.location} building Next.js, Flutter, Shopify & ERP systems.`
        );
  const siteMetaImage = getMediaId(siteProfile.meta?.image) ?? defaultOgId;

  await payload.updateGlobal({
    slug: 'site-profile',
    data: {
      meta: {
        title: siteMetaTitle,
        description: siteMetaDescription,
        ...(siteMetaImage ? { image: siteMetaImage } : {}),
      },
    },
  });
  console.log(`  ✓ Site Profile meta synced: "${siteMetaTitle}"`);

  // 2. Backfill Articles SEO metadata
  const articlesRes = await payload.find({
    collection: 'articles',
    limit: 200,
    depth: 0,
  });

  console.log(`Syncing SEO metadata for ${articlesRes.docs.length} articles...`);
  for (const doc of articlesRes.docs) {
    const heroMediaId = getMediaId(doc.heroImage?.media);
    const metaTitle = doc.meta?.title || `${doc.title} | Husni Zayyin Ansori`;
    const metaDescription =
      doc.meta?.description || truncateSeo(doc.excerpt || doc.subtitle || '');
    const metaImage = getMediaId(doc.meta?.image) ?? heroMediaId ?? defaultOgId;

    await payload.update({
      collection: 'articles',
      id: doc.id,
      data: {
        meta: {
          title: metaTitle,
          description: metaDescription,
          ...(metaImage ? { image: metaImage } : {}),
        },
      },
    });
    console.log(`  ✓ Article [${doc.slug}] meta synced (imageId=${metaImage ?? 'none'})`);
  }

  // 3. Backfill Case Studies SEO metadata
  const caseStudiesRes = await payload.find({
    collection: 'case-studies',
    limit: 100,
    depth: 0,
  });

  console.log(`Syncing SEO metadata for ${caseStudiesRes.docs.length} case studies...`);
  for (const doc of caseStudiesRes.docs) {
    const metaTitle =
      doc.meta?.title || `${doc.title} — ${doc.client} Case Study | Husni Zayyin Ansori`;
    const metaDescription =
      doc.meta?.description || truncateSeo(doc.summary || doc.subtitle || '');
    const metaImage = getMediaId(doc.meta?.image) ?? defaultOgId;

    await payload.update({
      collection: 'case-studies',
      id: doc.id,
      data: {
        meta: {
          title: metaTitle,
          description: metaDescription,
          ...(metaImage ? { image: metaImage } : {}),
        },
      },
    });
    console.log(`  ✓ Case Study [${doc.slug}] meta synced`);
  }

  console.log('✅ SEO schema sync & metadata injection completed!');
  process.exit(0);
}

seedSeo().catch((err) => {
  console.error('❌ SEO seed failed:', err);
  process.exit(1);
});
