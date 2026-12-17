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

export const PAYLOAD_VS_STRAPI_SANITY_SEED = {
  title: 'Payload CMS v3 vs Strapi vs Sanity for Enterprise Next.js (2026 Architecture Guide)',
  slug: 'payload-cms-v3-vs-strapi-vs-sanity-enterprise-nextjs',
  subtitle:
    'A production architecture comparison of Payload CMS v3, Strapi, and Sanity for Next.js 15 teams: Local API latency, PostgreSQL data ownership, hosting economics, editorial workflows, and when to pick each platform.',
  excerpt:
    'Payload CMS v3 runs natively inside the Next.js App Router on your own PostgreSQL database with zero-hop Local API queries. Strapi runs as a separate Node.js REST/GraphQL server, while Sanity is a managed SaaS Content Lake queried via GROQ. Here is how they compare in real production architectures.',
  category: 'Full-Stack & DevOps',
  publishedAt: '17 Dec 2026',
  publishedIso: '2026-12-17',
  readTime: '11 min read',
  featured: true,
  accent: '#0EA5E9',
  liveUrl: 'https://husnizayn.com/services/shopify-nextjs-developer',
  liveDomain: 'husnizayn.com',
  liveCtaLabel: 'Explore Next.js & Payload CMS Architecture Services',
  heroImage: {
    localPath: '/articles/payload-cms/payload-config-architecture.webp',
    alt: 'Payload CMS v3 native Next.js App Router and PostgreSQL architecture compared against decoupled headless CMS backends',
    caption:
      'Payload CMS v3 embeds directly inside the Next.js App Router and connects to PostgreSQL via the Local API, removing the separate CMS server hop required by traditional headless platforms.',
  },
  tags: [
    'Payload CMS',
    'Next.js',
    'PostgreSQL',
    'Strapi',
    'Sanity',
    'Headless CMS',
    'System Architecture',
    'Technical SEO',
  ],
  seo: {
    metaTitle: 'Payload CMS v3 vs Strapi vs Sanity for Next.js (2026 Guide)',
    metaDescription:
      'Compare Payload CMS v3, Strapi, and Sanity for Next.js 15: Local API vs HTTP latency, PostgreSQL ownership, hosting cost, ISR revalidation, and when to choose each CMS.',
  },
  keyTakeaways: [
    'Payload CMS v3 installs directly inside the Next.js App Router, allowing Server Components to query PostgreSQL via the in-memory Local API with zero external HTTP hops and shared TypeScript types.',
    'Strapi v5 requires a separate backend server and HTTP REST or GraphQL requests, which suits teams wanting a standalone API for multiple non-Next.js frontends but adds deployment and latency overhead.',
    'Sanity offers real-time collaborative editing and zero-ops Content Lake hosting, making it strong for editorial-heavy teams that accept proprietary GROQ queries, SaaS usage tiers, and external data residency.',
    'For Next.js teams that need relational PostgreSQL ownership, predictable infrastructure costs, and tight full-stack control (directories, portals, multi-tenant apps), Payload CMS v3 delivers the lowest operational complexity.',
  ],
  sections: [
    {
      heading: 'Direct Verdict: Which CMS Should a Next.js Team Choose in 2026?',
      paragraphs: [
        'Choosing between **Payload CMS v3**, **Strapi**, and **Sanity** for an enterprise Next.js application comes down to three concrete engineering trade-offs: where your database lives, how your Next.js Server Components fetch content, and whether you want a unified repository or a decoupled CMS service.',
        'If your product is built primarily on **Next.js App Router**, needs **full PostgreSQL data ownership**, and combines editorial content with relational application data (directories, user accounts, partner submissions, or custom business workflows), **Payload CMS v3** is the strongest architectural fit. Because Payload runs natively inside your Next.js app, your server code queries PostgreSQL directly through the Local API without an external network hop.',
        'If your organization runs a polyglot frontend stack (for example, Vue, Flutter, and a legacy web app all consuming one shared content backend) and prefers a GUI-driven schema builder on a separate Node.js server, **Strapi** remains a practical self-hosted option. If your top priority is real-time multiplayer document editing with zero database maintenance and you are comfortable paying per-seat and API usage tiers on a proprietary Content Lake, **Sanity** excels.',
      ],
    },
    {
      heading: 'Why Does Payload CMS v3 Differ Architecturally from Strapi and Sanity?',
      paragraphs: [
        'Most headless CMS comparisons focus on admin UI screenshots, but in production, the **request topology** dictates your latency, reliability, and monthly cloud bill. Both Strapi and Sanity follow the classic decoupled headless model: your Next.js frontend lives in one runtime, and the CMS lives across the network in another runtime.',
        'In a decoupled setup, every cache miss or dynamic server render requires Next.js to open an outbound HTTPS connection, authenticate with an API token, wait for the remote CMS to execute its query and serialize JSON, and then parse that JSON back inside React Server Components. Under normal traffic this works fine, but under search crawler bursts or seasonal traffic spikes, network jitter and API rate limits quickly become your primary failure mode.',
        'Payload CMS v3 eliminated that boundary. Instead of running as a separate Express server, Payload mounts directly inside Next.js App Router routes (`/admin` and `/api`). Your collections, access control functions, Lexical rich text configuration, and lifecycle hooks live in the exact same TypeScript codebase as your frontend components.',
      ],
      bullets: [
        '**Payload CMS v3:** Native Next.js App Router runtime + PostgreSQL (Drizzle) or MongoDB. Direct in-memory Local API in Server Components, plus automatic REST and GraphQL endpoints when external clients need them.',
        '**Strapi:** Standalone Node.js server + PostgreSQL, MySQL, or SQLite. Always requires separate hosting (Container, VM, or Strapi Cloud) and HTTP calls from Next.js.',
        '**Sanity:** Hosted SaaS Content Lake queried via GROQ or GraphQL over HTTPS. Studio can be embedded in Next.js, but data storage and query execution always happen on Sanity infrastructure.',
      ],
    },
    {
      heading: 'Production Next.js 15 Integration: Local API vs Remote HTTP Fetching',
      paragraphs: [
        'In production platforms I have architected with Next.js and Payload CMS v3, including **ParentGuide.sg**, **RetireWell.sg**, **SGAT**, and **husnizayn.com**, the single biggest developer-experience and performance win is the **Local API**. You call `payload.find()` directly inside an async Server Component with full end-to-end TypeScript types generated from your collection config.',
        'Compare that with fetching from a decoupled CMS. With Strapi or Sanity, you maintain API tokens, base URLs, retry logic, custom fetch wrappers, and manual TypeScript type generation or GROQ schema projections. With Payload v3, your database query, access control, and Next.js `revalidatePath` calls live side by side.',
      ],
      code: {
        filename: 'src/app/(frontend)/articles/[slug]/page.tsx',
        language: 'typescript',
        snippet: `import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';

export const revalidate = 3600;

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const payload = await getPayload({ config });

  // Zero-hop Local API query directly against PostgreSQL
  const result = await payload.find({
    collection: 'articles',
    where: {
      slug: { equals: slug },
      _status: { equals: 'published' },
    },
    depth: 2,
    limit: 1,
  });

  const article = result.docs[0];
  if (!article) notFound();

  return <ArticleView article={article} />;
}`,
      },
      quote:
        'Removing the HTTP boundary between Next.js and your CMS eliminates an entire class of production failures: expired API tokens, webhook race conditions, mismatched staging schemas, and metered SaaS API overages.',
    },
    {
      heading: 'PostgreSQL Data Ownership vs Proprietary SaaS Content Lakes',
      paragraphs: [
        'For enterprise clients in Singapore and regulated industries, **where the data sits** is often a deciding factor before a single line of frontend code is written. Payload CMS v3 uses **Drizzle ORM** under the hood to manage standard, transparent PostgreSQL tables (Neon, Supabase, AWS RDS, or self-hosted Postgres).',
        'Because your content lives in real relational PostgreSQL tables, you can run SQL analytics, take point-in-time backups, enforce VPC or regional residency rules (such as Singapore `ap-southeast-1`), and join editorial tables with transactional application data without syncing two separate databases.',
        'Strapi also gives you SQL database ownership, which is a genuine strength over SaaS-only tools. However, Strapi schema changes rely heavily on its internal Content-Type Builder JSON files and migration quirks across major versions. Sanity takes the opposite route: its proprietary Content Lake is fast and globally distributed, but migrating complex relational data out of Sanity later requires writing custom NDJSON export and transformation pipelines.',
      ],
      bullets: [
        '**Schema-as-Code (Payload v3):** Collections are plain TypeScript objects reviewed in Git pull requests, with deterministic SQL migrations run in CI/CD.',
        '**SQL Freedom (Payload & Strapi):** Standard PostgreSQL backups, read replicas, connection pooling, and zero vendor lock-in.',
        '**SaaS Convenience (Sanity):** Zero database tuning or connection pool management, traded for proprietary GROQ syntax and SaaS vendor dependency.',
      ],
    },
    {
      heading: 'How Do Hosting Costs, Scaling, and ISR Revalidation Compare?',
      paragraphs: [
        'Cost predictability is where engineering leaders often get surprised six months after launch. With **Sanity**, starting is free and fast, but growing editorial teams and high-traffic sites must monitor seat pricing, dataset limits, bandwidth, and API request quotas. Adding a staging dataset, SSO, or compliance features pushes teams into higher enterprise tiers.',
        'With **Strapi**, the open-source license is free, but you pay to host, monitor, scale, and patch a **second production application** (the Strapi Node.js server) alongside your Next.js frontend and PostgreSQL database. That doubles your CI/CD pipelines, environment variables, and container memory footprint.',
        'With **Payload CMS v3**, your CMS deploys inside the exact same Next.js build on Vercel or Docker, backed by your existing PostgreSQL instance and an S3-compatible bucket like **Cloudflare R2** (zero egress fees). Combined with Next.js **On-Demand ISR** (`revalidatePath` and `revalidateTag` inside Payload `afterChange` hooks), over 99% of public reads are served statically from the CDN edge while PostgreSQL only handles editorial writes and rare cache refreshes.',
      ],
      code: {
        filename: 'src/payload/hooks/revalidateArticle.ts',
        language: 'typescript',
        snippet: `import type { CollectionAfterChangeHook } from 'payload';
import { revalidatePath, revalidateTag } from 'next/cache';

export const revalidateArticle: CollectionAfterChangeHook = ({
  doc,
  req: { context },
}) => {
  if (context.disableRevalidate) return doc;

  if (doc._status === 'published' && doc.slug) {
    revalidatePath(\`/articles/\${doc.slug}\`);
    revalidatePath('/articles');
    revalidatePath('/sitemap.xml');
    revalidateTag('articles');
  }

  return doc;
};`,
      },
    },
    {
      heading: 'When Should You Choose Payload CMS v3, Strapi, or Sanity?',
      paragraphs: [
        'No single CMS wins every scenario. The right decision matches your team structure, compliance requirements, and traffic profile rather than hype cycles.',
      ],
      bullets: [
        '**Choose Payload CMS v3 when:** You are building on Next.js 15 App Router, want a single TypeScript monorepo, need relational PostgreSQL ownership, want zero-hop Local API performance, and plan to combine CMS content with custom app logic (directories, portals, booking workflows, or SaaS dashboards).',
        '**Choose Strapi when:** Your backend team wants a standalone CMS microservice separate from the frontend repo, multiple non-Next.js clients consume the API, and non-technical staff want a visual UI to click together content types without deploying code.',
        '**Choose Sanity when:** You have a large editorial newsroom that depends on real-time multiplayer presence and field-level comments, you do not want to manage PostgreSQL or media pipelines at all, and your budget comfortably covers SaaS seat and API usage scaling.',
      ],
    },
    {
      heading: 'Common Migration Pitfalls When Adopting Payload CMS v3',
      paragraphs: [
        'From shipping multiple production platforms on Payload CMS v3, there are four technical details teams should get right from week one so they do not hit bottlenecks under real traffic:',
      ],
      bullets: [
        '**Bound your PostgreSQL connection pool:** In serverless environments (like Vercel Functions with Neon), configure explicit pool limits (`max: 20`, short idle timeout) and run schema migrations in CI/CD rather than on serverless cold starts.',
        '**Control query `depth` and `select`:** Avoid unbounded `depth` on collections with circular relationships (articles referencing categories, authors, and media). Keep list queries at `depth: 1` or `depth: 0` with explicit `select` fields.',
        '**Never store production media on local disk:** Always configure `@payloadcms/storage-s3` with Cloudflare R2 or AWS S3 and `disableLocalStorage: true` so your Next.js deployment remains stateless.',
        '**Keep `afterChange` hooks non-blocking:** Trigger Next.js ISR revalidation and IndexNow pings asynchronously without blocking the editor save response.',
      ],
    },
    {
      heading: 'Frequently Asked Questions: Payload CMS v3 vs Strapi vs Sanity',
      paragraphs: [
        '**Is Payload CMS v3 free for commercial and enterprise projects?** Yes. Payload CMS v3 is open-source under the MIT license, meaning you can self-host it on Vercel, Docker, or any Node.js infrastructure with PostgreSQL and Cloudflare R2 without per-seat SaaS fees.',
        '**Does Payload CMS v3 work with PostgreSQL as well as MongoDB?** Yes. Payload v3 has first-class PostgreSQL support powered by Drizzle ORM, including relational tables, transactions, and deterministic SQL migrations.',
        '**Is Payload CMS v3 good for Technical SEO and AI Search (AEO/GEO)?** Yes. Because Payload runs inside Next.js App Router, you can dynamically generate `sitemap.xml`, `robots.txt`, `llms.txt`, canonical tags, and JSON-LD structured data directly from the Local API with instant ISR updates whenever content changes.',
        '**Can Payload CMS v3 handle high-traffic enterprise portals?** Yes. When paired with Next.js On-Demand ISR, bounded PostgreSQL connection pooling, and Cloudflare R2 media delivery, Payload serves edge-cached pages at sub-second TTFB while keeping database load minimal.',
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

  for (const sec of PAYLOAD_VS_STRAPI_SANITY_SEED.sections) {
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

async function seedPayloadComparisonArticle() {
  console.log('Connecting to husni-port PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    PAYLOAD_VS_STRAPI_SANITY_SEED.heroImage.localPath,
    PAYLOAD_VS_STRAPI_SANITY_SEED.heroImage.alt,
    PAYLOAD_VS_STRAPI_SANITY_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, PAYLOAD_VS_STRAPI_SANITY_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        PAYLOAD_VS_STRAPI_SANITY_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
      )
    )
  );

  const lexicalContent = buildLexicalContent();
  const plainText = extractTextFromLexical(lexicalContent);
  const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;
  console.log(`  Verified article body word count: ${wordCount} words`);

  if (wordCount < 1200) {
    throw new Error(`Article word count (${wordCount}) is below 1,200 words!`);
  }

  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: PAYLOAD_VS_STRAPI_SANITY_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: PAYLOAD_VS_STRAPI_SANITY_SEED.slug,
    title: PAYLOAD_VS_STRAPI_SANITY_SEED.title,
    subtitle: PAYLOAD_VS_STRAPI_SANITY_SEED.subtitle,
    excerpt: PAYLOAD_VS_STRAPI_SANITY_SEED.excerpt,
    category: categoryId,
    publishedAt: PAYLOAD_VS_STRAPI_SANITY_SEED.publishedAt,
    publishedIso: PAYLOAD_VS_STRAPI_SANITY_SEED.publishedIso,
    readTime: PAYLOAD_VS_STRAPI_SANITY_SEED.readTime,
    featured: PAYLOAD_VS_STRAPI_SANITY_SEED.featured,
    accent: PAYLOAD_VS_STRAPI_SANITY_SEED.accent,
    liveUrl: PAYLOAD_VS_STRAPI_SANITY_SEED.liveUrl,
    liveDomain: PAYLOAD_VS_STRAPI_SANITY_SEED.liveDomain,
    liveCtaLabel: PAYLOAD_VS_STRAPI_SANITY_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: PAYLOAD_VS_STRAPI_SANITY_SEED.heroImage.localPath,
      alt: PAYLOAD_VS_STRAPI_SANITY_SEED.heroImage.alt,
      caption: PAYLOAD_VS_STRAPI_SANITY_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: PAYLOAD_VS_STRAPI_SANITY_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: PAYLOAD_VS_STRAPI_SANITY_SEED.seo.metaTitle,
      description: PAYLOAD_VS_STRAPI_SANITY_SEED.seo.metaDescription,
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
      `✅ Updated & published existing article [${PAYLOAD_VS_STRAPI_SANITY_SEED.slug}] (id=${existing.docs[0].id})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(
      `✅ Created & published new article [${PAYLOAD_VS_STRAPI_SANITY_SEED.slug}] (id=${created.id})`
    );
  }

  process.exit(0);
}

seedPayloadComparisonArticle().catch((err) => {
  console.error('❌ Failed to seed Payload comparison article:', err);
  process.exit(1);
});
