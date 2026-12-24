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

export const NEXTJS_ACTIONS_VS_API_SEED = {
  title: 'Next.js Server Actions vs API Routes: When to Use Which',
  slug: 'nextjs-server-actions-vs-api-routes-when-to-use-which',
  subtitle:
    'A production guide to choosing between Next.js App Router Server Actions and Route Handlers across forms, caching, webhooks, mobile APIs, and security boundaries.',
  excerpt:
    'Compare Next.js Server Actions and Route Handlers with real production rules for forms, webhooks, mobile APIs, caching, and security.',
  category: 'Next.js Platforms',
  publishedAt: '23 Dec 2026',
  publishedIso: '2026-12-23',
  readTime: '10 min read',
  featured: true,
  accent: '#0F172A',
  liveUrl: 'https://husnizayn.com/articles',
  liveDomain: 'husnizayn.com',
  liveCtaLabel: 'Explore More Next.js Notes',
  heroImage: {
    localPath:
      '/articles/nextjs-server-actions-vs-api-routes/hero-server-actions-vs-api-routes.png',
    alt: 'Architecture diagram comparing Next.js App Router Server Actions for React UI mutations and Route Handlers for webhooks and mobile APIs feeding a shared service layer',
    caption:
      'Next.js Server Actions handle UI-bound mutations and cache invalidation, while Route Handlers expose explicit HTTP contracts for webhooks, mobile apps, and cached reads.',
  },
  tags: [
    'Next.js',
    'TypeScript',
    'React Server Components',
    'API Design',
    'Full-Stack Architecture',
  ],
  seo: {
    metaTitle: 'Next.js Server Actions vs API Routes: When to Use Which',
    metaDescription:
      'Practical guide to Next.js Server Actions vs API Routes (Route Handlers): caching, webhooks, mobile clients, error handling, and security tradeoffs.',
  },
  keyTakeaways: [
    'Use Server Actions for UI-driven mutations inside the same Next.js app where form state, redirects, and cache revalidation belong together.',
    'Use Route Handlers (/api/*) for any external caller, webhook, Flutter or React Native mobile client, CDN-cacheable GET request, or custom HTTP status contract.',
    'Every Server Action compiles to a reachable HTTP POST endpoint, so authenticate and validate inputs inside every action body rather than trusting middleware alone.',
    'React queues concurrent Server Actions sequentially within a client session, making Route Handlers a better fit for parallel data fetches or background polling.',
    'Keep business logic in a shared TypeScript service module so both Server Actions and Route Handlers stay thin wrappers that are easy to swap later.',
  ],
  sections: [
    {
      heading: 'Why Next.js Teams Keep Mixing Up Server Actions and Route Handlers',
      paragraphs: [
        'Use Server Actions for mutations triggered by your own React UI, and use Route Handlers (API Routes) whenever a request needs a stable HTTP contract for external callers, mobile apps, webhooks, or HTTP caching. Most bugs in Next.js App Router projects happen when teams try to force one primitive to cover both jobs.',
        'When Server Actions became stable in the Next.js App Router, many developers treated them as a total replacement for `route.ts` files. Teams started fetching dashboard lists inside Server Actions, proxying payment webhooks through form handlers, or rewriting clean REST endpoints into RPC functions that no external client could call. Weeks later, the same teams ran into slow sequential requests, uncacheable reads, missing HTTP status codes, and brittle mobile integrations.',
        'The opposite mistake shows up just as often. Engineers migrating from the older Pages Router sometimes ignore Server Actions entirely and wire every simple newsletter form or profile update through a manual `fetch("/api/...")` wrapper, hand-written JSON serialization, and `router.refresh()`. That adds boilerplate without gaining any real API boundary when no third-party client ever consumes that endpoint.',
        'Across the production Next.js platforms I have built for clients in Singapore, including ParentGuide.sg, RetireWell.com.sg, the SGAT Digital Portal, and husnizayn.com, the boundary became clear only after dealing with real traffic, CMS webhooks, and companion mobile apps. Treating Server Actions and Route Handlers as two different tools with distinct transport rules saves hours of refactoring later.',
      ],
    },
    {
      heading: 'How Server Actions Actually Work Under the Hood',
      paragraphs: [
        'A Server Action is a React Server Function compiled by Next.js into an auto-generated HTTP POST endpoint bound to your UI bundle, carrying encrypted action identifiers and serialized arguments. It is not a private direct database call that skips the network.',
        'According to the Next.js App Router documentation and React Server Functions documentation, adding `"use server"` at the top of a file or function tells the compiler to split that function onto the server runtime. On the client, React replaces the import with a lightweight RPC stub. When a user submits a form or invokes the action from an event handler, the browser sends a POST request to the current page URL with a `Next-Action` header identifying which server function should run.',
        'Because Next.js owns both sides of the wire for Server Actions, it can fold two round-trips into one. Inside a single response, the server can mutate PostgreSQL, call `revalidateTag` or `revalidatePath`, execute a redirect, and return the freshly rendered React Server Component payload for the updated UI. That single-round-trip model is why forms feel fast and why you stop writing manual client cache invalidation glue for simple CRUD screens.',
        'That convenience comes with transport rules that you cannot opt out of. Every Server Action uses HTTP `POST`, returns React Flight payload formatting rather than arbitrary JSON schemas, cannot be cached at a CDN edge using `Cache-Control` headers, and generates non-stable action IDs across builds unless configured otherwise. Knowing those mechanics up front explains why Server Actions shine inside one React app and break down the moment anything outside that React app needs to talk to them.',
      ],
      quote:
        'A Server Action is still a public HTTP POST endpoint with a generated name. The compiler removes your fetch boilerplate, not your responsibility for auth, validation, or transport design.',
    },
    {
      heading: 'When Server Actions Are the Right Choice',
      paragraphs: [
        'Server Actions are the right choice for authenticated or public mutations initiated directly by React components inside the same Next.js deployment, especially forms that need immediate cache invalidation or progressive enhancement. They remove redundant serialization code while keeping input types close to the database layer.',
        'In practice, three everyday scenarios almost always favor Server Actions in my App Router codebases:',
        'The first is form submissions that work with `useActionState`, such as updating account settings, submitting a community event registration on RetireWell.com.sg, or saving an inquiry form. Returning a typed result object gives the client predictable field-level validation errors without defining a separate REST error envelope or manually checking `res.ok`.',
        'The second is tightly coupled UI mutations followed immediately by server data revalidation. When an authenticated staff member toggles a listing status or updates a schedule slot, running `revalidateTag` inside the same action guarantees the user sees the updated server-rendered list in the same network round-trip.',
        'The third is internal admin workflows where no external service, mobile app, or partner ever needs to call the mutation over plain HTTP. Keeping those mutations in `src/app/actions/` avoids cluttering `/api/*` with UI-specific endpoints that you would otherwise have to version and document as public contracts.',
      ],
      bullets: [
        'Contact, waitlist, inquiry, and profile edit forms tied to React components in the same repository.',
        'Admin dashboard toggles, approval buttons, and draft actions that call `revalidatePath` or `revalidateTag`.',
        'Progressive enhancement flows where standard HTML `<form action={fn}>` submission should still function before JavaScript finishes hydrating.',
      ],
      code: {
        filename: 'src/app/actions/bookings.ts',
        language: 'typescript',
        snippet: `'use server';

import { revalidateTag } from 'next/cache';
import { getSessionUser } from '@/lib/auth';
import { createEventBooking, type BookingResult } from '@/services/bookings';

export interface BookingActionState {
  status: 'idle' | 'success' | 'error';
  message: string;
  bookingId?: string;
}

export async function submitBookingAction(
  _prevState: BookingActionState,
  formData: FormData
): Promise<BookingActionState> {
  // Always authenticate inside the action body.
  const user = await getSessionUser();
  if (!user) {
    return { status: 'error', message: 'Please sign in to reserve a seat.' };
  }

  const eventId = String(formData.get('eventId') ?? '').trim();
  const seats = Number(formData.get('seats') ?? '1');

  if (!eventId || !Number.isInteger(seats) || seats < 1 || seats > 4) {
    return { status: 'error', message: 'Enter a valid event and seat count (1 to 4).' };
  }

  const result: BookingResult = await createEventBooking({
    userId: user.id,
    eventId,
    seats,
  });

  if (!result.ok) {
    return { status: 'error', message: result.error };
  }

  revalidateTag(\`event-\${eventId}\`);
  return {
    status: 'success',
    message: 'Your seat reservation is confirmed.',
    bookingId: result.bookingId,
  };
}`,
      },
    },
    {
      heading: 'When API Routes (Route Handlers) Are Non-Negotiable',
      paragraphs: [
        'Route Handlers (`app/api/.../route.ts`) are non-negotiable whenever a non-React caller, external webhook, mobile client, or HTTP caching layer interacts with your backend. They give you complete control over HTTP methods, status codes, raw request bodies, headers, and streaming responses as defined in HTTP Semantics RFC 9110.',
        'If you build companion mobile applications alongside a web portal, as I did on the SGAT Digital Portal paired with its Flutter mobile app and across multi-branch retail platforms using Flutter and React Native, mobile clients cannot safely call Next.js Server Actions. Those internal RPC endpoints change action hashes across deployments and expect React Flight responses. A typed REST endpoint under `/api/v1/*` gives mobile builds a stable, versioned JSON contract that survives web redeploys without breaking older app installs.',
        'Webhooks from payment gateways, Shopify, or headless CMS platforms are another hard line. Verifying an HMAC signature requires reading the exact raw request body via `await request.text()` before JSON parsing, inspecting custom signature headers, and returning explicit HTTP status codes such as `200`, `400`, or `401` so the sender knows whether to stop retrying or back off. Server Actions do not expose raw request bodies or arbitrary HTTP status codes cleanly.',
        'Read-heavy public endpoints also belong in Route Handlers or Server Components, never in Server Actions. A `GET` Route Handler can emit `Cache-Control` headers for Cloudflare or Vercel edge caching, participate in browser HTTP caches, serve generated PDFs or CSV exports with `Content-Disposition`, and stream Server-Sent Events (SSE) or AI responses chunk by chunk.',
      ],
      bullets: [
        'Incoming webhooks (payments, Shopify, CMS events) that require raw body signature checks and exact 2xx, 4xx, or 5xx status codes.',
        'Public or partner REST APIs consumed by Flutter, React Native, curl scripts, or third-party integrations.',
        'GET endpoints that benefit from CDN caching via `Cache-Control` headers, such as autocomplete search, public directories, or RSS and sitemap feeds.',
        'File downloads, CSV/PDF exports, image proxies, CORS-enabled cross-origin endpoints, and SSE streaming responses.',
        'Health check probes (`/api/health`) called by uptime monitors or container orchestrators.',
      ],
    },
    {
      heading: 'Security, Concurrency, and Failure Modes People Miss',
      paragraphs: [
        'The three most common production incidents with Server Actions come from assuming they are private server code, using them for concurrent data fetching, and ignoring error serialization rules. Treating them like ordinary client-facing endpoints prevents all three.',
        'First, security boundaries matter just as much in `"use server"` files as in `route.ts` files. Developers sometimes guard `/dashboard` in middleware and assume actions imported by dashboard components inherit that protection. They do not. A direct POST request with a discovered action ID and a crafted payload can bypass UI restrictions unless the action itself verifies the caller session, checks role-based permissions, and validates every field with strict runtime checks. Never accept trusted prices, role flags, or `userId` values from action arguments or hidden form inputs.',
        'Second, React executes Server Actions sequentially in a client queue. If you call two or three Server Actions in `Promise.all` inside a `useEffect` to load independent widgets, React runs them one after another instead of in parallel, creating an avoidable request waterfall. Use Server Components for initial page reads and `GET` Route Handlers when client components genuinely need parallel fetches.',
        'Third, predictable error handling diverges between the two mechanisms. In production builds of Next.js, uncaught errors thrown inside a Server Action are sanitized before reaching the browser to prevent leaking internal stack traces or SQL messages. That is good for security, but terrible for UX if you rely on `try/catch` around `throw new Error("Sold out")` to show user-facing messages. Return structured result objects (`{ ok: false, error: "..." }`) for expected validation or domain failures, and reserve thrown errors for unexpected outages. In Route Handlers, map expected errors to accurate HTTP status codes (`400`, `401`, `403`, `404`, `409`, `429`) alongside a stable JSON error body.',
        'Finally, remember build skew and action IDs during rolling deployments. If a user keeps an older tab open across a deploy and submits a form calling a renamed or deleted Server Action, the old action hash may fail to resolve. Keeping critical public integrations on versioned Route Handlers and handling stale-action recovery gracefully keeps long-lived browser sessions reliable.',
      ],
    },
    {
      heading: 'A Production Decision Matrix for Next.js App Router',
      paragraphs: [
        'When reviewing a pull request in a Next.js App Router repository, you can classify almost every server entry point in under ten seconds by checking who calls it and what HTTP behavior it needs. If the caller is your own React component mutating state, start with a Server Action; if anything else applies, reach for a Route Handler.',
        'Apply these concrete production rules across your team so pull request reviews stay consistent:',
      ],
      bullets: [
        'Form submission inside the same Next.js app (auth, contact, CRUD edit): use a Server Action with typed return state and runtime input validation.',
        'Initial page data loading (public portal, article, directory detail): use neither. Read directly in a Server Component via your service layer or database client.',
        'Client-side parallel fetching, filtering, or infinite scroll where HTTP caching helps: use a `GET` Route Handler with explicit `Cache-Control` headers.',
        'External webhook (Stripe, Shopify, Payload, WhatsApp): use a `POST` Route Handler with raw body HMAC verification and exact status codes.',
        'Mobile app backend (Flutter, React Native, native iOS/Android): use versioned Route Handlers (`/api/v1/*`) with stable JSON contracts and token auth.',
        'File download, CSV/PDF export, or binary upload from third-party clients: use a Route Handler with proper `Content-Type` and `Content-Disposition` headers.',
        'Long-lived streaming response or Server-Sent Events (AI chat, live logs): use a Route Handler returning a Web `ReadableStream`.',
        'Cross-origin request needing CORS preflight (`OPTIONS`) headers: use a Route Handler.',
      ],
    },
    {
      heading: 'Structuring a Shared Service Layer So Switching Costs Stay Low',
      paragraphs: [
        'Putting database queries, validation, and permission rules inside a plain TypeScript service module lets Server Actions and Route Handlers act as thin transport adapters. When business logic lives in `src/services/`, changing a mutation from a Server Action to a REST endpoint for a new mobile app takes minutes instead of a rewrite.',
        'I follow this pattern across full-stack Next.js and PostgreSQL applications because requirements rarely stay frozen. A community booking flow might launch as web-only on day one, where a Server Action is the simplest path. Six months later, when the client launches a Flutter companion app or lets a partner embed the booking widget, you add a 25-line `route.ts` handler that authenticates the bearer token, parses the JSON body, and calls the exact same `createEventBooking` function. Zero duplicated SQL transactions, zero divergent seat-capacity bugs.',
        'Below is a minimal pattern showing one shared service module consumed by both the Server Action above and an external `POST /api/v1/bookings` Route Handler:',
      ],
      code: {
        filename: 'src/app/api/v1/bookings/route.ts',
        language: 'typescript',
        snippet: `import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { verifyBearerToken } from '@/lib/auth';
import { createEventBooking } from '@/services/bookings';

export async function POST(request: Request) {
  const user = await verifyBearerToken(request.headers.get('authorization'));
  if (!user) {
    return NextResponse.json(
      { code: 'UNAUTHORIZED', message: 'Missing or invalid bearer token.' },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' },
      { status: 400 }
    );
  }

  const eventId =
    typeof body === 'object' && body !== null && 'eventId' in body
      ? String((body as { eventId: unknown }).eventId).trim()
      : '';
  const seats =
    typeof body === 'object' && body !== null && 'seats' in body
      ? Number((body as { seats: unknown }).seats)
      : 0;

  if (!eventId || !Number.isInteger(seats) || seats < 1 || seats > 4) {
    return NextResponse.json(
      { code: 'VALIDATION_ERROR', message: 'Provide a valid eventId and seats (1 to 4).' },
      { status: 400 }
    );
  }

  const result = await createEventBooking({
    userId: user.id,
    eventId,
    seats,
  });

  if (!result.ok) {
    const status = result.code === 'SOLD_OUT' ? 409 : 422;
    return NextResponse.json({ code: result.code, message: result.error }, { status });
  }

  revalidateTag(\`event-\${eventId}\`);
  return NextResponse.json({ bookingId: result.bookingId }, { status: 201 });
}`,
      },
      quote:
        'Good Next.js architecture treats Server Actions and Route Handlers as disposable transport shells. The real product logic belongs in plain TypeScript modules that do not import next/headers or next/server.',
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

function parseInlineNodes(input: string, inheritedFormat = 0): Record<string, unknown>[] {
  const nodes: Record<string, unknown>[] = [];
  const tokenRegex = /\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(makeTextNode(input.slice(lastIndex, match.index), inheritedFormat));
    }

    if (match[1]) {
      nodes.push(...parseInlineNodes(match[1], inheritedFormat | 1));
    } else if (match[2]) {
      nodes.push(...parseInlineNodes(match[2], inheritedFormat | 2));
    } else if (match[3]) {
      nodes.push(makeTextNode(match[3], inheritedFormat | 16));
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

  for (const sec of NEXTJS_ACTIONS_VS_API_SEED.sections) {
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

async function seedNextjsActionsVsApiArticle() {
  console.log('Connecting to husni-port PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    NEXTJS_ACTIONS_VS_API_SEED.heroImage.localPath,
    NEXTJS_ACTIONS_VS_API_SEED.heroImage.alt,
    NEXTJS_ACTIONS_VS_API_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, NEXTJS_ACTIONS_VS_API_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        NEXTJS_ACTIONS_VS_API_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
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

  const computedReadTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`;

  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: NEXTJS_ACTIONS_VS_API_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: NEXTJS_ACTIONS_VS_API_SEED.slug,
    title: NEXTJS_ACTIONS_VS_API_SEED.title,
    subtitle: NEXTJS_ACTIONS_VS_API_SEED.subtitle,
    excerpt: NEXTJS_ACTIONS_VS_API_SEED.excerpt,
    category: categoryId,
    publishedAt: NEXTJS_ACTIONS_VS_API_SEED.publishedAt,
    publishedIso: NEXTJS_ACTIONS_VS_API_SEED.publishedIso,
    readTime: computedReadTime,
    featured: NEXTJS_ACTIONS_VS_API_SEED.featured,
    accent: NEXTJS_ACTIONS_VS_API_SEED.accent,
    liveUrl: NEXTJS_ACTIONS_VS_API_SEED.liveUrl,
    liveDomain: NEXTJS_ACTIONS_VS_API_SEED.liveDomain,
    liveCtaLabel: NEXTJS_ACTIONS_VS_API_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: NEXTJS_ACTIONS_VS_API_SEED.heroImage.localPath,
      alt: NEXTJS_ACTIONS_VS_API_SEED.heroImage.alt,
      caption: NEXTJS_ACTIONS_VS_API_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: NEXTJS_ACTIONS_VS_API_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: NEXTJS_ACTIONS_VS_API_SEED.seo.metaTitle,
      description: NEXTJS_ACTIONS_VS_API_SEED.seo.metaDescription,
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
      `Updated & published existing article [${NEXTJS_ACTIONS_VS_API_SEED.slug}] (id=${existing.docs[0].id}, readTime=${computedReadTime})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(
      `Created & published new article [${NEXTJS_ACTIONS_VS_API_SEED.slug}] (id=${created.id}, readTime=${computedReadTime})`
    );
  }

  process.exit(0);
}

seedNextjsActionsVsApiArticle().catch((err) => {
  console.error('Failed to seed Next.js Server Actions vs API Routes article:', err);
  process.exit(1);
});
