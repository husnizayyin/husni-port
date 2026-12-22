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

export const SGAT_BRICKS_ARTICLE_SEED = {
  title: 'Building an Interactive 3D Brick Donation System for SGAT',
  slug: 'building-interactive-3d-brick-donation-system-sgat-singapore',
  subtitle:
    'How I engineered the Legacy Brick Donation web application for Sree Guruvayoorappan Ayyappan Temple (SGAT) Singapore with a custom zero-dependency WebGL renderer, automatic 2D Canvas fallback, Payload CMS v3, and atomic PostgreSQL reservations.',
  excerpt:
    'How I built an interactive 3D donation system for 2,920 physical bricks at SGAT Singapore using custom WebGL, Next.js, Payload CMS v3, and PostgreSQL.',
  category: 'Full-Stack & DevOps',
  publishedAt: '22 Dec 2026',
  publishedIso: '2026-12-22',
  readTime: '11 min read',
  featured: true,
  accent: '#d97706',
  liveUrl: 'https://bricks.sgat.org.sg/',
  liveDomain: 'bricks.sgat.org.sg',
  liveCtaLabel: 'Open SGAT Legacy Brick',
  heroImage: {
    localPath:
      '/articles/sgat-legacy-brick-donation/sgat-bricks-dining-hall-entrance-hero-desktop.png',
    alt: 'Widescreen desktop view of the 3D dining hall entrance on bricks.sgat.org.sg showing timber archway, terracotta brick walls, and live availability counters for 2,920 legacy bricks',
    caption:
      'Figure 1: Widescreen desktop view of the 3D dining hall entrance on bricks.sgat.org.sg, connected directly to the official sgat.org.sg website with live inventory counters.',
  },
  tags: [
    'SGAT Singapore',
    'WebGL 3D',
    'Next.js',
    'Payload CMS',
    'PostgreSQL',
  ],
  seo: {
    metaTitle: 'Building an Interactive 3D Brick Donation System for SGAT',
    metaDescription:
      'Architecture case study of bricks.sgat.org.sg: a custom WebGL 3D renderer with 2D fallback, 8 donor walls, and atomic Payload CMS v3 PostgreSQL reservations.',
  },
  keyTakeaways: [
    'The Legacy Brick Donation platform at bricks.sgat.org.sg maps 2,920 physical bricks across 8 dining hall and sanctum base walls at SGAT Singapore, priced in three row-based tiers (S$4,000, S$5,000, and S$6,000).',
    'Instead of shipping a heavy 3D engine like Three.js, the interactive room viewer runs on a custom zero-dependency WebGL renderer with an automatic 2D Canvas software fallback and raycast occlusion checks.',
    'Donors follow a structured 4-step workflow: explore the 8-wall isometric cutaway or first-person 3D walkthrough, pick a brick from 1 to 2,920, preview a live 2-line engraving (up to 24 characters per line) on a rotatable 300 x 150 mm copper-finish aluminium brick, and submit a reservation.',
    'The Next.js 16 and Payload CMS v3 backend enforces atomic first-come-first-win PostgreSQL inserts with UUIDv4 idempotency keys, SHA-256 request digests, same-origin CSRF checks, and authoritative server-side pricing validation.',
    'Offline payment verification (pending, completed, cancelled) fits S$4,000 to S$6,000 donations and 25-month instalment plans without losing 2.5% to 3.5% of charitable funds to card processing fees.',
  ],
  sections: [
    {
      heading: 'Digitizing 2,920 Physical Donor Bricks for SGAT Singapore',
      paragraphs: [
        'The donation system at **[bricks.sgat.org.sg](https://bricks.sgat.org.sg/)** maps 2,920 physical bricks across 8 walls in the dining hall and sanctum bases of Sree Guruvayoorappan Ayyappan Temple (SGAT) in Singapore, connecting directly to the official temple website at **[sgat.org.sg](https://sgat.org.sg)**. Every brick corresponds to an exact numbered slot from 1 to 2,920 with row-based pricing tied to its physical height on the wall.',
        'Most charity fundraising pages are flat forms with preset dollar buttons and a bank transfer note. That pattern falls short for the SGAT Legacy Brick program. Donors contribute between S$4,000 and S$6,000 per brick, and their family name or dedication is permanently engraved onto a 300 x 150 mm copper-finish aluminium plate mounted inside the temple dining hall.',
        'The core engineering problem was visual trust paired with strict inventory accuracy. A donor contributing thousands of Singapore dollars wants to see which wall holds their brick, whether the row sits at eye level or near the ceiling, and how their two-line inscription looks on copper-finish aluminium before reserving it. At the same time, temple administrators on `sgat.org.sg` cannot afford race conditions where two visitors reserve the exact same brick number.',
        'I structured the 2,920 bricks across 8 distinct walls, each spanning 20 vertical rows counted from row 1 at the top down to row 20 at the bottom. Keeping brick IDs anchored to these 8 faces ensures published brick numbers never shift when elevations are split:',
      ],
      bullets: [
        'Wall 01 (Dining hall, long wall): bricks 1 to 1,100 (1,100 slots).',
        'Wall 02 (Dining hall, left wall): bricks 1,101 to 1,620 (520 slots).',
        'Wall 03 (Guruvayoorappan base, front): bricks 1,621 to 1,880 (260 slots).',
        'Wall 04 (Guruvayoorappan base, passage): bricks 1,881 to 2,120 (240 slots).',
        'Wall 05 (Ayyappan base, passage): bricks 2,121 to 2,340 (220 slots).',
        'Wall 06 (Ayyappan base, front): bricks 2,341 to 2,580 (240 slots).',
        'Wall 07 (Ayyappan base, right side): bricks 2,581 to 2,820 (240 slots).',
        'Wall 08 (Dining hall, beside the window): bricks 2,821 to 2,920 (100 slots).',
      ],
      quote:
        'When a donation is worth several thousand dollars and tied to a permanent spot on a physical wall, the web interface should show the actual room rather than a generic dropdown of numbers.',
      images: [
        {
          src: '/articles/sgat-legacy-brick-donation/sgat-bricks-end-to-end-architecture-diagram.png',
          alt: 'End-to-end system architecture diagram connecting sgat.org.sg and bricks.sgat.org.sg through Next.js API validation guards, Payload CMS v3, PostgreSQL, and offline staff verification',
          caption:
            'Figure 2: End-to-end architecture from the public 3D donor wall and sgat.org.sg through Next.js API guards, Payload CMS v3, PostgreSQL, and offline verification.',
        },
      ],
    },
    {
      heading: 'The 4-Step Flow: From 3D Entrance to Isometric Hall Overview',
      paragraphs: [
        'Visitors on **[bricks.sgat.org.sg](https://bricks.sgat.org.sg/)** move through a four-stage flow (Wall, Brick, Personalise, and Confirm) that preserves spatial context from the full room down to a single plate. A persistent top bar links back to **[sgat.org.sg](https://sgat.org.sg)** while displaying live PostgreSQL counts for Available, Reserved, and Donated bricks.',
        'The experience opens at the 3D dining hall entrance with timber archways, terracotta walls, and warm daylight. From the hero view, visitors either launch a first-person walkthrough or open the isometric Hall Overview cutaway showing the dining hall alongside the Sree Guruvayoorappan Sanctum Base and Sree Ayyappan Sanctum Base. Eight numbered wall pins (`01` through `08`) sit directly on the axonometric floorplan next to a rotatable 3D sample brick (`Copper-finish aluminium, 300 x 150 mm`) that responds to mouse drag and keyboard arrow keys.',
        'Row-based pricing is color-coded right from this overview so donors immediately understand why center rows cost more than top or bottom rows. Rows 1 to 3 and 18 to 20 belong to Tier 1 (S$4,000, peach), rows 4 to 6 and 15 to 17 belong to Tier 2 (S$5,000, green), and the eye-level center band in rows 7 to 14 belongs to Tier 3 (S$6,000, blue).',
      ],
      images: [
        {
          src: '/articles/sgat-legacy-brick-donation/sgat-bricks-isometric-hall-overview-8-walls-desktop.png',
          alt: 'Widescreen desktop view of the isometric 3D Hall Overview on bricks.sgat.org.sg with 8 numbered wall pins, row-based pricing legend, and rotatable copper-finish aluminium sample brick side by side',
          caption:
            'Figure 3: Desktop side-by-side isometric Hall Overview mapping all 8 walls across the dining hall and both sanctum bases alongside an interactive 3D sample brick.',
        },
        {
          src: '/articles/sgat-legacy-brick-donation/sgat-bricks-4-step-donor-reservation-flow.png',
          alt: 'Process diagram showing the 4-step donor workflow from wall selection to confirmation paired with the atomic Available, Pending, Sponsored, and Cancelled reservation state machine',
          caption:
            'Figure 4: The 4-step public donor journey (Wall, Brick, Personalise, Confirm) connected to the atomic PostgreSQL reservation state machine.',
        },
      ],
    },
    {
      heading: '20-Row Wall Elevations and Live 3D Engraving Personalisation',
      paragraphs: [
        'Step 02 (Brick) transitions into a 20-row wall elevation view with directional pan controls, whole-wall zoom toggles, cross-wall brick number search (`1 - 2,920`), and a structured location dropdown. Visual states are immediately distinguishable: available bricks use tier colors, reserved bricks appear in amber with a clock icon, and completed donations appear dark with a lock icon.',
        'Number search acts as a fast shortcut for families looking for a specific meaningful number. Searching a brick that is already reserved displays its wall location, sponsorship amount, and Reserved status inline without forcing the user into the personalisation form. Searching an available brick highlights the exact slot and lets the visitor jump directly into Step 03.',
        'In Step 03 (Personalise), the selected brick floats in the foreground as a rotatable, zoomable 3D copper-finish aluminium plate in front of the active wall with its slot highlighted behind it. As the donor types their inscription (up to two lines, maximum 24 characters per line), the 3D surface engraving updates immediately. Below the canvas, the form separates engraving text from donor contact fields (full name, email, telephone) and offers either a one-time payment (`once`) or a 25-month instalment plan (`monthly`).',
      ],
      images: [
        {
          src: '/articles/sgat-legacy-brick-donation/sgat-bricks-wall-elevation-20-rows-pricing-desktop.png',
          alt: 'Widescreen desktop view of the Wall 01 20-row brick elevation on bricks.sgat.org.sg showing color-coded pricing tiers next to the direct search result for brick number 550',
          caption:
            'Figure 5: Widescreen desktop view of the 20-row elevation grid on Wall 01 distinguishing pricing tiers by row band alongside instant lookup by brick number.',
        },
        {
          src: '/articles/sgat-legacy-brick-donation/sgat-bricks-3d-copper-engraving-preview-desktop.png',
          alt: 'Widescreen desktop view of Step 03 Personalise on bricks.sgat.org.sg displaying a live rotatable 3D copper-finish aluminium brick engraved with donor text beside the personalisation form',
          caption:
            'Figure 6: Desktop side-by-side Step 03 Personalise view updating the two-line engraving on the 300 x 150 mm copper-finish aluminium plate in real time.',
        },
      ],
    },
    {
      heading: 'Custom Zero-Dependency WebGL Renderer and Automatic 2D Fallback',
      paragraphs: [
        'The interactive 3D room walkthrough on `bricks.sgat.org.sg` does not import Three.js or Babylon.js; instead, it runs on a custom WebGL renderer (`RoomViewer.tsx`, `roomRender.ts`, `roomShaders.ts`, `roomGeometry.ts`, and `roomNavigation.ts`) paired with an automatic 2D Canvas fallback (`roomFallback.ts`). Removing third-party 3D libraries kept the client JavaScript payload lean and gave me direct control over pixel ratio caps and fallback behavior on older browsers.',
        'Inside `RoomViewer.tsx`, three stacked `<canvas>` elements divide the rendering work cleanly: a primary WebGL surface (`makeGL`), a backup 2D software canvas (`makeFallback`) that activates automatically if WebGL context creation fails, and a dedicated 2D overlay canvas (`overlayCtx`) for hover highlights and active brick outlines. Keeping highlights on a separate 2D overlay keeps vector borders crisp on HiDPI screens (capped at `1.8` device pixel ratio for WebGL and `1.2` for the fallback) without re-uploading vertex buffers on every pointer move.',
        'First-person navigation (`Walk through the hall`) supports drag-to-look, scroll or pinch zoom, `WASD` and arrow-key movement, `Q` and `E` turning, and on-screen D-pad controls for touch devices. One subtle bug when drawing 2D projected overlays onto a multi-wall 3D room is bleed-through: a brick behind a sanctum pillar can project onto the same screen coordinates as the foreground wall. To prevent hidden bricks from lighting up through solid geometry, `highlight` casts a ray via `rayHit` from the camera through the projected brick center and aborts unless the closest intersected face matches the target brick ID.',
      ],
      code: {
        filename: 'src/features/donor-wall/components/RoomViewer.tsx',
        language: 'typescript',
        snippet: `function highlight(id: number, fill: string, edge: string) {
  const face = map.get(id);
  if (!face) return;
  const p = face.p.map(project);
  if (p.some((q) => !q)) return;

  const points = p as [number, number][];
  const center = points.reduce(
    (sum, q) => [sum[0] + q[0] / 4, sum[1] + q[1] / 4],
    [0, 0]
  );
  if (center[0] < 0 || center[0] > overlay.width || center[1] < 0 || center[1] > overlay.height) {
    return;
  }

  // A brick behind another wall must never light up through the foreground.
  const ndcX = (center[0] / overlay.width) * 2 - 1;
  const ndcY = 1 - (center[1] / overlay.height) * 2;
  if (rayHit(worldFaces, camera, ndcX, ndcY, aspect()) !== id) return;

  overlayCtx.fillStyle = fill;
  overlayCtx.strokeStyle = edge;
  overlayCtx.lineWidth = 1.35 * scale;
  overlayCtx.beginPath();
  points.forEach(([x, y], i) => (i ? overlayCtx.lineTo(x, y) : overlayCtx.moveTo(x, y)));
  overlayCtx.closePath();
  overlayCtx.fill();
  overlayCtx.stroke();
}`,
      },
      images: [
        {
          src: '/articles/sgat-legacy-brick-donation/sgat-bricks-webgl-3-canvas-raycast-pipeline.png',
          alt: 'Technical diagram illustrating the three stacked canvas layers (WebGL 3D Surface, 2D Software Fallback, and 2D Highlight Overlay) alongside the rayHit occlusion check that prevents hidden bricks from highlighting through foreground walls',
          caption:
            'Figure 7: The three-layer canvas architecture and rayHit occlusion check inside RoomViewer.tsx.',
        },
        {
          src: '/articles/sgat-legacy-brick-donation/sgat-bricks-first-person-3d-walkthrough-desktop.png',
          alt: 'Widescreen desktop view of the first-person 3D walkthrough modal on bricks.sgat.org.sg showing the temple dining hall interior walls with on-screen directional D-pad controls',
          caption:
            'Figure 8: Widescreen desktop view of Walk through the hall running the custom WebGL engine with first-person navigation and raycast occlusion.',
        },
      ],
    },
    {
      heading: 'Payload CMS v3 Backend: Atomic Reservations, Idempotency, and Offline Verification',
      paragraphs: [
        'All wall inventory, tier pricing, and reservation records live inside a single Next.js 16 and Payload CMS v3 backend backed by PostgreSQL (`@payloadcms/db-postgres`). Two custom collections govern the workflow: `brick-stock` (Bricks Stock Management) controls active status and 3-tier pricing for each of the 8 walls, while `brick-reservations` (Bricks Sales Management) stores incoming reservations, instalment schedules, and staff verification notes.',
        'The `GET /api/reservations` handler runs two parallel Drizzle SQL queries via `Promise.all` to fetch non-cancelled reservations and `brick_stock` rows, returning a compact map of brick statuses (`Reserved` or `Sponsored`) and per-wall availability counts. Keeping this payload strictly aggregated ensures the public 3D wall never leaks donor contact information such as email addresses or phone numbers to the browser.',
        'The write path in `POST /api/reservations` allows public reservations without forcing donors to register an account, so it enforces strict validation and concurrency controls on the server:',
      ],
      bullets: [
        'Same-origin CSRF guard: inspects both the `origin` and `sec-fetch-site` headers, rejecting cross-site submissions with `403`.',
        'Strict input normalization: validates brick IDs (`1 - 2,920`), Unicode NFC printable characters, inscription limits (1 or 2 lines, max 24 characters each), email format, and international phone numbers (7 to 15 digits).',
        'Idempotency via UUIDv4 `requestId` and SHA-256 `requestDigest`: prevents duplicate reservation records when flaky mobile networks cause clients to retry an identical request.',
        'Authoritative server-side pricing check: recalculates the row tier price directly from `brick_stock`. If staff updated tier rates while the donor had the form open, the API returns `409 PRICE_CHANGED` with the updated SGD amount.',
        'Atomic first-come-first-win insert: writes the reservation directly as `pending` with a unique reference (`SGAT-XXXX-YYYYYYYY`), then dispatches automated confirmation emails to both the donor and SGAT staff.',
      ],
      code: {
        filename: 'src/app/api/reservations/route.ts',
        language: 'typescript',
        snippet: `const quotedAmount = resolveRowPrice(rowNumber, stockRow, priceOfBrick(brick));
const amountMinor = Math.round(quotedAmount * 100);

if (input.expectedAmountMinor !== undefined && input.expectedAmountMinor !== amountMinor) {
  return reply(
    {
      code: 'PRICE_CHANGED',
      error: \`The sponsorship rate for this row has been updated to S$\${quotedAmount.toLocaleString('en-SG')}. Please review and confirm again.\`,
      amountMinor,
      currency: 'SGD',
    },
    409
  );
}

const requestDigest = crypto
  .createHash('sha256')
  .update(
    JSON.stringify([
      input.brickId,
      input.name,
      input.email,
      input.phone,
      input.inscription,
      input.plan,
    ])
  )
  .digest('hex');

const reference = \`SGAT-\${String(input.brickId).padStart(4, '0')}-\${crypto.randomUUID().slice(0, 8).toUpperCase()}\`;`,
      },
    },
    {
      heading: 'Engineering Trade-Offs and Production Lessons',
      paragraphs: [
        'Every architectural decision behind `bricks.sgat.org.sg` involved deliberate trade-offs between bundle performance, maintenance cost, and real-world temple operations. Understanding where these choices work well and where they break down matters more than celebrating the happy path.',
        'Writing a custom WebGL renderer instead of pulling in Three.js kept initial page loads fast and made it straightforward to pair WebGL with a 2D Canvas fallback and custom raycast occlusion. The trade-off is geometry maintenance: because the dining hall walls and brick coordinates are defined programmatically in TypeScript and JSON rectangles (`brick-rects.json`), adding a new curved wing or changing architectural dimensions requires code updates rather than simply re-exporting a `.glb` asset from Blender.',
        'Skipping an online credit card gateway in favor of manual offline verification (`pending` -> `completed` or `cancelled` in Payload Admin) was a pragmatic financial decision. On S$4,000 to S$6,000 donations, a 2.5% to 3.5% card processing fee would divert hundreds of dollars per brick away from the temple building fund, and Singapore donors overwhelmingly prefer PayNow, bank transfer, or GIRO for 25-month instalments. The operational risk is inventory lockup: a `pending` reservation holds a brick off the market until staff confirm or cancel it, which means admin turnaround discipline inside Payload CMS directly governs how accurately the wall reflects available stock.',
        'Finally, unifying `brick-stock` and `brick-reservations` inside the same Payload CMS backend that powers **[sgat.org.sg](https://sgat.org.sg)** eliminated dashboard sprawl for SGAT staff. Administrators manage wall activation, record payment receipt dates, store bank `transactionReference` values, and leave internal verification notes in one place. For me, the real milestone of this project was not just getting a 3D walkthrough running smoothly in the browser, but keeping every pixel on screen faithfully synchronized with 2,920 physical bricks and the daily workflow of the SGAT team in Singapore.',
        'If you want to try the interactive 3D donor wall yourself, open **[SGAT Legacy Brick at bricks.sgat.org.sg](https://bricks.sgat.org.sg/)** to walk through the dining hall, inspect all 2,920 bricks across the 8 walls, and preview a live engraving on the 300 x 150 mm copper-finish aluminium plate. To learn more about Sree Guruvayoorappan Ayyappan Temple in Singapore, temple events, and community initiatives, visit the official website at **[sgat.org.sg](https://sgat.org.sg)**.',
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
  const tokenRegex =
    /\*\*\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`]+)`/g;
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
    return existing.docs[0].id;
  }

  const absPath = path.resolve(process.cwd(), 'public', localPublicPath.replace(/^\/+/, ''));
  if (!fs.existsSync(absPath)) {
    console.warn(`  [warn] Local image not found at ${absPath}`);
    return undefined;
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

export async function buildSgatBricksLexicalContent(payload?: Payload) {
  const children: { type: string; version: number; [k: string]: unknown }[] = [];

  for (const sec of SGAT_BRICKS_ARTICLE_SEED.sections) {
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
        title: `${name} | Engineering Articles by Husni Zayyin Ansori`,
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

async function seedSgatBricksArticle() {
  console.log('Connecting to PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  // Clean up previously seeded Indonesian version if present
  const oldIndoSlug = 'sistem-donasi-3d-interaktif-bricks-sgat-singapore';
  const oldIndo = await payload.find({
    collection: 'articles',
    where: { slug: { equals: oldIndoSlug } },
    limit: 1,
    draft: true,
  });
  if (oldIndo.docs[0]) {
    await payload.delete({
      collection: 'articles',
      id: oldIndo.docs[0].id,
    });
    console.log(`Deleted previous Indonesian article [${oldIndoSlug}] (id=${oldIndo.docs[0].id})`);
  }

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    SGAT_BRICKS_ARTICLE_SEED.heroImage.localPath,
    SGAT_BRICKS_ARTICLE_SEED.heroImage.alt,
    SGAT_BRICKS_ARTICLE_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, SGAT_BRICKS_ARTICLE_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        SGAT_BRICKS_ARTICLE_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
      )
    )
  );

  const lexicalContent = await buildSgatBricksLexicalContent(payload);

  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: SGAT_BRICKS_ARTICLE_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const existingStatus =
    existing.docs[0]?._status === 'published' ? ('published' as const) : ('draft' as const);

  const data = {
    slug: SGAT_BRICKS_ARTICLE_SEED.slug,
    title: SGAT_BRICKS_ARTICLE_SEED.title,
    subtitle: SGAT_BRICKS_ARTICLE_SEED.subtitle,
    excerpt: SGAT_BRICKS_ARTICLE_SEED.excerpt,
    category: categoryId,
    publishedAt: SGAT_BRICKS_ARTICLE_SEED.publishedAt,
    publishedIso: SGAT_BRICKS_ARTICLE_SEED.publishedIso,
    readTime: SGAT_BRICKS_ARTICLE_SEED.readTime,
    featured: SGAT_BRICKS_ARTICLE_SEED.featured,
    accent: SGAT_BRICKS_ARTICLE_SEED.accent,
    liveUrl: SGAT_BRICKS_ARTICLE_SEED.liveUrl,
    liveDomain: SGAT_BRICKS_ARTICLE_SEED.liveDomain,
    liveCtaLabel: SGAT_BRICKS_ARTICLE_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: SGAT_BRICKS_ARTICLE_SEED.heroImage.localPath,
      alt: SGAT_BRICKS_ARTICLE_SEED.heroImage.alt,
      caption: SGAT_BRICKS_ARTICLE_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: SGAT_BRICKS_ARTICLE_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: SGAT_BRICKS_ARTICLE_SEED.seo.metaTitle,
      description: SGAT_BRICKS_ARTICLE_SEED.seo.metaDescription,
      ...(heroMediaId || defaultOgId ? { image: heroMediaId || defaultOgId } : {}),
    },
    _status: existingStatus,
  };

  if (existing.docs[0]) {
    await payload.update({
      collection: 'articles',
      id: existing.docs[0].id,
      draft: existingStatus === 'draft',
      data,
    });
    console.log(
      `Updated existing article [${SGAT_BRICKS_ARTICLE_SEED.slug}] (id=${existing.docs[0].id}, status=${existingStatus})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      draft: true,
      data,
    });
    console.log(
      `Created new draft article [${SGAT_BRICKS_ARTICLE_SEED.slug}] (id=${created.id}, status=draft)`
    );
  }

  process.exit(0);
}

const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].endsWith('seed-sgat-bricks-article.ts');

if (isDirectRun) {
  seedSgatBricksArticle().catch((err) => {
    console.error('Failed to seed SGAT Legacy Brick article:', err);
    process.exit(1);
  });
}
