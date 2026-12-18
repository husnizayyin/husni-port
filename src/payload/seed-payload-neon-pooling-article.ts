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

export const PAYLOAD_NEON_POOLING_SEED = {
  title: 'PostgreSQL Connection Pooling with Payload CMS v3 on Vercel and Neon',
  slug: 'postgresql-connection-pooling-payload-cms-v3-vercel-neon',
  subtitle:
    'A practical guide to wiring @payloadcms/db-postgres on Vercel serverless functions and Neon PgBouncer: bounding pg pools, separating pooled runtime traffic from direct migration connections, and debugging connection exhaustion.',
  excerpt:
    'Running Payload CMS v3 on Vercel with Neon requires two distinct connection paths: a Neon PgBouncer pooled URL with a tight node-postgres pool for runtime traffic, and a direct unpooled URL for Drizzle migrations in CI/CD. Here is the exact configuration and debugging checklist.',
  category: 'Full-Stack & DevOps',
  publishedAt: '18 Dec 2026',
  publishedIso: '2026-12-18',
  readTime: '11 min read',
  featured: true,
  accent: '#0EA5E9',
  liveUrl: 'https://husnizayn.com/services/shopify-nextjs-developer',
  liveDomain: 'husnizayn.com',
  liveCtaLabel: 'Work with Husni on Next.js & Payload CMS Architecture',
  heroImage: {
    localPath: '/articles/payload-cms-scalability-production/img-2-postgres-connection-pooling.png',
    alt: 'PostgreSQL connection pooling topology between Vercel serverless functions, Neon PgBouncer, and Payload CMS v3',
    caption:
      'Separating bounded serverless pg pools over Neon PgBouncer from direct unpooled PostgreSQL connections used for schema migrations.',
  },
  tags: [
    'Payload CMS',
    'PostgreSQL',
    'Neon',
    'Vercel',
    'Next.js',
    'Connection Pooling',
    'Drizzle ORM',
    'System Architecture',
  ],
  seo: {
    metaTitle: 'PostgreSQL Connection Pooling with Payload CMS v3 on Vercel & Neon',
    metaDescription:
      'Configure @payloadcms/db-postgres with Neon PgBouncer on Vercel: bound pg pool limits, split pooled runtime vs unpooled migrations, and fix connection exhaustion.',
  },
  keyTakeaways: [
    'Use the Neon pooled connection string (-pooler hostname) for runtime traffic on Vercel so PgBouncer multiplexes short-lived serverless connections in transaction mode.',
    'Keep the node-postgres pool small per Vercel function instance (typically max: 3 to 5 on classic serverless, or slightly higher under Vercel Fluid Compute) with a short idleTimeoutMillis.',
    'Always run Payload and Drizzle schema migrations against the direct unpooled Neon connection string in CI/CD, and disable push in production.',
    'Reuse Payload via getPayload({ config }) rather than instantiating extra pg pools, and audit pg_stat_activity for idle in transaction sessions when connection counts climb.',
  ],
  sections: [
    {
      heading:
        'Direct Verdict: How Should You Configure Connection Pooling for Payload CMS v3 on Vercel and Neon?',
      paragraphs: [
        'To run Payload CMS v3 reliably on Vercel with Neon PostgreSQL, split your database configuration into two explicit paths. Point your runtime `DATABASE_URI` at Neon\'s PgBouncer pooled endpoint (the hostname containing `-pooler`), keep the per-instance `node-postgres` pool small (`max: 5` or lower for standard serverless invocations, with `idleTimeoutMillis: 10000` and `connectionTimeoutMillis: 10000`), and set `push: false` in production.',
        'For schema migrations (`payload migrate`) and one-off maintenance scripts, bypass PgBouncer and connect directly to Neon\'s unpooled endpoint (`DATABASE_URL_UNPOOLED`). PgBouncer runs in transaction pooling mode on Neon, which handles high-concurrency web queries well but breaks session-level features that Drizzle migrations rely on, such as advisory locks and certain DDL transaction sequences.',
        'If you skip this split and point default `postgresAdapter` settings at a direct Neon endpoint, everything works during local development and low-traffic staging. The failure shows up only when a traffic spike, webhook burst, or search crawler wave spins up dozens of concurrent Vercel function instances at once and hits PostgreSQL\'s `max_connections` ceiling.',
      ],
    },
    {
      heading: 'Why Do Serverless Next.js Functions Exhaust PostgreSQL Connections?',
      paragraphs: [
        'Payload CMS v3 embeds directly inside the Next.js App Router. Every dynamic Server Component, API route under `/api`, Server Action, and `/admin` request runs inside a Vercel serverless runtime that imports your Payload config and executes SQL queries through `@payloadcms/db-postgres` (which uses Drizzle ORM and `node-postgres` under the hood).',
        'On a traditional long-lived Node.js server (like a single Docker container or VM), one process holds one `pg.Pool`. If `max` is set to 10, your application opens at most 10 TCP connections to PostgreSQL. On Vercel, horizontal scaling works by launching additional isolated Node.js function instances when concurrent requests arrive.',
        'Each cold Vercel instance initializes its own `pg.Pool`. By default, `node-postgres` sets `max: 10` per pool. If 25 concurrent instances spin up during a crawl burst or a marketing campaign, those instances can request up to 250 simultaneous PostgreSQL connections. On smaller Neon compute sizes, PostgreSQL\'s native `max_connections` limit is far lower than that, so new requests fail with `FATAL: sorry, too many clients already` or time out waiting for a socket.',
        'Even after traffic drops, frozen or warm serverless containers can hold idle sockets open until `idleTimeoutMillis` elapses or the container is recycled. Without an external connection pooler sitting in front of PostgreSQL, connection count scales with the number of live function instances rather than the number of active queries.',
      ],
    },
    {
      heading: 'How Does Neon PgBouncer Transaction Pooling Work with Payload CMS v3?',
      paragraphs: [
        'Neon provides a built-in PgBouncer pooler for every branch. You enable it simply by copying the pooled connection string from the Neon console, which adds `-pooler` to the endpoint hostname (for example, `ep-cool-forest-123456-pooler.ap-southeast-1.aws.neon.tech`).',
        'Neon runs PgBouncer in **transaction pooling mode**. In this mode, a Vercel function opens a client connection to PgBouncer, and PgBouncer assigns a real PostgreSQL backend connection only for the duration of a single SQL transaction. As soon as the transaction commits or rolls back, the backend connection returns to the pool for another Vercel instance to reuse.',
        'This architecture decouples client sockets from PostgreSQL backend processes. Hundreds of concurrent Vercel functions can maintain lightweight connections to PgBouncer while Neon serves them using a much smaller, steady set of actual PostgreSQL server connections. Because PostgreSQL allocates memory per backend process, keeping backend count controlled also reduces memory pressure and context switching on your Neon compute node.',
      ],
      bullets: [
        'Pooled endpoint (`-pooler`): Use for `DATABASE_URI` in Vercel Production and Preview environments for all Next.js Server Components, Payload Admin requests, and API routes.',
        'Unpooled endpoint (direct hostname): Use for `payload migrate`, `pg_dump`, interactive `psql` debugging, and long-running batch ETL scripts that depend on session state.',
        'SSL enforcement: Keep `sslmode=require` (or `sslmode=verify-full` for strict certificate verification) in both connection strings so connections over the public internet stay encrypted.',
      ],
    },
    {
      heading: 'How Should You Configure postgresAdapter Pool Settings in payload.config.ts?',
      paragraphs: [
        'Using Neon\'s pooled URL solves the server-side fan-in problem, but you still need to tune the `pool` object passed to `postgresAdapter` inside `src/payload.config.ts`. Leaving `node-postgres` at its defaults or setting `max: 20` inside a serverless function can still cause unnecessary socket churn during bursts and slow down cold-start recovery if Neon is waking from scale-to-zero.',
        'On `husnizayn.com` and client Next.js platforms I maintain, I configure `postgresAdapter` with explicit bounds driven by environment variables so the same codebase works on local Docker PostgreSQL, Vercel Preview branches, and production Neon computes without code edits.',
        'Pay particular attention to `push: false` in production. Payload\'s `postgresAdapter` enables Drizzle schema push by default in development so local schema changes apply quickly. In production on Vercel, leaving `push` enabled risks running automatic schema inspection and DDL statements during cold starts across multiple concurrent containers, which creates lock contention and startup latency.',
      ],
      code: {
        filename: 'src/payload.config.ts',
        language: 'typescript',
        snippet: `import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';

const isProduction = process.env.NODE_ENV === 'production';

// Keep per-instance pools small on serverless; PgBouncer handles fan-in.
const poolMax = Number(process.env.PG_POOL_MAX ?? (isProduction ? 5 : 10));

export default buildConfig({
  // ...collections, globals, editor, secret
  db: postgresAdapter({
    push: !isProduction,
    pool: {
      connectionString: process.env.DATABASE_URI || '',
      max: poolMax,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
      allowExitOnIdle: true,
    },
  }),
});`,
      },
      quote:
        'A smaller per-instance pool (max: 3 to 5) paired with Neon PgBouncer and Vercel ISR almost always outperforms a large pool because fewer idle sockets compete for Neon compute resources during traffic spikes.',
    },
    {
      heading: 'Why Must Drizzle Migrations Use the Unpooled Neon Connection String?',
      paragraphs: [
        'PgBouncer transaction pooling works by reassigning backend PostgreSQL connections between transactions. That optimization is incompatible with session-scoped PostgreSQL features. Drizzle and Payload migrations acquire locks, execute multi-statement DDL changes, and record migration state in `payload_migrations`. Running those operations through a transaction pooler can result in hung migrations, dropped lock state, or intermittent errors when a session is reassigned mid-operation.',
        'The clean solution is to store two environment variables in your CI/CD pipeline (GitHub Actions or Vercel Build): `DATABASE_URI` pointing to the `-pooler` endpoint for runtime, and `DATABASE_URL_UNPOOLED` pointing to the direct Neon hostname for migrations.',
        'During deployment, run `payload migrate` against the direct URL before or during the build step, never inside a runtime HTTP handler. On Vercel, you can either run migrations in a dedicated GitHub Actions job prior to production promotion or invoke a small wrapper script in your build command that swaps `DATABASE_URI` to `DATABASE_URL_UNPOOLED` strictly for the migration process.',
      ],
      code: {
        filename: 'scripts/run-migrations.ts',
        language: 'typescript',
        snippet: `import { execSync } from 'node:child_process';

const directUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URI;

if (!directUrl) {
  throw new Error('Missing DATABASE_URL_UNPOOLED or DATABASE_URI for migrations.');
}

// Fail fast if a pooled URL is accidentally used for production DDL migrations.
if (process.env.NODE_ENV === 'production' && directUrl.includes('-pooler.')) {
  throw new Error('Refusing to run migrations against a Neon -pooler endpoint.');
}

execSync('pnpm payload migrate', {
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_URI: directUrl,
  },
});`,
      },
    },
    {
      heading: 'How Do You Prevent Connection Leaks in Payload Local API Calls and Lifecycle Hooks?',
      paragraphs: [
        'Even with Neon PgBouncer and a bounded `pg.Pool`, application code can starve the pool by holding transactions open longer than necessary. In Payload CMS v3, the most common culprit is calling slow external HTTP APIs (such as image uploads, webhook dispatches, or email providers) inside `beforeChange` or `afterChange` hooks while passing `req` along an open database transaction.',
        'When Payload wraps a write operation in a PostgreSQL transaction, that connection stays checked out from PgBouncer until every hook participating in the transaction finishes. If an external webhook takes 4 seconds to respond inside a synchronous hook, a real PostgreSQL backend connection sits idle waiting on network I/O for 4 seconds.',
        'Three coding habits prevent this class of connection starvation in production:',
      ],
      bullets: [
        'Always obtain Payload via the cached `getPayload({ config })` helper instead of creating custom `pg.Pool` instances in route handlers. Payload caches the initialized instance per Node.js process so your pool is reused across requests.',
        'Offload slow side effects in `afterChange` hooks (like IndexNow pings, Slack notifications, or third-party syncs) using non-blocking background work (such as Vercel `waitUntil` or a queue) rather than awaiting external HTTP calls inside the database transaction.',
        'Reduce query duration and row payload size by passing explicit `depth` (use `depth: 0` or `depth: 1` when you do not need nested relationships) and `select` clauses on high-traffic routes like `generateStaticParams`, sitemaps, and archive listings.',
      ],
      code: {
        filename: 'src/lib/payload-client.ts',
        language: 'typescript',
        snippet: `import { cache } from 'react';
import { getPayload } from 'payload';
import config from '@payload-config';

// Deduplicate Payload initialization and query lookups within a single RSC render pass.
export const getPublishedSlugs = cache(async () => {
  const payload = await getPayload({ config });

  const result = await payload.find({
    collection: 'articles',
    draft: false,
    depth: 0,
    pagination: false,
    where: { _status: { equals: 'published' } },
    select: { slug: true },
  });

  return result.docs.map((doc) => doc.slug);
});`,
      },
    },
    {
      heading:
        'How Do You Diagnose Connection Exhaustion and Idle-in-Transaction Locks on Neon?',
      paragraphs: [
        'When a Vercel deployment starts throwing `Connection terminated unexpectedly`, `timeout exceeded when trying to connect`, or `too many clients already`, guess-tuning `PG_POOL_MAX` blindly rarely fixes the root cause. Instead, connect to your Neon branch with `psql` using the unpooled URL and inspect `pg_stat_activity`.',
        'Look specifically at the breakdown of sessions by `state` and `wait_event_type`. Healthy transaction-pooled workloads show mostly `active` queries completing in milliseconds and short-lived `idle` connections managed by PgBouncer. If you see multiple rows stuck in `idle in transaction` for several seconds, an application hook or custom Drizzle transaction is holding a connection open while awaiting external I/O or failing to commit.',
        'Also check whether your Next.js routes are accidentally bypassing ISR caching. On content-heavy sites, the best connection pool optimization is avoiding the database completely on 95%+ of page views by pairing `export const revalidate = 3600` (or `revalidateTag` / `revalidatePath` in `afterChange` hooks) with `generateStaticParams`. When edge caching absorbs anonymous reader traffic, Neon only handles cache revalidations, admin edits, and authenticated API calls.',
      ],
      code: {
        filename: 'sql/check-neon-connections.sql',
        language: 'sql',
        snippet: `-- Inspect current connection states and spot leaked transactions on Neon
SELECT
  state,
  wait_event_type,
  count(*) AS connections,
  max(now() - state_change) AS longest_duration
FROM pg_stat_activity
WHERE datname = current_database()
GROUP BY state, wait_event_type
ORDER BY connections DESC;

-- List specific queries stuck in "idle in transaction" for more than 5 seconds
SELECT
  pid,
  usename,
  application_name,
  state,
  now() - xact_start AS tx_age,
  left(query, 120) AS last_query
FROM pg_stat_activity
WHERE state = 'idle in transaction'
  AND now() - xact_start > interval '5 seconds'
ORDER BY tx_age DESC;`,
      },
    },
    {
      heading: 'Frequently Asked Questions About Payload CMS v3, Vercel, and Neon Pooling',
      paragraphs: [
        '**Does Payload CMS v3 work with Neon PgBouncer transaction pooling out of the box?** Yes. `@payloadcms/db-postgres` uses `node-postgres` and Drizzle ORM, which run cleanly through Neon\'s `-pooler` endpoint for standard CRUD queries, Local API calls, and Admin UI requests as long as you reserve the direct unpooled URL for schema migrations.',
        '**What should PG_POOL_MAX be set to on Vercel?** For standard Vercel serverless functions, a small limit between `3` and `5` per instance is a safe starting point when backed by Neon PgBouncer. If you enable Vercel Fluid Compute (where a single warm instance handles multiple concurrent requests), you can raise `max` closer to `10` because fewer total instances are spawned for the same concurrency.',
        '**How does Neon scale-to-zero affect Payload CMS v3 cold starts?** When a Neon compute suspends after inactivity, the first query incurs compute wake-up time (often several hundred milliseconds to a couple of seconds). Setting `connectionTimeoutMillis: 10000` prevents `node-postgres` from prematurely aborting the first request while Neon wakes up. For latency-sensitive production sites, disabling scale-to-zero on the production branch eliminates wake-up spikes altogether.',
        '**Should I use @neondatabase/serverless instead of @payloadcms/db-postgres?** No. Payload\'s official `@payloadcms/db-postgres` adapter is built around `node-postgres` (`pg`) and Drizzle ORM. Stick with `@payloadcms/db-postgres` over Neon\'s PgBouncer TCP pooled endpoint rather than trying to swap in HTTP-only serverless drivers, which do not support Payload\'s full transaction and migration lifecycle.',
        '**Can I run seed scripts locally against a Neon pooled URL?** Simple idempotent seed scripts that use `payload.create` and `payload.update` generally work over the pooled endpoint, but if a seed script triggers schema checks or runs heavy multi-step transactions, pointing it at the unpooled Neon URL avoids transaction-pooler timeouts.',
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

  for (const sec of PAYLOAD_NEON_POOLING_SEED.sections) {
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

async function seedPayloadNeonPoolingArticle() {
  console.log('Connecting to husni-port PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    PAYLOAD_NEON_POOLING_SEED.heroImage.localPath,
    PAYLOAD_NEON_POOLING_SEED.heroImage.alt,
    PAYLOAD_NEON_POOLING_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, PAYLOAD_NEON_POOLING_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        PAYLOAD_NEON_POOLING_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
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
    where: { slug: { equals: PAYLOAD_NEON_POOLING_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: PAYLOAD_NEON_POOLING_SEED.slug,
    title: PAYLOAD_NEON_POOLING_SEED.title,
    subtitle: PAYLOAD_NEON_POOLING_SEED.subtitle,
    excerpt: PAYLOAD_NEON_POOLING_SEED.excerpt,
    category: categoryId,
    publishedAt: PAYLOAD_NEON_POOLING_SEED.publishedAt,
    publishedIso: PAYLOAD_NEON_POOLING_SEED.publishedIso,
    readTime: PAYLOAD_NEON_POOLING_SEED.readTime,
    featured: PAYLOAD_NEON_POOLING_SEED.featured,
    accent: PAYLOAD_NEON_POOLING_SEED.accent,
    liveUrl: PAYLOAD_NEON_POOLING_SEED.liveUrl,
    liveDomain: PAYLOAD_NEON_POOLING_SEED.liveDomain,
    liveCtaLabel: PAYLOAD_NEON_POOLING_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: PAYLOAD_NEON_POOLING_SEED.heroImage.localPath,
      alt: PAYLOAD_NEON_POOLING_SEED.heroImage.alt,
      caption: PAYLOAD_NEON_POOLING_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: PAYLOAD_NEON_POOLING_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: PAYLOAD_NEON_POOLING_SEED.seo.metaTitle,
      description: PAYLOAD_NEON_POOLING_SEED.seo.metaDescription,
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
      `Updated & published existing article [${PAYLOAD_NEON_POOLING_SEED.slug}] (id=${existing.docs[0].id})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(
      `Created & published new article [${PAYLOAD_NEON_POOLING_SEED.slug}] (id=${created.id})`
    );
  }

  process.exit(0);
}

seedPayloadNeonPoolingArticle().catch((err) => {
  console.error('Failed to seed Payload Neon pooling article:', err);
  process.exit(1);
});
