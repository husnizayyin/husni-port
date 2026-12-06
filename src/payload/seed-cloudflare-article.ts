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

export const CLOUDFLARE_ARTICLE_SEED = {
  title:
    'How I Built My Daily Developer Environment on Cloudflare: R2, Tunnels, Zero Trust, and Private Databases',
  slug: 'cloudflare-developer-environment-r2-tunnels-zero-trust-database',
  subtitle:
    'A practical walkthrough of how I replaced port forwarding, fragile VPNs, and unpredictable S3 bills with a single Cloudflare-backed stack—covering R2 object storage, cloudflared tunnels, Zero Trust access, remote SSH workflows, and private PostgreSQL databases.',
  excerpt:
    'Running remote engineering work across multiple production apps gets messy fast. Here is the exact Cloudflare environment I built—combining R2 Storage, Tunnels, Zero Trust, remote SSH, and private databases—and how it simplified my daily workflow.',
  category: 'Full-Stack & DevOps',
  publishedAt: '05 Dec 2026',
  publishedIso: '2026-12-05',
  readTime: '14 min read',
  featured: true,
  accent: '#F38020',
  liveUrl: 'https://husnizayn.com',
  liveDomain: 'husnizayn.com',
  liveCtaLabel: 'Explore Live Architecture on husnizayn.com',
  heroImage: {
    localPath: '/articles/cloudflare-dev-environment/hero-cloudflare-workflow-diagram.jpg',
    alt: 'Cloudflare developer environment workflow diagram connecting a remote laptop through Zero Trust Access and Cloudflare Tunnel to R2 Object Storage, remote Docker development apps, and a private PostgreSQL database',
    caption:
      'End-to-end overview of my Cloudflare developer stack: every request enters through Zero Trust and encrypted outbound tunnels, feeding R2 media storage, remote dev containers, and private databases with zero exposed ports.',
  },
  tags: [
    'Cloudflare',
    'Cloudflare R2',
    'Cloudflare Tunnel',
    'Zero Trust',
    'DevOps',
    'Remote Work',
    'PostgreSQL',
    'Self-Hosting',
    'System Architecture',
    'Docker',
  ],
  seo: {
    metaTitle: 'How I Built My Dev Environment on Cloudflare | Husni Zayyin',
    metaDescription:
      'How I wired Cloudflare R2, Tunnels, Zero Trust, SSH remote workflows, and private PostgreSQL databases into a fast, zero-port daily engineering stack.',
    keywords: [
      'Cloudflare developer environment',
      'Cloudflare R2 storage setup',
      'Cloudflare Tunnel cloudflared',
      'Cloudflare Zero Trust SSH',
      'remote developer workflow',
      'private PostgreSQL Cloudflare Tunnel',
      'self-hosted dev environment',
      'Husni Zayyin Ansori',
    ],
  },
  keyTakeaways: [
    'Moving media, CMS uploads, and database backups to Cloudflare R2 removed egress billing anxiety while keeping S3-compatible tooling intact.',
    'Cloudflare Tunnels let me expose staging apps, internal admin panels, and SSH without opening a single inbound port on my router or VPS firewall.',
    'Putting Cloudflare Zero Trust in front of internal tools replaces clunky VPN clients with clean browser-based SSO and short-lived identity sessions.',
    'Keeping PostgreSQL strictly inside a private network—paired with tunnel access, connection pooling, and automated R2 backups—gives production-grade safety at hobby-tier cost.',
  ],
  sections: [
    {
      heading: 'Why I Built This Stack',
      paragraphs: [
        'For a long time, my personal infrastructure looked like an archaeological dig. I had one VPS running Docker containers with an Nginx reverse proxy I was half-afraid to touch, an AWS S3 bucket whose billing alert went off whenever a client shared a media-heavy staging page, a rotating collection of temporary ngrok URLs that expired right before a demo, and an OpenVPN config file that broke every time I switched from home fiber to mobile tethering.',
        'None of those tools were bad on their own. The problem was the tax of gluing them together while working remotely. When you build web platforms, CMS backends, and client prototypes from different networks—home, a café, or on the road—friction compounds quickly. One morning you waste forty minutes debugging why your ISP put you behind Carrier-Grade NAT (CGNAT) and broke your router port forwarding. The next afternoon you notice bots hammering port 22 and port 5432 in your server logs because you forgot to tighten a firewall rule after a late-night hotfix.',
        'I wanted one boring, predictable foundation. Specifically, I had four non-negotiable rules for my next setup: zero open inbound ports on my machines, zero surprise bandwidth bills for serving images and backups, zero VPN clients to babysit on my laptop, and a remote coding experience that felt indistinguishable from working directly on my home workstation.',
        'I was already using Cloudflare for DNS on my personal domains, so I decided to see how far I could push its developer platform before hitting a wall. Over a couple of weekends—and plenty of trial and error on live projects, including this very portfolio—I wired together **R2 Storage**, **Cloudflare Tunnels**, **Zero Trust Access**, a **remote SSH development workflow**, and a **private database layer**. Months later, it is the quietest, most dependable part of my engineering life. I barely think about infrastructure anymore, which is the highest compliment I can pay a setup.',
      ],
      images: [
        {
          src: '/articles/cloudflare-dev-environment/01-why-cloudflare-stack.jpg',
          alt: 'Comparison illustration showing tangled legacy cloud infrastructure, exposed ports, and VPN timeouts transitioning into a clean unified Cloudflare edge stack',
          caption:
            'Figure 1 — Trading scattered reverse proxies, exposed ports, and flaky VPN clients for a single Cloudflare edge perimeter.',
        },
      ],
    },
    {
      heading: 'Cloudflare R2 Object Storage',
      paragraphs: [
        'The first piece I migrated was object storage. Almost every application I build—whether it is a Payload CMS site, a Next.js storefront, or an internal tool—needs somewhere reliable to store uploaded images, PDFs, generated assets, and nightly database dumps. For years, the default answer was AWS S3 paired with CloudFront. It works, of course, but S3 pricing always carries a quiet psychological penalty: egress fees. Every time an article goes mildly viral or a client uploads high-resolution product photos, you start doing mental math on bandwidth costs.',
        'Cloudflare R2 fixed that mental overhead immediately because it charges **zero egress fees**. You pay for stored gigabytes and API operations, and that is it. Even better, R2 speaks the standard S3 API. I did not have to rewrite storage layers or learn a proprietary SDK. In my Node.js and Next.js projects—including `@payloadcms/storage-s3`—migrating from S3 to R2 meant swapping four environment variables: the endpoint URL, the bucket name, and the R2 access key pair.',
        'For public assets like blog photography and diagrams, I attach a custom domain (for example, `assets.husnizayn.com`) directly to the R2 bucket through Cloudflare DNS. Doing that automatically puts Cloudflare CDN caching in front of the bucket. Once an image is requested the first time, subsequent visitors across Southeast Asia, Europe, or the US hit the nearest edge cache without even counting as a Class B read operation against R2.',
        'I separate my storage into clear buckets by responsibility rather than dumping everything into one place. That small habit keeps IAM-style scoped API tokens tight: a compromised web app token can never touch my private database backups.',
      ],
      bullets: [
        '**Public media buckets (`media-prod`)**: Bound to a custom domain with aggressive `Cache-Control` headers (`public, max-age=31536000, immutable`) for versioned CMS images and static assets.',
        '**Private backup buckets (`db-backups-private`)**: Public access disabled completely, written to only via scoped API tokens with object lifecycle rules that automatically expire snapshots older than 30 days.',
        '**Staging and scratch buckets (`media-staging`)**: Isolated from production so I can wipe test uploads freely without risking broken links on live sites.',
      ],
      code: {
        filename: 'src/lib/r2-storage.ts',
        language: 'typescript',
        snippet: `import { s3Storage } from '@payloadcms/storage-s3';

export const r2MediaPlugin = s3Storage({
  collections: {
    media: {
      prefix: 'media',
      generateFileURL: ({ filename, prefix }) =>
        \`https://assets.husnizayn.com/\${prefix}/\${filename}\`,
    },
  },
  bucket: process.env.R2_BUCKET!,
  config: {
    endpoint: \`https://\${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com\`,
    region: 'auto',
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  },
});`,
      },
      images: [
        {
          src: '/articles/cloudflare-dev-environment/02-cloudflare-r2-storage.jpg',
          alt: 'Technical diagram of Cloudflare R2 Object Storage connecting via S3-compatible API to a global edge CDN cache with zero egress fees for media assets and backups',
          caption:
            'Figure 2 — R2 sits behind a custom domain with edge caching for public media while keeping private backup buckets isolated behind scoped tokens.',
        },
      ],
    },
    {
      heading: 'Zero-Port Cloudflare Tunnels',
      paragraphs: [
        'Once storage was sorted, I tackled the part of self-hosting that always gave me the biggest headache: exposing services safely. Historically, if I wanted to run a staging server on a spare Linux mini-PC at home or a cheap VPS, I had to configure router port forwarding (ports 80 and 443), set up Dynamic DNS for changing residential IPs, issue Let\'s Encrypt certificates, and keep Nginx or Caddy updated on the public interface. Worse, if my home ISP switched me to CGNAT, port forwarding stopped working altogether.',
        'Cloudflare Tunnel (`cloudflared`) turns that whole model upside down. Instead of opening inbound ports on your firewall and letting the internet knock on your machine, you run a lightweight daemon inside your private network. That daemon opens encrypted **outbound-only** connections to multiple Cloudflare edge data centers. To the outside world, your server has no public IP, no open ports, and no exposed SSH banner for automated scanners to poke at.',
        'Setting up a tunnel takes about five minutes, and managing routes via a declarative `config.yml` (or directly inside the Zero Trust dashboard) feels clean and version-controllable. Every subdomain points straight to a local service or Docker container port on `localhost` or an internal Docker bridge network. Cloudflare handles TLS termination, HTTP/3, and DDoS mitigation at the edge before a single byte travels down the tunnel.',
        'The practical difference in my daily work was immediate. I run a quiet Linux workstation at home with plenty of RAM and NVMe storage. Through one persistent `cloudflared` systemd service, it cleanly serves staging previews (`staging.husnizayn.com`), an internal analytics tool, my self-hosted Docker registry, and an SSH endpoint—all behind a residential router with zero forwarded ports.',
      ],
      quote:
        'The best firewall rule is not having an inbound port open in the first place. Outbound-only tunnels shrink your attack surface from the entire public internet down to your Cloudflare edge rules.',
      code: {
        filename: '/etc/cloudflared/config.yml',
        language: 'yaml',
        snippet: `tunnel: 9f4e2a1b-7c3d-4e8a-b1f0-2d8c9a7e4f12
credentials-file: /etc/cloudflared/9f4e2a1b-7c3d-4e8a-b1f0-2d8c9a7e4f12.json

ingress:
  - hostname: staging.husnizayn.com
    service: http://127.0.0.1:3000
  - hostname: cms-preview.husnizayn.com
    service: http://127.0.0.1:3001
  - hostname: ssh.husnizayn.com
    service: ssh://127.0.0.1:22
  - hostname: db-admin.husnizayn.com
    service: http://127.0.0.1:5050
  - service: http_status:404`,
      },
      images: [
        {
          src: '/articles/cloudflare-dev-environment/03-cloudflare-tunnel-architecture.jpg',
          alt: 'Architecture diagram of Cloudflare Tunnel showing a private local server behind a locked firewall establishing an encrypted outbound-only connection to the Cloudflare Global Edge',
          caption:
            'Figure 3 — With cloudflared running outbound-only connections, your router and server firewall stay completely closed to inbound traffic.',
        },
      ],
    },
    {
      heading: 'Locking Down with Zero Trust',
      paragraphs: [
        'Exposing internal services through a tunnel is convenient, but convenience without access control is just a faster way to leak a staging environment. You never want Google indexing an unfinished client build, and you definitely do not want random scanners reaching your database admin UI or SSH daemon.',
        'This is where **Cloudflare Zero Trust** (specifically Cloudflare Access) becomes the real superpower of the stack. Instead of building custom login screens for every internal tool or forcing clients to install a VPN app just to review a staging link, I place an Access policy directly in front of the hostname at the Cloudflare edge. If an incoming request does not carry a valid Cloudflare Access JWT, it never even reaches my tunnel—let alone my home server.',
        'I wired my Zero Trust account to two identity providers: **GitHub** (for my own engineering tools and SSH) and **One-Time PIN via Email** (for clients and project managers). When a client in Singapore needs to review a work-in-progress Next.js build at `staging.husnizayn.com`, I simply add their email address to that application\'s allowlist. They visit the URL, enter a 6-digit code sent to their inbox, and they are in. No shared passwords in Slack, no IP whitelisting that breaks when they work from a hotel, and full audit logs showing who accessed what and when.',
        'For automated workflows—like GitHub Actions running Playwright smoke tests against staging or a webhook hitting a protected endpoint—interactive browser login obviously will not work. Cloudflare solves this cleanly with **Service Tokens**. You generate a `CF-Access-Client-Id` and `CF-Access-Client-Secret` header pair, drop them into your CI secrets, and attach a `Service Auth` policy to the application. Humans authenticate with SSO; machines authenticate with rotatable service headers.',
      ],
      bullets: [
        '**Strict personal tools (`ssh.husnizayn.com`, `db-admin.husnizayn.com`)**: Restricted exclusively to my primary GitHub account with a 12-hour session duration and hardware MFA.',
        '**Client staging previews (`staging.husnizayn.com`)**: Email OTP allowlist scoped by domain or specific client email addresses, with instant revocation once a project launches.',
        '**CI/CD & webhooks**: Authenticated via Cloudflare Service Tokens passed in HTTP headers so automated pipelines never get blocked by the login gate.',
      ],
      images: [
        {
          src: '/articles/cloudflare-dev-environment/04-cloudflare-zero-trust.jpg',
          alt: 'Illustration of Cloudflare Zero Trust Access identity shield verifying SSO and Email OTP tokens at the network edge before allowing encrypted access to staging apps and SSH',
          caption:
            'Figure 4 — Every unauthenticated request is stopped at the Cloudflare edge before it ever touches the tunnel or origin machine.',
        },
      ],
    },
    {
      heading: 'My Remote Dev Workflow',
      paragraphs: [
        'Putting R2, Tunnels, and Zero Trust together did more than tidy up my hosting—it fundamentally changed how I code on the move. When you work remotely, your laptop battery and CPU are precious. Running four Docker containers, a local PostgreSQL instance, Redis, a Next.js dev server, and a browser with twenty tabs on a thin laptop in a coffee shop will drain your battery in two hours and turn your keyboard into a space heater.',
        'My solution was to treat my home Linux workstation as my personal cloud dev box and connect to it through Cloudflare. Because `ssh.husnizayn.com` is routed over my Cloudflare Tunnel and guarded by Zero Trust, I can SSH into my workstation from anywhere in the world using a three-line entry in `~/.ssh/config`. The first time I connect in a day, `cloudflared` pops open a quick browser tab to verify my identity, drops a short-lived token locally, and hands me a rock-solid SSH session.',
        'On top of that SSH tunnel, I run **VS Code / Cursor Remote-SSH** (or Neovim inside `tmux` when I am on shaky hotel Wi-Fi). All the heavy lifting—`pnpm install`, Docker builds, Next.js compilation, Payload CMS type generation, and database migrations—executes on my wired home machine. My laptop stays cool, silent, and sip-level light on battery.',
        'Sharing work in progress with teammates or clients is just as effortless. If I spin up a feature branch on port `3000` on my remote box, it is instantly live on my Zero Trust-protected staging hostname with valid HTTPS. No waiting ten minutes for a cloud CI build just to check a responsive layout tweak on my phone or let a designer test an animation.',
      ],
      code: {
        filename: '~/.ssh/config',
        language: 'sshconfig',
        snippet: `Host devbox
  HostName ssh.husnizayn.com
  User husnizayn
  ProxyCommand /usr/local/bin/cloudflared access ssh --hostname %h
  ServerAliveInterval 60
  ServerAliveCountMax 3
  ForwardAgent yes`,
      },
      images: [
        {
          src: '/articles/cloudflare-dev-environment/05-remote-dev-workflow.jpg',
          alt: 'Diagram of a remote software engineer workflow showing a laptop connecting via encrypted SSH-over-Cloudflare-Tunnel to a remote workstation running Docker containers and live staging previews',
          caption:
            'Figure 5 — Coding from a lightweight laptop while Docker, Next.js builds, and staging previews run on a wired remote workstation over SSH-through-Tunnel.',
        },
      ],
    },
    {
      heading: 'Database Architecture and Security',
      paragraphs: [
        'Databases are where shortcuts come back to bite you hardest. Early in my career, I made the classic mistake of binding PostgreSQL to `0.0.0.0:5432` on a VPS and relying on a strong password. Within hours, the logs were full of credential-stuffing bots from every corner of the planet. In my Cloudflare environment, I enforce one strict rule: **PostgreSQL never gets a public IP or a public port.**',
        'My primary PostgreSQL instance runs inside a private Docker network bound strictly to `127.0.0.1:5432` on the host. Applications deployed on the same host talk to it over the private bridge network with sub-millisecond latency. When I need to inspect tables or run a migration from my laptop using TablePlus, DataGrip, or `psql`, I do not open port 5432. Instead, I either piggyback on my existing Zero Trust SSH connection with local port forwarding (`ssh -L 5433:127.0.0.1:5432 devbox`) or use `cloudflared access tcp` directly to a private TCP tunnel.',
        'What about serverless workloads or edge deployments on Vercel and Cloudflare Workers that need to query that database? That is where **Cloudflare Hyperdrive** and **Cloudflare D1** fit neatly into the picture. For global read-heavy edge utilities, feature flags, or lightweight analytics, D1 gives me SQLite right at the edge with zero connection management. For full relational apps backed by PostgreSQL, Hyperdrive sits in front of my database to handle connection pooling and query caching at the edge—turning slow cross-region TCP + TLS handshakes into fast, pooled connections without exhausting PostgreSQL `max_connections`.',
        'Finally, a database without tested backups is just temporary storage. I run a lightweight cron job every night at 03:00 that executes `pg_dump`, compresses the snapshot with `zstd`, encrypts it, and streams it straight into my private Cloudflare R2 backup bucket. Because R2 has no egress fees, I also run a monthly restore drill onto a throwaway Docker container to verify the backups actually restore cleanly—without paying a cent to download my own data.',
      ],
      code: {
        filename: 'scripts/backup-postgres-to-r2.sh',
        language: 'bash',
        snippet: `#!/usr/bin/env bash
set -euo pipefail

TIMESTAMP=$(date +"%Y-%m-%d_%H-%M")
BACKUP_FILE="/tmp/pg_prod_\${TIMESTAMP}.sql.zst"

# Dump from private PostgreSQL container and compress with zstd
docker exec postgres-prod pg_dump -U postgres -d app_prod | zstd -T0 -9 > "$BACKUP_FILE"

# Upload straight to private Cloudflare R2 bucket via rclone
rclone copyto "$BACKUP_FILE" "r2:db-backups-private/postgres/pg_prod_\${TIMESTAMP}.sql.zst"

# Clean up local temp file
rm -f "$BACKUP_FILE"
echo "Backup uploaded safely to R2: pg_prod_\${TIMESTAMP}.sql.zst"`,
      },
      images: [
        {
          src: '/articles/cloudflare-dev-environment/06-cloudflare-database-architecture.jpg',
          alt: 'Database security architecture showing a private PostgreSQL instance with no public port 5432, connected via Cloudflare Tunnel and Hyperdrive pooling, with automated encrypted backups streaming to R2 Storage',
          caption:
            'Figure 6 — Private PostgreSQL stays locked on localhost while Tunnel/SSH handles admin access, Hyperdrive pools edge traffic, and nightly backups stream straight to R2.',
        },
      ],
    },
    {
      heading: 'Mistakes and Lessons Learned',
      paragraphs: [
        'Every architecture diagram looks spotless on paper. In reality, I broke plenty of things while dialing this environment in, and those snags taught me more than the documentation ever did. If you plan to build a similar Cloudflare stack, here are the exact traps that cost me an evening so you can sidestep them.',
        'The first snag was **CORS headers on Cloudflare R2**. Everything worked fine when loading `<img>` tags from my custom R2 domain, so I thought I was done. Then a client app tried to fetch a PDF and render a canvas preview directly from R2 in the browser, and CORS blocked it cold. R2 buckets do not ship with permissive CORS rules by default—you have to explicitly define allowed origins, methods (`GET`, `HEAD`, `PUT` for presigned uploads), and headers in the bucket settings, and then purge the Cloudflare edge cache so stale preflight responses do not linger.',
        'The second trap was **webhooks colliding with Zero Trust**. I put Cloudflare Access in front of an entire staging domain (`staging.husnizayn.com`) and patted myself on the back. Two hours later, Stripe and Shopify staging webhooks started failing with `302 Redirect` responses because Cloudflare Access was redirecting the webhook POST requests to the login screen! The fix was simple once I spotted it: create a dedicated Access Bypass rule specifically for `/api/webhooks/*` while relying on cryptographic HMAC signature verification inside the webhook handler itself.',
        'The third lesson involved **WebSockets and long-lived connections through Tunnels**. Next.js Hot Module Replacement (HMR) and certain live preview streams dropped intermittently when I routed dev servers through a tunnel with default timeouts. Switching to explicit `httpHostHeader` alignment in `cloudflared` and keeping `ServerAliveInterval` configured in SSH eliminated the random disconnects completely.',
      ],
      bullets: [
        '**Always configure R2 CORS early**: Especially if your frontend uses presigned URLs for direct browser-to-R2 uploads or canvas image processing.',
        '**Carve out webhook paths from Zero Trust login**: Use Bypass rules for signed webhook endpoints (`/api/webhooks/*`) and Service Tokens for automated CI jobs.',
        '**Pin `cloudflared` updates carefully**: Run `cloudflared` as a managed systemd service (or pinned Docker image) with auto-restart enabled so a host reboot never leaves your remote box unreachable.',
        '**Test your R2 restore script, not just the backup script**: A silent `pg_dump` permission error can happily upload empty 20-byte files for weeks if you never check file sizes or run test restores.',
      ],
      images: [
        {
          src: '/articles/cloudflare-dev-environment/07-cloudflare-lessons-learned.jpg',
          alt: 'Diagnostic illustration highlighting common Cloudflare environment pitfalls and fixes including R2 CORS headers, Zero Trust webhook bypass, WebSocket stability, and DNS routing checks',
          caption:
            'Figure 7 — Four real-world production snags I hit while wiring up R2, Tunnels, and Zero Trust—and the exact fixes that kept them from coming back.',
        },
      ],
    },
    {
      heading: 'Final Thoughts on the Setup',
      paragraphs: [
        'Looking back at where I started—juggling separate cloud storage bills, babysitting Nginx configs, and crossing my fingers every time I needed to SSH in from an unfamiliar Wi-Fi network—this Cloudflare environment feels like a different league of calm. The biggest win is not any single feature; it is how cleanly the pieces reinforce each other. R2 handles media and backups without egress anxiety. Tunnels kill open firewall ports for good. Zero Trust turns security into a two-second SSO check instead of a VPN chore. And keeping PostgreSQL private behind the same perimeter lets me sleep well at night.',
        'From a cost perspective, it is almost absurdly efficient for an independent engineer or small studio. Cloudflare Tunnels are free. Zero Trust covers up to 50 users on the free tier—way more than enough for me, my teammates, and my staging clients. R2 gives you 10 GB of storage and millions of operations free every month with zero egress charges. My entire personal developer infrastructure—serving my portfolio media, multiple staging apps, remote SSH dev box, and nightly encrypted PostgreSQL backups—regularly lands under **$5 a month** in total cloud spend.',
        'Is this setup right for everyone? If you are running a 200-person enterprise with strict compliance mandates requiring isolated AWS VPC peering and dedicated DevOps squads, you already have heavier machinery in place. But if you are a solo engineer, a remote contractor, a founder, or part of a lean agency team shipping web and mobile products every week, building your daily environment on Cloudflare gives you 90% of enterprise-grade security and ergonomics with 10% of the operational drag.',
        'If you want to try this yourself, do not migrate everything in one weekend. Start small: move one project\'s media uploads to R2, or spin up a single `cloudflared` tunnel for your local staging box and lock it behind a Zero Trust email policy. Once you feel how clean it is to close your last open firewall port and still reach your dev environment from anywhere in the world, you will never want to go back.',
      ],
      images: [
        {
          src: '/articles/cloudflare-dev-environment/08-cloudflare-workflow-results.jpg',
          alt: 'Editorial dashboard illustration summarizing the results of a unified Cloudflare developer environment with connected R2, Tunnel, Zero Trust, Remote Workflow, and Database nodes',
          caption:
            'Figure 8 — One cohesive perimeter for storage, tunneling, identity, remote coding, and private data—keeping daily engineering fast, secure, and remarkably low-maintenance.',
        },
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

export async function buildCloudflareLexicalContent(payload?: Payload) {
  const children: { type: string; version: number; [k: string]: unknown }[] = [];

  for (const sec of CLOUDFLARE_ARTICLE_SEED.sections) {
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

async function seedCloudflareArticle() {
  console.log('Connecting to PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    CLOUDFLARE_ARTICLE_SEED.heroImage.localPath,
    CLOUDFLARE_ARTICLE_SEED.heroImage.alt,
    CLOUDFLARE_ARTICLE_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, CLOUDFLARE_ARTICLE_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        CLOUDFLARE_ARTICLE_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
      )
    )
  );

  const lexicalContent = await buildCloudflareLexicalContent(payload);

  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: CLOUDFLARE_ARTICLE_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: CLOUDFLARE_ARTICLE_SEED.slug,
    title: CLOUDFLARE_ARTICLE_SEED.title,
    subtitle: CLOUDFLARE_ARTICLE_SEED.subtitle,
    excerpt: CLOUDFLARE_ARTICLE_SEED.excerpt,
    category: categoryId,
    publishedAt: CLOUDFLARE_ARTICLE_SEED.publishedAt,
    publishedIso: CLOUDFLARE_ARTICLE_SEED.publishedIso,
    readTime: CLOUDFLARE_ARTICLE_SEED.readTime,
    featured: CLOUDFLARE_ARTICLE_SEED.featured,
    accent: CLOUDFLARE_ARTICLE_SEED.accent,
    liveUrl: CLOUDFLARE_ARTICLE_SEED.liveUrl,
    liveDomain: CLOUDFLARE_ARTICLE_SEED.liveDomain,
    liveCtaLabel: CLOUDFLARE_ARTICLE_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: CLOUDFLARE_ARTICLE_SEED.heroImage.localPath,
      alt: CLOUDFLARE_ARTICLE_SEED.heroImage.alt,
      caption: CLOUDFLARE_ARTICLE_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: CLOUDFLARE_ARTICLE_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: CLOUDFLARE_ARTICLE_SEED.seo.metaTitle,
      description: CLOUDFLARE_ARTICLE_SEED.seo.metaDescription,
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
      `✅ Updated existing article [${CLOUDFLARE_ARTICLE_SEED.slug}] (id=${existing.docs[0].id})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(
      `✅ Created new article [${CLOUDFLARE_ARTICLE_SEED.slug}] (id=${created.id})`
    );
  }

  process.exit(0);
}

const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].endsWith('seed-cloudflare-article.ts');

if (isDirectRun) {
  seedCloudflareArticle().catch((err) => {
    console.error('❌ Failed to seed Cloudflare article:', err);
    process.exit(1);
  });
}
