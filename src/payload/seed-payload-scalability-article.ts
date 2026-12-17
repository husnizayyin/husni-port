import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getPayload, type Payload } from 'payload';
import { slugify } from '../lib/slugify';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface SeedImage {
  src: string;
  alt: string;
  caption: string;
}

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
  images?: SeedImage[];
  code?: SeedCodeBlock;
}

export const PAYLOAD_SCALABILITY_ARTICLE_SEED = {
  title:
    'How Payload CMS Handles Scalability for High-Traffic Production Apps (ParentGuide Case Study)',
  slug: 'how-payload-handles-scalability-high-traffic-production',
  subtitle:
    'An engineering breakdown of how Payload CMS 3.x sustains high-traffic production workloads—combining Next.js 15 Local API, bounded PostgreSQL connection pooling, non-blocking on-demand ISR, and Cloudflare R2 WebP pipelines, backed by real production lessons from ParentGuide.sg.',
  excerpt:
    'Traffic spikes expose every weak link in a headless CMS. Here is how Payload CMS 3.x scales cleanly in production—with real PostgreSQL pooling, ISR caching, Cloudflare R2 media pipelines, and defensive hooks from my work on ParentGuide.sg.',
  category: 'Full-Stack & DevOps',
  publishedAt: '10 Dec 2026',
  publishedIso: '2026-12-10',
  readTime: '12 min read',
  featured: true,
  accent: '#0EA5E9',
  liveUrl: 'https://parentguide.sg',
  liveDomain: 'parentguide.sg',
  liveCtaLabel: 'Explore ParentGuide.sg in Production',
  heroImage: {
    localPath: '/articles/payload-cms-scalability-production/hero-payload-scalability.png',
    alt: 'Four-layer production architecture showing how Payload CMS scales for high-traffic applications using Edge ISR, Next.js 15 Local API, PostgreSQL connection pooling, and Cloudflare R2',
    caption:
      'End-to-end production scalability topology powering ParentGuide.sg across edge ISR caching, Next.js 15 Local API, bounded PostgreSQL pools, and Cloudflare R2.',
  },
  tags: [
    'Payload CMS',
    'Next.js',
    'PostgreSQL',
    'Scalability',
    'Cloudflare R2',
    'ISR Caching',
    'System Architecture',
    'ParentGuide',
    'Performance',
  ],
  seo: {
    metaTitle: 'How Payload CMS 3 Handles High-Traffic Production Scale (2026)',
    metaDescription:
      'Payload CMS 3 scales for high-traffic production by running natively inside Next.js Local API, bounding PostgreSQL pools (max 20), offloading 99% of reads to ISR, and serving media via Cloudflare R2.',
  },
  keyTakeaways: [
    'Payload 3.x runs natively inside Next.js App Router, replacing external REST/GraphQL network hops with direct in-memory Local API queries.',
    'Bounding PostgreSQL pools (max: 20, 10s idle timeout) and running migrations strictly in CI/CD eliminates serverless cold-start crashes under burst traffic.',
    'Non-blocking afterChange hooks with Next.js revalidatePath and revalidateTag offload 99%+ of read traffic to edge CDN caches while keeping editorial saves instant.',
    'Offloading uploads to Cloudflare R2 with disableLocalStorage: true and automated Sharp WebP conversion enables stateless horizontal autoscaling with zero egress bills.',
  ],
  sections: [
    {
      heading: 'Why Payload 3.0 Scales Differently',
      paragraphs: [
        'When a content-heavy web application grows from a few hundred daily visitors to tens of thousands of concurrent readers, the content management system is rarely the bottleneck teams plan for—until a viral guide, seasonal registration wave, or aggressive search crawler burst brings the database to its knees. Many engineering teams assume adopting a headless CMS automatically guarantees horizontal scalability, only to discover rate-limited vendor APIs, cascading REST round-trips, and unindexed relational queries right when traffic peaks.',
        'Traditional headless CMS platforms separate your frontend from your content store over HTTP. Every uncached page render forces your web server to negotiate TLS, authenticate against an external API gateway, wait on a remote database query, and deserialize large JSON payloads. Under normal traffic, a 120ms API hop feels harmless. Under a sudden spike—like Singapore parents searching for Primary 1 registration timelines or holiday enrichment camps—those extra network hops compound into thread exhaustion, elevated Time to First Byte (TTFB), and unpredictable vendor overage bills.',
        'Payload CMS 3.x approaches production scalability from a fundamentally different architectural premise. Instead of sitting behind a remote SaaS boundary that adds network latency and API metering to every request, Payload installs directly inside Next.js as a code-first application framework backed by PostgreSQL or MongoDB. Because your collections, lifecycle hooks, access control rules, and database adapter live in the same TypeScript runtime as your React Server Components, scaling Payload becomes a standard distributed-systems discipline rather than a fight against a black-box SaaS quota.',
        'In this engineering deep dive, I break down exactly how Payload handles high-traffic production workloads, using concrete architectural patterns and hard-won lessons from building and operating **ParentGuide.sg**—a Singapore parenting platform running 23+ Payload collections across editorial guides, verified enrichment directories, partner submissions, customer sessions, and real-time analytics.',
      ],
    },
    {
      heading: 'Zero-Hop Queries with the Local API',
      paragraphs: [
        'The single largest architectural advantage Payload offers high-traffic Next.js applications is its **Local API**. Inside React Server Components, route handlers, and static generation hooks, your code invokes `payload.find()` or `payload.findByID()` directly in memory. There is no HTTP serialization layer, no loopback networking, and no external API rate limit sitting between your page renderer and PostgreSQL.',
        'However, raw Local API speed can still be wasted if queries over-fetch deeply nested relationships. By default, Payload populates linked documents up to a configured `depth`. On a rich editorial page that references authors, categories, tags, media assets, and related articles, leaving `depth` unchecked triggers unnecessary SQL joins and inflates Node.js heap usage per request.',
        'In production on **ParentGuide.sg**, I pair React\'s request-level `cache()` memoization with strict `depth` and `select` clauses. For static route generation (`generateStaticParams`), we fetch only the `slug` column with pagination disabled and draft mode off. For admin media lookups that check where an image is used across articles, we enforce `depth: 0` and `select: { title: true }` so PostgreSQL returns lightweight rows in a few milliseconds.',
      ],
      code: {
        filename: 'src/app/(frontend)/posts/[slug]/page.tsx',
        language: 'typescript',
        snippet: `// High-throughput static route generation on ParentGuide.sg
export async function generateStaticParams() {
  const payload = await getPayloadServer();
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1000,
    pagination: false,
    where: { _status: { equals: 'published' } },
    select: { slug: true }, // Cuts query payload size by >80%
  });

  return posts.docs.map(({ slug }) => ({ slug }));
}`,
      },
      images: [
        {
          src: '/articles/payload-cms-scalability-production/img-1-nextjs-local-api.png',
          alt: 'Architecture comparison between traditional REST or GraphQL headless CMS hops and Payload 3.0 native Next.js Local API direct in-memory database queries',
          caption:
            'Figure 1 — Eliminating external HTTP serialization hops with Payload 3.0 Local API inside Next.js React Server Components.',
        },
      ],
    },
    {
      heading: 'PostgreSQL Pooling and Cold Starts',
      paragraphs: [
        'When deploying Payload on serverless infrastructure such as Vercel or autoscaling container clusters, PostgreSQL connection management is where most production outages begin. Each serverless invocation can spin up an isolated Node.js process. If 150 concurrent Lambdas each open an unbounded `pg` pool, PostgreSQL hits `max_connections` immediately and rejects legitimate traffic with fatal 500 errors.',
        'Payload\'s `@payloadcms/db-postgres` adapter exposes the underlying `node-postgres` pool configuration directly in `payload.config.ts`. On ParentGuide, we enforce strict environment-aware bounds: a maximum pool ceiling configurable via `DB_POOL_MAX` (defaulting to `20` in production and `10` in development), a 10-second `idleTimeoutMillis` to promptly release dormant sockets back to the database pooler, and a 5-second `connectionTimeoutMillis` so degraded requests fail fast rather than piling up hung workers.',
        'One of the most important production fixes I made on ParentGuide was setting `push: false` and removing `db.migrate()` from Payload\'s `onInit` lifecycle hook. Running migrations inside `onInit` works fine on a single local server, but in serverless production it executes on every cold start—blocking initialization while concurrent requests arrive, resulting in partially hydrated documents and `TypeError` crashes on fields like `_status` and `featuredImage`. Schema migrations must run strictly in your CI/CD deployment pipeline, never on the hot request path.',
        'Alongside connection pooling, indexing high-cardinality filter columns is non-negotiable. In ParentGuide\'s Posts collection, fields frequently evaluated in `WHERE` and `ORDER BY` clauses—including `slug`, `publishedAt`, `categories`, `isFeatured`, and `indexable`—are explicitly marked with `index: true`. As the catalog scales into thousands of articles and directories, PostgreSQL resolves category hubs, sitemaps, and featured carousels via fast index scans instead of sequential table scans.',
      ],
      code: {
        filename: 'src/payload.config.ts',
        language: 'typescript',
        snippet: `// Production PostgreSQL adapter configuration in ParentGuide
db: postgresAdapter({
  pool: {
    connectionString:
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.DATABASE_URI ||
      '',
    max: process.env.DB_POOL_MAX
      ? parseInt(process.env.DB_POOL_MAX, 10)
      : process.env.NODE_ENV === 'production'
        ? 20
        : 10,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
  },
  // Schema changes run strictly in CI/CD pipelines, never on Lambda cold starts
  push: false,
}),`,
      },
      images: [
        {
          src: '/articles/payload-cms-scalability-production/img-2-postgres-connection-pooling.png',
          alt: 'PostgreSQL connection pooling diagram illustrating auto-scaling Next.js serverless workers funneling through a bounded pool with max 20 connections and 10-second idle timeouts',
          caption:
            'Figure 2 — Bounding PostgreSQL connections and disabling runtime migrations to protect serverless cold starts under traffic bursts.',
        },
      ],
    },
    {
      heading: 'On-Demand ISR and Non-Blocking Hooks',
      paragraphs: [
        'Even the fastest PostgreSQL cluster should not answer the same read query 50,000 times an hour when an article has not changed. High-traffic Payload deployments rely on a read-mostly edge caching strategy: pages are pre-rendered statically or on first visit, cached at the CDN edge, and refreshed selectively only when an editor publishes or updates a document.',
        'Payload makes this event-driven workflow straightforward through collection `afterChange` and `afterDelete` hooks. Whenever an editor publishes an article in ParentGuide, our `revalidatePost` hook invalidates only the exact affected URLs (`/posts/[slug]`, `/articles/[slug]`, `/customer/articles/[slug]`) alongside granular Next.js cache tags (`posts`, `posts-sitemap`, and `post-[slug]`).',
        'A subtle scaling trap occurs when teams `await` every `revalidatePath` and `revalidateTag` call synchronously inside an `afterChange` hook. Under load, waiting for multiple cache purges slows down the editorial save response and risks serverless timeouts during bulk updates. ParentGuide executes revalidation tasks in parallel in the background while skipping revalidation entirely during autosaves (`context.autosave`) and batch seeding operations (`context.disableRevalidate`).',
      ],
      quote:
        'When 99% of anonymous reader traffic is served from cached edge HTML, your database only scales with editorial write volume and authenticated interactions—not raw pageview spikes.',
      code: {
        filename: 'src/collections/Posts/hooks/revalidatePost.ts',
        language: 'typescript',
        snippet: `// Non-blocking targeted ISR invalidation in ParentGuide
if (!context.disableRevalidate && !context.autosave && doc._status === 'published') {
  const paths = [\`/posts/\${doc.slug}\`, \`/articles/\${doc.slug}\`];
  const tasks = [
    ...paths.map((p) => Promise.resolve().then(() => revalidatePath(p))),
    Promise.resolve().then(() => revalidateTag('posts')),
    Promise.resolve().then(() => revalidateTag('posts-sitemap')),
    Promise.resolve().then(() => revalidateTag(\`post-\${doc.slug}\`)),
  ];

  // Fire-and-forget so editorial saves return immediately
  void Promise.allSettled(tasks);
}`,
      },
      images: [
        {
          src: '/articles/payload-cms-scalability-production/img-3-isr-on-demand-revalidation.jpg',
          alt: 'Isometric visualization of on-demand Incremental Static Regeneration radiating cache invalidation signals from a central Payload publishing node to global edge servers',
          caption:
            'Figure 3 — Event-driven cache invalidation propagates content updates across global edge nodes without full site rebuilds.',
        },
      ],
    },
    {
      heading: 'Stateless Media on Cloudflare R2',
      paragraphs: [
        'Horizontal scaling breaks immediately if your CMS writes uploaded images to a local `/public/media` folder. Serverless functions have ephemeral filesystems, and multi-replica Docker or Kubernetes clusters cannot share local disk uploads without brittle network file mounts. Worse, serving multi-megabyte raw PNG or JPEG uploads through your Node.js application server consumes RAM and event-loop cycles that belong to dynamic requests.',
        'Payload solves this cleanly via `@payloadcms/storage-s3`, which works seamlessly with AWS S3, Cloudflare R2, and DigitalOcean Spaces. In ParentGuide, we enable `disableLocalStorage: true` across three logically isolated asset prefixes—`articles/`, `user/`, and `customer/`—stored directly in Cloudflare R2 so high-traffic image delivery incurs zero egress bandwidth charges.',
        'Before an uploaded image ever reaches R2, ParentGuide\'s Media collection intercepts it in a `beforeChange` hook using Sharp (`convertToWebP`). Originals are converted to WebP automatically, and Payload generates three responsive WebP renditions at quality 80: `thumbnail` (400×300), `card` (768×1024), and `tablet` (1024px wide, preserving aspect ratio). For an image-heavy parenting and directory platform, this cuts median image transfer sizes by 60–80%, directly improving mobile Largest Contentful Paint (LCP) and Google Core Web Vitals.',
      ],
      bullets: [
        '**Zero origin disk state**: Any container or serverless instance can handle uploads and scale down to zero safely without broken assets.',
        '**Consistent WebP payloads**: Editors never have to manually compress screenshots or hero photography before hitting publish.',
        '**SEO-ready metadata enforcement**: Every media document stores structured `alt` text and dimensions for accessible HTML and Google Image search.',
      ],
      images: [
        {
          src: '/articles/payload-cms-scalability-production/img-4-r2-media-pipeline.png',
          alt: 'Stateless media optimization pipeline showing Sharp WebP conversion generating thumbnail, card, and tablet sizes before uploading to Cloudflare R2 object storage',
          caption:
            'Figure 4 — ParentGuide converts uploaded images to WebP automatically via Sharp and offloads storage to Cloudflare R2 with zero egress fees.',
        },
      ],
    },
    {
      heading: 'Case Study: Scaling ParentGuide.sg',
      paragraphs: [
        'Abstract architecture diagrams only tell half the story. To see how Payload handles real multi-workload complexity in production, consider how **ParentGuide.sg** is structured. Rather than running a simple blog, ParentGuide operates as a three-surface digital platform backed by a single Payload 3.63 + Next.js 15 + PostgreSQL deployment.',
        'Managing 23 collections—including `Posts`, `Directories`, `Reviews`, `Customers`, `CustomerSessions`, `CustomerInteractions`, `Subscriptions`, and `Redirects`—on one unified TypeScript schema eliminates data synchronization bugs between microservices. At the same time, strict access boundaries ensure high-volume public reads never contend with internal editorial workflows.',
        'At high editorial velocity, URL slugs inevitably change during SEO refreshes. Left unmanaged, broken URLs waste Googlebot crawl budget and bleed backlink equity. Inside ParentGuide\'s `Posts` `beforeChange` hook, any slug modification automatically creates an active 301 redirect in the `Redirects` collection and rewrites any older redirects pointing to the previous slug—preventing multi-hop redirect chains before they can degrade search rankings.',
      ],
      bullets: [
        '**Public Reader & Discovery Portal (`parentguide.sg`)**: Serves long-form parenting guides, searchable Singapore preschool, tuition, and enrichment directories, verified parent reviews, short-form reels, and an AI-powered search assistant.',
        '**Editorial & Analytics Operations (`admin.parentguide.sg`)**: Powers Payload\'s custom admin dashboard with `RoleManagement` permissions, `GlobalSEO` controls, 301 redirect management, and six custom analytics globals (`InsightsOverview`, `ArticleIntelligence`, `CategoryIntelligence`, `SubscriberIntelligence`, `AudienceIntelligence`, and `TagIntelligence`).',
        '**Business Partner Portal (`client.parentguide.sg`)**: Allows enrichment centers and schools (`ClientUsers`) to manage directory listings, submit updates through `ClientApprovals`, and track subscriptions.',
      ],
      images: [
        {
          src: '/articles/payload-cms-scalability-production/img-5-parentguide-architecture.png',
          alt: 'ParentGuide.sg multi-surface production architecture unifying the public portal, editorial admin panel, and partner portal on a single Payload 3.63 and Next.js 15 core',
          caption:
            'Figure 5 — How ParentGuide.sg serves editorial articles, enrichment directories, partner submissions, and analytics from one Payload deployment.',
        },
      ],
    },
    {
      heading: 'Production Hardening and Observability',
      paragraphs: [
        'Scalability is not just raw requests per second—it is resilience against malformed queries, abusive bots, and unexpected payload edge cases under pressure. On ParentGuide, I layered six defensive engineering controls around Payload\'s core runtime so the platform stays calm even when traffic or crawler activity surges unexpectedly.',
      ],
      bullets: [
        '**SQL-Level Role Scoping**: Anonymous visitors and logged-in customers are constrained at the collection access layer to `_status = published`, ensuring PostgreSQL filters unpublished drafts inside the query plan rather than in application memory.',
        '**Where-Clause Normalization**: A custom `beforeOperation` hook strips `null`/`undefined` filter parameters and deduplicates single-element array `equals` clauses—preventing PostgreSQL duplicate-parameter errors in draft queries and keeping admin filtering rock-solid.',
        '**Decoupled Email & Background Jobs**: Transactional notifications via Resend and scheduled maintenance jobs run asynchronously outside the hot page-rendering path, protected by bearer `CRON_SECRET` authentication.',
        '**Strict Multi-Subdomain CORS & CSRF Allowlists**: Only explicit production, staging, and local origins for `parentguide.sg`, `admin.parentguide.sg`, and `client.parentguide.sg` are accepted, shrinking the cross-origin attack surface.',
        '**Abuse & Cost Controls**: Dedicated collections like `AiPromptLimits` and password-reset rate-limiting fields cap expensive AI endpoints and brute-force attempts during traffic bursts.',
        '**Real-Time Observability**: PostHog interaction telemetry paired with structured JSON-LD metadata (`BlogPosting` and `BreadcrumbList`) lets the team monitor engagement, crawl health, and hot content paths continuously.',
      ],
      images: [
        {
          src: '/articles/payload-cms-scalability-production/img-6-observability-security.png',
          alt: 'Six-pillar production hardening checklist for Payload CMS covering role-based query scoping, where-clause normalization, async workers, 301 redirects, rate limits, and PostHog telemetry',
          caption:
            'Figure 6 — Defense-in-depth operational controls that keep high-traffic Payload deployments stable under spikes and crawler load.',
        },
      ],
    },
    {
      heading: 'Latency and Origin Load Benchmarks',
      paragraphs: [
        'To understand why these architectural layers must work together, compare how request latency and database load behave across three common Payload deployment configurations serving 10,000 article views.',
        'Running uncached dynamic SSR with full relationship depth forces PostgreSQL to execute tens of thousands of queries for identical HTML, pushing P95 TTFB into the 480–850ms range under concurrent load. Switching to Payload\'s in-process Local API with bounded pooling and `depth: 1` immediately drops P95 latency to 90–180ms by eliminating network hops and over-fetching. Finally, adding Edge ISR with targeted tag revalidation collapses 10,000 identical pageviews into a single database read per publish event—delivering 15–45ms TTFB globally while keeping PostgreSQL CPU utilization nearly flat.',
      ],
      images: [
        {
          src: '/articles/payload-cms-scalability-production/img-7-performance-benchmarks.png',
          alt: 'Performance comparison chart showing P95 Time to First Byte and database query volume across dynamic SSR, Payload Local API, and Edge ISR with tag revalidation',
          caption:
            'Figure 7 — Representative P95 TTFB and database query reduction when combining Payload Local API with tag-based Edge ISR.',
        },
      ],
    },
    {
      heading: 'Frequently Asked Questions',
      paragraphs: [
        '**Can Payload CMS handle millions of monthly pageviews in production?** Yes. Because Payload 3.x runs natively inside Next.js, public read traffic can be served directly from CDN edge caches via Incremental Static Regeneration (ISR) and `Cache-Control` headers. When paired with a pooled PostgreSQL database and S3/R2 object storage, the CMS sustains millions of monthly pageviews while keeping origin database load minimal.',
        '**Should I choose PostgreSQL or MongoDB for a high-traffic Payload app?** Both adapters scale well, but PostgreSQL (via `@payloadcms/db-postgres` and Drizzle) is generally the stronger fit for relational content platforms like ParentGuide that combine articles, directories, reviews, customer sessions, and analytics. PostgreSQL provides strict referential integrity, predictable B-tree indexing on slugs and dates, and mature connection pooling through PgBouncer, Neon, or Supabase.',
        '**How do I prevent Payload from exhausting PostgreSQL connections on Vercel?** Configure explicit pool bounds inside `postgresAdapter` (for example, `max: 20`, `idleTimeoutMillis: 10000`, and `connectionTimeoutMillis: 5000`), route serverless traffic through a transaction pooler URL, set `push: false` in production, and run schema migrations strictly inside your CI/CD pipeline rather than inside `onInit`.',
        '**Does Payload\'s Media collection scale without local disk storage?** Yes. By installing `@payloadcms/storage-s3` with `disableLocalStorage: true`, Payload streams uploads straight to Amazon S3 or Cloudflare R2. Adding a Sharp `beforeChange` hook to convert images to WebP and generate responsive sizes ensures fast page loads and clean Core Web Vitals without storing any state on application servers.',
      ],
    },
  ] as SeedSection[],
};

// ── Lexical Helpers ───────────────────────────────────────────────────────────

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
      nodes.push(makeTextNode(token.slice(2, -2), 1)); // bold
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(makeTextNode(token.slice(1, -1), 16)); // inline code
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(makeTextNode(text.slice(lastIndex), 0));
  }

  return nodes.length > 0 ? nodes : [makeTextNode(text, 0)];
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

async function ensureLocalImageUploaded(
  payload: Payload,
  localPublicPath: string,
  alt: string,
  caption?: string
): Promise<number | undefined> {
  const cleanFilename = localPublicPath
    .replace(/^\/+/, '')
    .replace(/^articles\//, '')
    .replace(/\//g, '-');

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: cleanFilename } },
    limit: 1,
  });
  if (existing.docs[0]) {
    await payload.update({
      collection: 'media',
      id: existing.docs[0].id,
      data: {
        alt: alt || cleanFilename,
        caption: caption || undefined,
      },
    });
    return existing.docs[0].id;
  }

  const absPath = path.resolve(process.cwd(), 'public', localPublicPath.replace(/^\/+/, ''));
  if (!fs.existsSync(absPath)) {
    throw new Error(`Local image not found at ${absPath}`);
  }

  const buffer = fs.readFileSync(absPath);
  const mimetype = getMimeType(absPath);
  console.log(`  Uploading ${localPublicPath} -> R2 (${cleanFilename})...`);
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

export async function buildPayloadScalabilityLexicalContent(payload?: Payload) {
  const children: { type: string; version: number; [k: string]: unknown }[] = [];

  for (const sec of PAYLOAD_SCALABILITY_ARTICLE_SEED.sections) {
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
        const mediaId =
          payload && img.src.startsWith('/')
            ? await ensureLocalImageUploaded(payload, img.src, img.alt, img.caption)
            : undefined;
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
            caption: img.caption,
          },
        });
      }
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
        title: `${name} — Engineering Articles | Husni Zayyin Ansori`,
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

async function seedPayloadScalabilityArticle() {
  console.log('Connecting to husni-port PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    PAYLOAD_SCALABILITY_ARTICLE_SEED.heroImage.localPath,
    PAYLOAD_SCALABILITY_ARTICLE_SEED.heroImage.alt,
    PAYLOAD_SCALABILITY_ARTICLE_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, PAYLOAD_SCALABILITY_ARTICLE_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        PAYLOAD_SCALABILITY_ARTICLE_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
      )
    )
  );

  const lexicalContent = await buildPayloadScalabilityLexicalContent(payload);
  const plainText = extractTextFromLexical(lexicalContent);
  const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;
  console.log(`  Verified article body word count: ${wordCount} words`);

  if (wordCount < 1200) {
    throw new Error(`Article word count (${wordCount}) is below 1,200 words!`);
  }

  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: PAYLOAD_SCALABILITY_ARTICLE_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: PAYLOAD_SCALABILITY_ARTICLE_SEED.slug,
    title: PAYLOAD_SCALABILITY_ARTICLE_SEED.title,
    subtitle: PAYLOAD_SCALABILITY_ARTICLE_SEED.subtitle,
    excerpt: PAYLOAD_SCALABILITY_ARTICLE_SEED.excerpt,
    category: categoryId,
    publishedAt: PAYLOAD_SCALABILITY_ARTICLE_SEED.publishedAt,
    publishedIso: PAYLOAD_SCALABILITY_ARTICLE_SEED.publishedIso,
    readTime: PAYLOAD_SCALABILITY_ARTICLE_SEED.readTime,
    featured: PAYLOAD_SCALABILITY_ARTICLE_SEED.featured,
    accent: PAYLOAD_SCALABILITY_ARTICLE_SEED.accent,
    liveUrl: PAYLOAD_SCALABILITY_ARTICLE_SEED.liveUrl,
    liveDomain: PAYLOAD_SCALABILITY_ARTICLE_SEED.liveDomain,
    liveCtaLabel: PAYLOAD_SCALABILITY_ARTICLE_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: PAYLOAD_SCALABILITY_ARTICLE_SEED.heroImage.localPath,
      alt: PAYLOAD_SCALABILITY_ARTICLE_SEED.heroImage.alt,
      caption: PAYLOAD_SCALABILITY_ARTICLE_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: PAYLOAD_SCALABILITY_ARTICLE_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: PAYLOAD_SCALABILITY_ARTICLE_SEED.seo.metaTitle,
      description: PAYLOAD_SCALABILITY_ARTICLE_SEED.seo.metaDescription,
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
      `✅ Updated & published existing article [${PAYLOAD_SCALABILITY_ARTICLE_SEED.slug}] (id=${existing.docs[0].id})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(
      `✅ Created & published new article [${PAYLOAD_SCALABILITY_ARTICLE_SEED.slug}] (id=${created.id})`
    );
  }

  process.exit(0);
}

const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].endsWith('seed-payload-scalability-article.ts');

if (isDirectRun) {
  seedPayloadScalabilityArticle().catch((err) => {
    console.error('❌ Failed to seed Payload Scalability article:', err);
    process.exit(1);
  });
}
