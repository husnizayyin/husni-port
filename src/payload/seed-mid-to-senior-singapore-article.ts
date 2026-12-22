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

export const MID_TO_SENIOR_SG_SEED = {
  title: 'From Mid-Level to Senior Engineer in Singapore: System Design',
  slug: 'mid-level-to-senior-engineer-singapore-system-design',
  subtitle:
    'What actually changes when you move from closing feature tickets to owning production architecture across Next.js, PostgreSQL, Flutter, and third-party commerce platforms for Singapore teams.',
  excerpt:
    'Shipping tickets rarely gets you promoted to senior in Singapore. Here are the data, caching, API, and RFC system design skills that actually do.',
  category: 'Full-Stack & DevOps',
  publishedAt: '22 Dec 2026',
  publishedIso: '2026-12-22',
  readTime: '9 min read',
  featured: true,
  accent: '#0F172A',
  liveUrl: 'https://husnizayn.com/articles',
  liveDomain: 'husnizayn.com',
  liveCtaLabel: 'Explore More Architecture Notes',
  heroImage: {
    localPath: '/articles/mid-to-senior-singapore/hero-system-design-singapore.png',
    alt: 'Minimalist distributed system architecture diagram showing edge CDN, API layer, cache, queue, and PostgreSQL database boundaries',
    caption:
      'Moving from mid-level to senior engineering shifts your focus from individual components to the boundaries between edge caching, APIs, queues, and relational storage.',
  },
  tags: [
    'System Design',
    'Software Architecture',
    'Engineering Career',
    'Singapore Tech',
    'Next.js',
    'PostgreSQL',
  ],
  seo: {
    metaTitle: 'From Mid-Level to Senior Engineer in Singapore: System Design',
    metaDescription:
      'Practical architecture and system design skills for moving from mid-level to senior or lead software engineer in Singapore: PostgreSQL, caching, APIs, and RFCs.',
  },
  keyTakeaways: [
    'Singapore engineering teams promote on ambiguity reduction and production ownership, not on how fast you close well-defined Jira tickets.',
    'Database boundaries (indexing, transaction isolation, and connection pooling) decide whether a growing product stays fast or stalls under normal promotional traffic.',
    'Choose rendering and caching strategies by failure mode: keep public routes behind CDN cache and reserve dynamic compute for authenticated mutations.',
    'Every external webhook or payment integration needs idempotency keys, signature checks, and explicit timeout budgets before it hits production.',
    'Short, honest RFCs that document trade-offs and build-versus-buy reasoning carry more weight in remote Singapore teams than long architecture meetings.',
  ],
  sections: [
    {
      heading:
        'What Actually Separates Mid-Level from Senior and Lead Engineers in Singapore?',
      paragraphs: [
        'In Singapore engineering teams, mid-level engineers are evaluated on executing well-scoped tickets cleanly, while senior and lead engineers are evaluated on turning ambiguous business problems into maintainable systems with clear trade-offs. Speed of coding still matters, but your leverage comes from preventing expensive architectural mistakes before anyone writes the first migration.',
        'I noticed this shift clearly after moving from enterprise retail systems in Bandung and mining HRIS work in Jakarta to building production platforms remotely for Singapore clients at Archangel Digital Studios. In earlier roles, a project manager or tech lead usually handed me a fixed API contract or mobile screen spec. Working with Singapore product and agency teams flipped that expectation: a client arrives with a commercial goal (launching an F&B catering storefront, a multilingual community app, or a high-SEO content portal) and expects you to pick the right stack, define the failure boundaries, and ship on a tight timeline.',
        'If you read my earlier notes on [my engineering career from Bandung and Jakarta to Singapore](/articles/perjalanan-karir-software-engineer-dari-bandung-jakarta-hingga-singapura) or [working remotely for a Singapore digital agency](/articles/dari-kubikel-wfo-ke-wfa-software-engineer-remote-singapura), you will see a recurring pattern. Teams in Singapore tend to run lean. Engineering salaries and cloud budgets are scrutinized closely, so a senior engineer is expected to be pragmatic across boundaries rather than territorial about one framework.',
      ],
      bullets: [
        '**Scope of ambiguity**: Mid-level engineers ask "how should I implement this endpoint?" Senior engineers ask "should this state live in PostgreSQL, in Shopify metafields, or behind an edge cache?"',
        '**Cross-stack accountability**: Lead engineers own the path from DNS and Cloudflare rules down to SQL query plans and mobile retry logic.',
        '**Cost awareness**: Choosing Wix Headless or Shopify Liquid when a client needs rapid editorial autonomy often beats building a custom checkout from scratch.',
        '**Predictable delivery**: You identify risky third-party dependencies in week one instead of discovering a missing webhook or rate limit two days before launch.',
      ],
    },
    {
      heading: 'Designing Data Boundaries and PostgreSQL Schemas That Survive Growth',
      paragraphs: [
        'Strong system design starts at the data model because UI components are cheap to rewrite while bad database schemas lock you in for years. Before writing application code, map your read-to-write ratio, ownership boundaries, and the exact queries your busiest screens will run.',
        'Across multi-branch retail POS databases (MS SQL Server and MySQL at PT Anyar Retail Indonesia), mining payroll pipelines (PostgreSQL at PT Stars Global Resources Indonesia), and Next.js web portals in Singapore, most production slowdowns came from three repeatable mistakes: missing composite indexes on filtered listings, N+1 queries hidden behind ORM abstractions, and exhausted database connections during traffic spikes.',
        'When you design a PostgreSQL schema at the senior level, treat migrations as zero-downtime operations. Add nullable columns first, backfill in batches, create indexes with `CONCURRENTLY`, and only enforce `NOT NULL` constraints once existing rows are clean. Familiarize yourself with [PostgreSQL MVCC and concurrency control](https://www.postgresql.org/docs/current/mvcc.html) so you understand why long-running transactions cause table bloat and lock waits.',
        'In serverless environments like Vercel paired with managed PostgreSQL (such as Neon), connection management is part of schema design. Opening a fresh TCP connection on every cold start will exhaust `max_connections` long before CPU reaches 50%. I documented the exact pooling setup and `max` pool sizing tradeoffs in [PostgreSQL connection pooling for Payload CMS v3 on Vercel and Neon](/articles/postgresql-connection-pooling-payload-cms-v3-vercel-neon).',
      ],
      bullets: [
        '**Index for real access patterns**: Put the equality filter column before the range or sort column in composite B-tree indexes (for example, `(tenant_id, published_at DESC)`).',
        '**Bound every query**: Select only the columns a route renders and enforce explicit `LIMIT` clauses on public endpoints.',
        '**Separate OLTP from reporting**: Heavy monthly payroll or multi-store sales exports should run against indexed summary tables or asynchronous jobs, never inside a user-facing request timeout.',
      ],
    },
    {
      heading: 'Caching, Edge Delivery, and Rendering Strategy Trade-Offs',
      paragraphs: [
        'A senior engineer does not default to client-side fetching or pure SSR for every page; they place each route on the cheapest caching tier that satisfies its freshness requirement. Every uncached database read on a public marketing or directory page is wasted latency and unnecessary infrastructure spend.',
        'In modern Next.js App Router projects, you have four practical levers: static generation at build time, time-based Incremental Static Regeneration (ISR), On-Demand ISR triggered by CMS hooks, and dynamic SSR for personalized sessions. Reviewing the [Next.js App Router caching guide](https://nextjs.org/docs/app/guides/caching) alongside [Cloudflare Cache documentation](https://developers.cloudflare.com/cache/) helps you align browser headers, CDN edge TTLs, and origin revalidation so they do not fight each other.',
        'The trade-off is always staleness versus origin load. If a Singapore family portal or event directory updates articles a few times a day, serving cached HTML from the edge with a long fallback TTL and purging specific paths via `revalidatePath` or `revalidateTag` on publish gives readers sub-second loads while protecting PostgreSQL. I walked through the production hook implementation in [On-Demand ISR and cache invalidation patterns in Payload CMS v3](/articles/on-demand-isr-cache-invalidation-payload-cms-v3).',
        'Where does aggressive caching break down? Anywhere inventory, seat availability, or personalized pricing changes every second. For F&B delivery time-slots or intercity bus seat maps, cache the static shell and menu metadata aggressively, then fetch live slot availability from a lightweight, rate-limited endpoint with `no-store`.',
      ],
    },
    {
      heading: 'Designing Resilient APIs and Third-Party Integrations',
      paragraphs: [
        'Production systems in Singapore rarely live in isolation: they talk to payment gateways, Shopify webhooks, WhatsApp or email providers, and mobile clients on spotty MRT networks. Senior engineers assume every network call will eventually time out, arrive twice, or arrive out of order.',
        'Three rules eliminate most integration incidents: verify webhook signatures before parsing payloads, require an idempotency key on every state-changing endpoint or webhook consumer, and set explicit abort timeouts on outbound HTTP requests so a slow upstream vendor cannot tie up your Node.js event loop or serverless concurrency.',
        'When building mobile clients in Flutter or React Native alongside backend APIs, design error payloads as structured contracts (machine-readable `code`, human-readable `message`, and `retryable` boolean). That lets mobile apps distinguish between a validation mistake and a transient network drop without guessing from raw status strings.',
        'Here is a compact TypeScript pattern for an idempotent webhook processor that safely deduplicates retries using a PostgreSQL unique constraint before executing side effects:',
      ],
      code: {
        filename: 'src/lib/idempotent-webhook.ts',
        language: 'typescript',
        snippet: `import crypto from 'crypto';

interface WebhookStore {
  claimEvent(eventId: string, source: string): Promise<boolean>;
  markCompleted(eventId: string): Promise<void>;
  markFailed(eventId: string, reason: string): Promise<void>;
}

export function verifyHmacSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody, 'utf8')
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(signatureHeader, 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export async function processIdempotentWebhook(
  store: WebhookStore,
  eventId: string,
  source: string,
  handler: () => Promise<void>
): Promise<{ status: 'processed' | 'duplicate' }> {
  // Backing SQL uses INSERT ... ON CONFLICT (event_id) DO NOTHING
  const claimed = await store.claimEvent(eventId, source);
  if (!claimed) {
    return { status: 'duplicate' };
  }

  try {
    await handler();
    await store.markCompleted(eventId);
    return { status: 'processed' };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    await store.markFailed(eventId, message);
    throw error;
  }
}`,
      },
      quote:
        'An integration is not finished when the happy path returns 200 OK. It is finished when the same webhook delivered three times produces one database row and zero duplicate charges.',
    },
    {
      heading: 'Writing RFCs, Communicating Trade-Offs, and Leading Without a Title',
      paragraphs: [
        'Technical leadership in Singapore remote and hybrid teams is largely a written skill. A concise one-page Request for Comments (RFC) that states the problem, two realistic options, the rejected alternatives, and the rollback plan saves days of circular Slack threads and unnecessary calls.',
        'Singapore stakeholders appreciate direct, structured communication. Skip long preambles and put the recommendation at the top. If a client wants custom features on top of Shopify or Wix Studio, lay out the exact boundary: what the platform handles natively (checkout security, PCI compliance, staff dashboards), what custom code you will own (delivery date pickers, custom API bridges), and what maintenance cost comes with each choice.',
        'You do not need a Lead title to practice this. Start writing short architecture notes in Pull Requests and Notion before major features: list the database tables touched, cache tags invalidated, environment variables required, and how to revert safely if metrics degrade after deploy.',
      ],
      bullets: [
        '**Context and constraints**: State the business goal, traffic profile, and team size in three sentences.',
        '**Decision and trade-offs**: Explain why you chose Option A over Option B, including where Option A breaks down.',
        '**Operational readiness**: Name the logs, alerts, and rollback steps before the first line of code is merged.',
      ],
    },
    {
      heading: 'Common Traps When Transitioning from Mid-Level to Senior Engineer',
      paragraphs: [
        'The fastest way to stall a senior promotion is confusing architectural complexity with engineering maturity. Splitting a three-developer product into six microservices with a message broker looks impressive on a whiteboard, but it multiplies deployment overhead, local debugging friction, and partial-failure modes.',
        'A modular monolith backed by PostgreSQL, clear domain folders, and a CDN handles far more traffic than most early and mid-stage products ever see. Extract a separate service only when you hit a concrete scaling, compliance, or independent deployment bottleneck that a monolith cannot solve cleanly.',
        'The second trap is neglecting observability until after an outage. Senior engineers wire structured error logging, uptime checks, and slow-query visibility into the initial release. Knowing why a checkout request failed at 11 PM in five minutes instead of two hours is what earns long-term trust from founders, PMs, and clients.',
        'If you are working toward a senior or lead role in Singapore today, pick one production system you already touch and own its full lifecycle: audit its slowest PostgreSQL query, document its caching boundary, add idempotency to its riskiest external integration, and write a one-page RFC for the next major feature. Those four habits build real architectural judgment faster than memorizing abstract system design flashcards.',
      ],
    },
  ] as SeedSection[],
};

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
  const isExternal = /^https?:\/\//i.test(url);
  return {
    type: 'link',
    id: crypto.randomUUID(),
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 3,
    fields: {
      linkType: 'custom',
      newTab: isExternal,
      url,
    },
    children: [makeTextNode(label, bold ? 1 : 0)],
  };
}

function parseInlineNodes(input: string, inheritedFormat = 0): Record<string, unknown>[] {
  const nodes: Record<string, unknown>[] = [];
  const tokenRegex =
    /\*\*\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)\*\*|\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(makeTextNode(input.slice(lastIndex, match.index), inheritedFormat));
    }

    if (match[1] && match[2]) {
      nodes.push(makeLinkNode(match[1], match[2], true));
    } else if (match[3] && match[4]) {
      nodes.push(makeLinkNode(match[3], match[4], Boolean(inheritedFormat & 1)));
    } else if (match[5]) {
      nodes.push(...parseInlineNodes(match[5], inheritedFormat | 1));
    } else if (match[6]) {
      nodes.push(...parseInlineNodes(match[6], inheritedFormat | 2));
    } else if (match[7]) {
      nodes.push(makeTextNode(match[7], inheritedFormat | 16));
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(makeTextNode(input.slice(lastIndex), inheritedFormat));
  }

  return nodes.length > 0 ? nodes : [makeTextNode(input, inheritedFormat)];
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

  for (const sec of MID_TO_SENIOR_SG_SEED.sections) {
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

async function seedMidToSeniorSingaporeArticle() {
  console.log('Connecting to husni-port PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    MID_TO_SENIOR_SG_SEED.heroImage.localPath,
    MID_TO_SENIOR_SG_SEED.heroImage.alt,
    MID_TO_SENIOR_SG_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, MID_TO_SENIOR_SG_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        MID_TO_SENIOR_SG_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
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
    where: { slug: { equals: MID_TO_SENIOR_SG_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: MID_TO_SENIOR_SG_SEED.slug,
    title: MID_TO_SENIOR_SG_SEED.title,
    subtitle: MID_TO_SENIOR_SG_SEED.subtitle,
    excerpt: MID_TO_SENIOR_SG_SEED.excerpt,
    category: categoryId,
    publishedAt: MID_TO_SENIOR_SG_SEED.publishedAt,
    publishedIso: MID_TO_SENIOR_SG_SEED.publishedIso,
    readTime: MID_TO_SENIOR_SG_SEED.readTime,
    featured: MID_TO_SENIOR_SG_SEED.featured,
    accent: MID_TO_SENIOR_SG_SEED.accent,
    liveUrl: MID_TO_SENIOR_SG_SEED.liveUrl,
    liveDomain: MID_TO_SENIOR_SG_SEED.liveDomain,
    liveCtaLabel: MID_TO_SENIOR_SG_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: MID_TO_SENIOR_SG_SEED.heroImage.localPath,
      alt: MID_TO_SENIOR_SG_SEED.heroImage.alt,
      caption: MID_TO_SENIOR_SG_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: MID_TO_SENIOR_SG_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: MID_TO_SENIOR_SG_SEED.seo.metaTitle,
      description: MID_TO_SENIOR_SG_SEED.seo.metaDescription,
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
      `Updated & published existing article [${MID_TO_SENIOR_SG_SEED.slug}] (id=${existing.docs[0].id})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(
      `Created & published new article [${MID_TO_SENIOR_SG_SEED.slug}] (id=${created.id})`
    );
  }

  process.exit(0);
}

seedMidToSeniorSingaporeArticle().catch((err) => {
  console.error('Failed to seed mid-to-senior Singapore article:', err);
  process.exit(1);
});
