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

export const ZMUSIC_ARTICLE_SEED = {
  title: 'Z Music: Building an Open-Source YouTube Music Alternative for the Web',
  slug: 'z-music-open-source-youtube-music-alternative-web-app',
  subtitle:
    'How I built Z Music, an open-source web-only YouTube Music alternative with synchronized lyrics, Three.js WebGL scenes, a Payload CMS v3 and Neon PostgreSQL backend, and an upcoming React Native mobile app.',
  excerpt:
    'Z Music is an open-source YouTube Music alternative built for the web with React 19, Vite, Three.js WebGL atmosphere shaders, synced lyrics, Payload CMS v3, and Neon PostgreSQL. Here is the full technical architecture, what ships on web today, and how the React Native mobile client is being built next.',
  category: 'Full-Stack & DevOps',
  publishedAt: '18 Dec 2026',
  publishedIso: '2026-12-18',
  readTime: '14 min read',
  featured: true,
  accent: '#adfa1d',
  liveUrl: 'https://z-music-tau.vercel.app',
  liveDomain: 'z-music-tau.vercel.app',
  liveCtaLabel: 'Open Z Music Web App',
  repoName: 'husnizayyin/z-music',
  repoUrl: 'https://github.com/husnizayyin/z-music',
  heroImage: {
    localPath:
      '/articles/z-music/z-music-open-source-youtube-music-alternative-stage-dark.png',
    alt: 'Z Music open-source YouTube Music alternative web app showing the dark Stage listening room with rain WebGL atmosphere, floating top navigation bar, and Cmd+K search input',
    caption:
      'Figure 1: Z Music dark listening room on the web, pairing a focused search stage and live ambient rain scene with a single floating navigation pill.',
  },
  tags: [
    'YouTube Music Alternative',
    'Open Source',
    'React 19',
    'Vite',
    'TypeScript',
    'Three.js',
    'Payload CMS',
    'Neon PostgreSQL',
    'React Native',
    'Web Audio',
  ],
  seo: {
    metaTitle: 'Z Music: Open-Source YouTube Music Alternative for Web',
    metaDescription:
      'Z Music is an open-source YouTube Music alternative for the web with synced lyrics, WebGL scenes, Payload CMS v3, Neon PostgreSQL, and React Native next.',
  },
  keyTakeaways: [
    'Z Music is open source and currently ships as a web-only YouTube Music alternative at z-music-tau.vercel.app, while the React Native and Expo Router mobile app is under active development.',
    'A custom server bridge (server/ytmPlugin.ts in local Vite dev and cms/src/lib/ytmCore.ts in production) proxies YouTube Music WEB_REMIX search, regional charts across seven markets, and synchronized lyrics without browser CORS failures.',
    'The listening room renders four procedural Three.js GLSL scenes (aurora, rain, snow, and godrays) that react to pointer position and pause automatically when the browser tab is hidden.',
    'Payload CMS v3 on Next.js 15 App Router and Neon PostgreSQL powers HTTP-only cookie authentication, public/private playlists, synced queues, community following feeds, and a dynamic role-and-module RBAC console.',
    'The upcoming mobile client in mobile/ targets Android and iOS using Expo Router, Zustand, React Native Reanimated, youtubei.js, and a custom native Android foreground audio bridge for background playback and lockscreen controls.',
  ],
  sections: [
    {
      heading: 'Why I Built an Open-Source YouTube Music Alternative for the Web',
      paragraphs: [
        'Most desktop music streaming web apps treat listening like a secondary activity inside a crowded feed. Open a mainstream client in a browser tab and you are greeted by rows of algorithmic carousels, promotional banners, tiny lyric sidebars, and heavy chrome that competes with the track you actually came to hear. When I spend eight or ten hours a day writing code in a browser and terminal, I want a YouTube Music alternative that feels like a quiet studio desk rather than a social shopping mall.',
        'That frustration led me to build **[Z Music](https://z-music-tau.vercel.app)**, an open-source web music player and social listening room hosted publicly on GitHub at **[husnizayyin/z-music](https://github.com/husnizayyin/z-music)**. Right now, Z Music is available exclusively on the web. You can open it directly in a desktop or mobile browser, search the YouTube Music catalog, browse regional charts, read time-synced lyrics on a full-bleed stage, and save playlists to a real PostgreSQL-backed account without installing a native desktop binary.',
        'Making the project open source was a deliberate engineering decision. Many listeners looking for a free YouTube Music alternative on the web end up on opaque wrapper sites stuffed with trackers or abandoned frontends that break the moment an upstream endpoint changes. By publishing the entire stack in one repository, including the Vite React 19 frontend, the YouTube Music proxy core, the Payload CMS v3 backend, and the in-progress React Native codebase, any developer can audit how requests work, fork the interface, or self-host their own instance on Vercel and Neon PostgreSQL.',
        'Choosing web-first distribution also kept the feedback loop tight. Shipping a web client meant I could test lyrics synchronization timing, WebGL shader frame budgets, keyboard shortcuts, and server-side RBAC in real browsers immediately, before tackling the stricter OS-level constraints of background audio services on Android and iOS.',
      ],
      quote:
        'A listening room on the web should keep the typography legible, the controls predictable, and the playback path transparent enough to inspect in source code.',
    },
    {
      heading: 'What Ships in Z Music Web Today (And Why It Is Web-Only for Now)',
      paragraphs: [
        'If you open [z-music-tau.vercel.app](https://z-music-tau.vercel.app) today, you get a complete web application rather than a static prototype. I structured the product around four primary views accessible from a single floating glass navigation bar: Stage, Discover, Community, and Profile (plus an Admin RBAC view for authorized roles). Guests can browse regional charts, search any artist or song, and start playback right away without creating an account.',
        'Account-gated actions start only when data needs persistence across sessions. Saving tracks to custom playlists, toggling Public or Private visibility on a playlist, syncing the Play Queue across reloads, and following other listeners require signing in with a Z Music account. That split keeps the first-visit experience frictionless for anyone evaluating Z Music as a YouTube Music alternative, while still enforcing real database ownership on every write endpoint.',
        'Here is what is live in the web release right now:',
      ],
      bullets: [
        'Stage listening room with time-synced lyrics, manual timing offset adjustment (in 0.1-second increments), Auto Preview, and Auto Mood switching across four WebGL scenes.',
        'Discover hub featuring Top Music by Country across seven regions (Indonesia, Global, United States, Japan, South Korea, United Kingdom, and Malaysia), recently played history, Daily Discover pools, and four mood-based mixes.',
        'Fast catalog search modal triggered via Cmd+K or Ctrl+K, supporting artist/title queries, preset discovery chips, direct playback, queue insertion, and playlist assignment.',
        'Slide-over Playlist and Next to Play queue drawer with drag-free track reordering controls, queue clearing, and an Auto Next switch that fetches related tracks when the queue ends.',
        'Public and private user profiles (/profile and /u/:username) with editable bio and handle, playlist visibility controls, follower lists, and a Community activity feed.',
        'Bilingual interface switcher (English and Indonesian) and full dark/light theme support built on semantic CSS custom properties.',
      ],
      images: [
        {
          src: '/articles/z-music/z-music-discover-regional-charts-dark.png',
          alt: 'Z Music Discover hub showing Top Music by Country regional chart switcher for ID, GLB, US, JP, KR, UK, and MY with Play All and queue buttons',
          caption:
            'Figure 2: The Discover hub queries regional charts across seven markets and lets listeners queue tracks or launch a full chart session with one click.',
        },
        {
          src: '/articles/z-music/z-music-youtube-music-catalog-search-dark.png',
          alt: 'Z Music Cmd+K YouTube Music catalog search modal displaying track results with album names, durations, Next queue actions, and Add to Playlist buttons',
          caption:
            'Figure 3: The Cmd+K search modal proxies YouTube Music catalog queries through the backend and exposes direct Next-queue and Playlist actions per track.',
        },
      ],
    },
    {
      heading: 'Full-Stack Architecture: Vite, React 19, Payload CMS v3, and Neon PostgreSQL',
      paragraphs: [
        'A common mistake when building a media web app is dumping everything into client-side localStorage and calling it a day. That works for a weekend demo, but it collapses as soon as you want shareable public playlists, user profiles, follower feeds, and role-based moderation. At the same time, running a heavy server-rendered framework for an interactive WebGL audio stage adds unnecessary hydration complexity around continuous audio playback.',
        'To get the best of both worlds, Z Music uses a two-service monorepo architecture deployed behind a single origin via Vercel Services (defined in `vercel.json`). The client listening room in the root directory is a fast single-page application built with **Vite 6.2**, **React 19.1**, **TypeScript 5.7**, **Tailwind CSS 3.4**, **Framer Motion 12**, and **Three.js 0.174**. Because the audio player and WebGL canvas stay mounted at the root of the SPA, navigating between Stage, Discover, Community, and Profile never interrupts playback or drops the current track buffer.',
        'Alongside the SPA, the `cms/` directory runs **Payload CMS v3 (3.97.0)** embedded inside **Next.js 15.4 App Router** and connected to **Neon PostgreSQL** via `@payloadcms/db-postgres`. In production, `vercel.json` routes `/api/*`, `/admin`, `/admin/*`, and `/_next/*` to the `cms` service while all other paths resolve to the Vite `web` bundle. Locally, `vite.config.ts` mirrors that exact routing with a dev proxy targeting `http://localhost:3001`.',
        'Why does same-origin routing matter so much here? Because Payload CMS issues an **HTTP-only `payload-token` cookie** on login and registration. Serving the Vite frontend and the Payload API under the same origin eliminates cross-site cookie headaches, avoids storing JWTs in readable `localStorage`, and lets browser `fetch` calls send credentials automatically without brittle CORS wildcard workarounds.',
      ],
      bullets: [
        'Frontend SPA (`src/`): Vite 6, React 19, TypeScript, Tailwind CSS, Framer Motion, Lucide icons, and Three.js for procedural WebGL backgrounds.',
        'YouTube Music Bridge (`server/ytmPlugin.ts` and `cms/src/lib/ytmCore.ts`): Server-side search, regional chart curation, related track resolution, and LRCLIB synced lyrics parser.',
        'Headless CMS and Auth (`cms/`): Payload CMS v3 on Next.js 15 App Router with custom REST endpoints under `/api/zmusic/*` and an admin panel at `/admin`.',
        'Database: Neon serverless PostgreSQL storing users, roles, custom modules, playlists, synced queues, follow graphs, activity logs, and telemetry events.',
        'Mobile workspace (`mobile/`): React Native 0.88 and Expo Router codebase currently under active development, sharing the same backend and domain model.',
      ],
      images: [
        {
          src: '/articles/z-music/z-music-playlist-queue-drawer-auto-next.png',
          alt: 'Z Music slide-over Playlist and Next to Play queue drawer in dark mode showing the currently playing track, Auto Next toggle switch, and ordered queue items',
          caption:
            'Figure 4: The slide-over Playlist and Play Queue drawer persists ordered tracks in Neon PostgreSQL and includes an Auto Next switch for continuous playback.',
        },
      ],
    },
    {
      heading: 'Proxying the YouTube Music Catalog and Synced Lyrics Without CORS Failures',
      paragraphs: [
        'Browsers block direct client-side requests to YouTube Music internal endpoints because of strict CORS policies and origin headers. To solve this cleanly, I built a dedicated server bridge that exists in two synchronized places: a Vite dev middleware plugin (`server/ytmPlugin.ts`) for instant local iteration, and a production Next.js/Payload module (`cms/src/lib/ytmCore.ts`) served under the unified `/api/*` namespace.',
        'When a user searches for a track or switches regions in the Discover hub, the backend constructs a `WEB_REMIX` client context scoped to the requested country code (`gl`) and language (`hl`), attaches standard YouTube Music origin headers, and normalizes the nested response payload into a flat `YtmTrackResult` contract (`videoId`, `title`, `artist`, `album`, `durationSec`, `durationText`, `thumbnail`). Keeping that normalization on the server shields the React UI from upstream JSON shape changes and guarantees every track row renders consistent durations and fallback `i.ytimg.com` artwork.',
        'Regional discovery is driven by curated query maps (`COUNTRY_CHART_QUERIES` and `DAILY_DISCOVER_POOLS`) across `ID`, `GLOBAL`, `US`, `JP`, `KR`, `GB`, and `MY`, paired with four mood-mapped mix definitions (`chill`, `latenight`, `focus`, and `upbeat`) that map directly to the stage WebGL scenes (`aurora`, `rain`, `snow`, `godrays`).',
        'Synchronized lyrics follow a multi-step lookup pipeline. Once a track starts playing, the backend queries LRCLIB with the normalized artist, title, and duration to fetch timestamped `.lrc` lines. Each timestamped line is parsed into start and end windows (`time`, `endTime`), grouped into sections, and annotated with a scene mood. If an LRC offset drifts slightly compared to a YouTube Music video intro, the Stage view includes a manual `+ / -` sync offset control so listeners can align vocals to the exact tenth of a second.',
      ],
      code: {
        filename: 'cms/src/lib/ytmCore.ts',
        language: 'typescript',
        snippet: `interface YtmTrackResult {
  videoId: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  durationText: string;
  thumbnail: string;
}

const YTM_HEADERS = {
  'Content-Type': 'application/json',
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Origin: 'https://music.youtube.com',
  Referer: 'https://music.youtube.com/',
};

function makeYtmContext(country = 'ID', lang = 'id') {
  const gl = /^[A-Z]{2}$/.test(country.toUpperCase()) ? country.toUpperCase() : 'ID';
  const hl = lang === 'en' ? 'en' : 'id';
  return {
    client: {
      clientName: 'WEB_REMIX',
      clientVersion: '1.20241201.01.00',
      hl,
      gl,
    },
  };
}

const COUNTRY_CHART_QUERIES: Record<string, string> = {
  ID: 'Top 50 Indonesia hits songs 2025 2026',
  GLOBAL: 'Global Top 50 songs hits billboard',
  US: 'Top 50 USA billboard hot 100 songs',
  JP: 'Top 50 Japan J-Pop hits songs',
  KR: 'Top 50 Korea K-Pop hits songs',
  GB: 'Top 50 UK Official Charts hits songs',
  MY: 'Top 50 Malaysia hits songs',
};`,
      },
    },
    {
      heading: 'Designing the Listening Room: Custom Three.js WebGL Shaders and Visual Restraint',
      paragraphs: [
        'A lot of open-source music players either look like bare unstyled HTML tables or swing too far in the opposite direction with heavy neon glow, blurry glass cards everywhere, and distracting audio visualizers that spike CPU usage. For Z Music, I wrote a strict design specification (`DESIGN.md`) before refining the components: obsidian (`#0c0c0b`) and warm paper (`#fafaf8`) surfaces, 1px hairline borders, a single acid-lime instrumentation accent (`#adfa1d`, paired with `#3f6212` in light mode for WCAG AA contrast), and a single floating glass navigation pill.',
        'Typography carries most of the hierarchy. Display headlines and track names use **TikTok Sans** with tight `-0.04em` display tracking, timestamps and metadata badges use **IBM Plex Mono** with `tabular-nums` so scrubbers never jitter horizontally as seconds tick, and the closing footer lyric quote uses **Reenie Beanie** as a single handwritten signature.',
        'Behind the lyrics stage, `src/components/HeroAtmosphere.tsx` renders four atmospheric scenes using Three.js and custom GLSL fragment shaders: **Aurora**, **Rain**, **Snow**, and **God Rays**. Instead of loading multi-megabyte background videos that compete with audio bandwidth, each scene runs on a lightweight full-screen quad driven by three uniforms: `uTime`, `uPointer`, and `uDark`. Moving your cursor subtly shifts the aurora curtain or volumetric light origin, and switching between dark and light mode smoothly blends the shader palette.',
        'Performance on laptops was a top constraint. The atmosphere canvas listens to `document.visibilitychange` and pauses its `requestAnimationFrame` loop whenever the browser tab moves to the background. That way, you can keep Z Music playing in a background tab while compiling code or attending a call without wasting GPU cycles on unseen frames.',
      ],
      code: {
        filename: 'src/components/HeroAtmosphere.tsx',
        language: 'glsl',
        snippet: `const AURORA_FRAGMENT = \`
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uDark;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    float pointerDist = length(uv - uPointer);
    float hemLift = exp(-pointerDist * 3.5) * 0.14;

    float wave1 = noise(vec2(uv.x * 2.6 + uTime * 0.12, uTime * 0.08));
    float wave2 = noise(vec2(uv.x * 5.2 - uTime * 0.16, uTime * 0.11 + 4.2));
    float curtain = smoothstep(0.18, 0.92, uv.y + (wave1 * 0.22 + wave2 * 0.1) + hemLift);
    float band = exp(-pow((uv.y - (0.64 + wave1 * 0.16 + hemLift * 0.6)) * 3.8, 2.0));
    float band2 = exp(-pow((uv.y - (0.76 + wave2 * 0.12)) * 4.5, 2.0));

    vec3 c1 = mix(vec3(0.24, 0.54, 0.74), vec3(0.09, 0.42, 0.39), uDark);
    vec3 c2 = mix(vec3(0.38, 0.66, 0.54), vec3(0.36, 0.62, 0.24), uDark);
    vec3 c3 = mix(vec3(0.86, 0.68, 0.42), vec3(0.16, 0.28, 0.56), uDark);

    vec3 col = c1 * band * (0.6 + 0.5 * wave1) + c2 * band2 * 0.55 + c3 * band * wave2 * 0.5;
    float alpha = (band * 0.52 + band2 * 0.32) * curtain * (0.45 + 0.55 * uDark);
    alpha *= smoothstep(0.05, 0.45, uv.y);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.65));
  }
\`;`,
      },
      images: [
        {
          src: '/articles/z-music/z-music-webgl-aurora-stage-player-dark.png',
          alt: 'Z Music Stage player displaying the procedural Three.js WebGL Aurora shader background with playback controls, Auto Next button, and weather scene selector',
          caption:
            'Figure 5: The Aurora WebGL shader behind the active Stage player, with real-time scrubber, Auto Next controls, and bottom scene switcher.',
        },
      ],
    },
    {
      heading: 'Authentication, Social Playlists, and Dynamic RBAC with Payload CMS v3',
      paragraphs: [
        'Under the hood, the Payload CMS v3 backend (`cms/src/`) models eight PostgreSQL collections: `Users`, `Roles`, `Modules`, `Playlists`, `Queues`, `Follows`, `Activities`, and `TelemetryEvents`. Every custom client route lives in `cms/src/endpoints/zmusic.ts` under `/api/zmusic/*`, enforcing server-side validation and strict privacy boundaries.',
        'For example, when an unauthenticated visitor opens a public listener profile at `/u/nadia`, the `GET /api/zmusic/users/:username` endpoint strips private fields (`email`, `phone`) and filters out any playlist whose visibility is set to `private`. Attempting to hit `POST /api/zmusic/playlists` or `PUT /api/zmusic/queue` without a valid HTTP-only session cookie returns HTTP `401` immediately. When a signed-in listener publishes a public playlist or adds a track to one, the server writes an immutable event to the `Activities` collection so followers see it on the `/community` feed with one-click playback.',
        'Beyond standard customer accounts, I also built a **Dynamic Role and Custom Module RBAC system** (`cms/src/lib/rbac.ts` and `src/components/AdminRbacView.tsx`). Instead of hardcoding `if (user.role === "admin")` checks across endpoints, roles store a `modulePermissions` array with five granular booleans per module: `canRead`, `canCreate`, `canUpdate`, `canDelete`, and `canManageAll`. Administrators can register new custom modules at runtime (such as a future `live_radio` module), configure permission matrices for custom roles, and assign roles to users while the backend enforces a strict **Sole Super Admin invariant** so the primary owner role can never be hijacked or duplicated.',
      ],
      code: {
        filename: 'cms/src/lib/rbac.ts',
        language: 'typescript',
        snippet: `export type PermissionAction = 'read' | 'create' | 'update' | 'delete' | 'manageAll';

export const SUPER_ADMIN_SLUG = 'super-admin';
export const CUSTOMER_SLUG = 'customer';

export function roleHasPermission(
  role: PopulatedRole | null,
  moduleSlug: string,
  action: PermissionAction
): boolean {
  if (!role) return false;
  if (role.slug === SUPER_ADMIN_SLUG) return true;

  const perms = role.modulePermissions || [];
  const entry = perms.find((p) => p.moduleSlug === moduleSlug);
  if (!entry) return false;

  switch (action) {
    case 'read':
      return Boolean(entry.canRead || entry.canManageAll);
    case 'create':
      return Boolean(entry.canCreate || entry.canManageAll);
    case 'update':
      return Boolean(entry.canUpdate || entry.canManageAll);
    case 'delete':
      return Boolean(entry.canDelete || entry.canManageAll);
    case 'manageAll':
      return Boolean(entry.canManageAll);
    default:
      return false;
  }
}`,
      },
      images: [
        {
          src: '/articles/z-music/z-music-community-listeners-activity-feed.png',
          alt: 'Z Music Community view showing the Listeners and Playlist Activity feed on the left and the searchable Listeners directory with Follow buttons on the right',
          caption:
            'Figure 6: The Community page surfaces public playlist creations and track additions from followed listeners alongside a searchable user directory.',
        },
        {
          src: '/articles/z-music/z-music-user-profile-public-private-playlists.png',
          alt: 'Z Music Profile page displaying listener details, playlist and follower counters, Public playlist badge, and visibility toggle controls',
          caption:
            'Figure 7: User profiles manage public and private playlists backed by Payload CMS v3 and Neon PostgreSQL, hiding private playlists and contact details from external visitors.',
        },
      ],
    },
    {
      heading: 'Real-Time Listening Telemetry and Privacy-Aware Analytics',
      paragraphs: [
        'Running an open-source media app without knowing which discovery routes fail or where playback stalls leaves you guessing in the dark. To observe real usage without slowing down the player, I built a dual telemetry layer spanning `src/lib/analytics.ts`, `cms/src/collections/TelemetryEvents.ts`, and `cms/src/lib/telemetryInsights.ts`.',
        'On the web client, key interactions (track plays, search queries, chart region switches, playlist creations, and playback errors) are dispatched through `navigator.sendBeacon("/api/zmusic/telemetry", blob)` with a non-blocking `fetch` fallback. Using `sendBeacon` ensures analytics payloads never compete with audio streaming or block navigation transitions when a listener closes a tab.',
        'Those first-party events land in the `TelemetryEvents` PostgreSQL collection alongside optional Google Analytics 4 measurement (`VITE_GA4_MEASUREMENT_ID`), letting the admin insights endpoint aggregate real-time listening metrics and surface broken upstream queries directly from the same database that powers the app.',
      ],
    },
    {
      heading: 'What Comes Next: Building the Native Mobile App with React Native and Expo Router',
      paragraphs: [
        'Right now, Z Music is officially available on the **web only**. You can open [z-music-tau.vercel.app](https://z-music-tau.vercel.app) from a mobile browser, and the layout adapts cleanly to small viewports, but browser tabs on iOS and Android still suffer from OS-level background playback throttling and lack proper lockscreen media notifications.',
        'That is why the next major milestone currently in active development inside the `mobile/` directory is the **native Z Music mobile application built with React Native and Expo Router**. Rather than wrapping the website in a generic WebView shell, I am engineering a dedicated native client that shares the exact same Payload CMS v3 API and Neon PostgreSQL user accounts, playlists, and queues.',
        'Inspecting `mobile/package.json` and `mobile/app.json` shows the architecture already taking shape:',
      ],
      bullets: [
        'Core runtime: React Native 0.88.2, React 19.3, Expo SDK 58, and Expo Router with typed file-based routes across `(tabs)/index.tsx`, `(tabs)/search.tsx`, `(tabs)/profile.tsx`, `(auth)/auth.tsx`, and a dedicated full-screen `player.tsx`.',
        'State and motion: Zustand 5 (`usePlayerStore`, `useAuthStore`, `useSettingsStore`) persisted with AsyncStorage, paired with React Native Reanimated 4.7, Gesture Handler, Haptics, and Expo Linear Gradient for native 60fps lyric transitions.',
        'Catalog and audio resolution: Direct integration with `youtubei.js` alongside a dual playback strategy that pairs a custom native Android audio module (`NativeModules.ZMusicAudio`) with an iframe fallback bridge (`YouTubeIframeHost.tsx`).',
        'Background playback and lockscreen controls: Configured Android foreground service permissions (`FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `WAKE_LOCK`, `POST_NOTIFICATIONS`) and iOS `UIBackgroundModes: ["audio"]` so music keeps playing when the screen turns off.',
      ],
      code: {
        filename: 'mobile/src/features/audio/nativeAudioBridge.ts',
        language: 'typescript',
        snippet: `export interface NativeTrackPayload {
  id: string;
  uri: string;
  title: string;
  artist: string;
  album: string;
  artworkUri: string;
  durationSec: number;
}

interface ZMusicAudioNativeInterface {
  loadAndPlay(payload: NativeTrackPayload): Promise<boolean>;
  play(): Promise<void>;
  pause(): Promise<void>;
  seekTo(seconds: number): Promise<void>;
  setRepeatOne(enabled: boolean): Promise<void>;
  stop(): Promise<void>;
  getPosition(): Promise<NativePlaybackState>;
}

const nativeModule = NativeModules.ZMusicAudio as ZMusicAudioNativeInterface | undefined;
export const hasNativeAudio = Platform.OS === 'android' && Boolean(nativeModule);
const emitter = hasNativeAudio ? new NativeEventEmitter(NativeModules.ZMusicAudio) : null;`,
      },
      quote:
        'Shipping web first let me validate the listening room, synced lyrics pipeline, and PostgreSQL social layer before taking on native foreground media services in React Native.',
    },
    {
      heading: 'How to Try, Fork, or Self-Host Z Music',
      paragraphs: [
        'Because Z Music is open source, you have two ways to use it today. If you want to test the listening room right now, launch the live web app at **[z-music-tau.vercel.app](https://z-music-tau.vercel.app)**, press `Cmd+K` (or `Ctrl+K`) to search any artist or song from the YouTube Music catalog, toggle between the four WebGL weather scenes, and create an account if you want synced playlists and community features.',
        'If you prefer to inspect the code, contribute to the upcoming React Native mobile build, or self-host your own private YouTube Music alternative, clone the repository from **[github.com/husnizayyin/z-music](https://github.com/husnizayyin/z-music)**. You only need a PostgreSQL database (Neon free tier works well) configured via `DATABASE_URI` in `cms/.env`. Running three commands boots the entire stack locally: `npm run seed:cms` to seed default modules, roles, and sample accounts; `npm run dev:cms` to start Payload CMS v3 on port `3001`; and `npm run dev` to start the Vite frontend on port `5173`.',
        'As development on the React Native client progresses toward an installable Android APK and iOS TestFlight build, all commits, architecture notes, and mobile audio bridge updates will continue landing publicly in the same repository. If you spot an edge case in synced lyrics parsing, want to add a regional chart market, or want to test the React Native audio bridge on your device, open an issue or pull request on GitHub.',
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

export async function buildZMusicLexicalContent(payload?: Payload) {
  const children: { type: string; version: number; [k: string]: unknown }[] = [];

  for (const sec of ZMUSIC_ARTICLE_SEED.sections) {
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

async function seedZMusicArticle() {
  console.log('Connecting to PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureLocalImageUploaded(
    payload,
    ZMUSIC_ARTICLE_SEED.heroImage.localPath,
    ZMUSIC_ARTICLE_SEED.heroImage.alt,
    ZMUSIC_ARTICLE_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, ZMUSIC_ARTICLE_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        ZMUSIC_ARTICLE_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
      )
    )
  );

  const lexicalContent = await buildZMusicLexicalContent(payload);

  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: ZMUSIC_ARTICLE_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: ZMUSIC_ARTICLE_SEED.slug,
    title: ZMUSIC_ARTICLE_SEED.title,
    subtitle: ZMUSIC_ARTICLE_SEED.subtitle,
    excerpt: ZMUSIC_ARTICLE_SEED.excerpt,
    category: categoryId,
    publishedAt: ZMUSIC_ARTICLE_SEED.publishedAt,
    publishedIso: ZMUSIC_ARTICLE_SEED.publishedIso,
    readTime: ZMUSIC_ARTICLE_SEED.readTime,
    featured: ZMUSIC_ARTICLE_SEED.featured,
    accent: ZMUSIC_ARTICLE_SEED.accent,
    liveUrl: ZMUSIC_ARTICLE_SEED.liveUrl,
    liveDomain: ZMUSIC_ARTICLE_SEED.liveDomain,
    liveCtaLabel: ZMUSIC_ARTICLE_SEED.liveCtaLabel,
    repoName: ZMUSIC_ARTICLE_SEED.repoName,
    repoUrl: ZMUSIC_ARTICLE_SEED.repoUrl,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: ZMUSIC_ARTICLE_SEED.heroImage.localPath,
      alt: ZMUSIC_ARTICLE_SEED.heroImage.alt,
      caption: ZMUSIC_ARTICLE_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: ZMUSIC_ARTICLE_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: ZMUSIC_ARTICLE_SEED.seo.metaTitle,
      description: ZMUSIC_ARTICLE_SEED.seo.metaDescription,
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
      `Updated existing article [${ZMUSIC_ARTICLE_SEED.slug}] (id=${existing.docs[0].id})`
    );
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(
      `Created new article [${ZMUSIC_ARTICLE_SEED.slug}] (id=${created.id})`
    );
  }

  // Also upsert Z Music into the Case Studies collection (order: 0 -> top of Works)
  const galleryUploads = await Promise.all([
    ensureLocalImageUploaded(
      payload,
      '/articles/z-music/z-music-webgl-aurora-stage-player-dark.png',
      'Z Music Stage player with Three.js WebGL Aurora shader background',
      'Aurora WebGL shader behind active Stage player'
    ),
    ensureLocalImageUploaded(
      payload,
      '/articles/z-music/z-music-discover-regional-charts-dark.png',
      'Z Music Discover hub showing regional charts across seven countries',
      'Regional charts across ID, GLB, US, JP, KR, UK, and MY'
    ),
    ensureLocalImageUploaded(
      payload,
      '/articles/z-music/z-music-playlist-queue-drawer-auto-next.png',
      'Z Music slide-over Playlist and Next to Play queue drawer with Auto Next switch',
      'Neon PostgreSQL synced Play Queue and Auto Next toggle'
    ),
    ensureLocalImageUploaded(
      payload,
      '/articles/z-music/z-music-community-listeners-activity-feed.png',
      'Z Music Community activity feed and listeners directory',
      'Community following feed and listeners directory'
    ),
  ]);

  const galleryItems = [
    { media: galleryUploads[0], label: 'WebGL Stage', caption: 'Procedural Three.js Aurora shader & synced lyrics stage' },
    { media: galleryUploads[1], label: 'Discover', caption: 'Regional charts across seven markets' },
    { media: galleryUploads[2], label: 'Queue', caption: 'Synced Play Queue & Playlists drawer with Auto Next' },
    { media: galleryUploads[3], label: 'Community', caption: 'Public playlist activity feed & listeners directory' },
  ].filter((item): item is { media: number; label: string; caption: string } => typeof item.media === 'number');

  const caseStudySlug = 'z-music-open-source-youtube-music-alternative';
  const existingCs = await payload.find({
    collection: 'case-studies',
    where: { slug: { equals: caseStudySlug } },
    limit: 1,
  });

  const caseStudyData = {
    order: 0,
    slug: caseStudySlug,
    indexLabel: '01',
    title: 'Z Music: Open-Source YouTube Music Alternative',
    subtitle: 'Web-only open-source listening room with synced lyrics, Three.js WebGL scenes, and Payload CMS v3 + Neon PostgreSQL. React Native mobile app in development.',
    client: 'Open Source · Web App',
    location: 'Web · Global',
    period: '2026 - Present',
    role: 'Creator & Full-Stack Engineer',
    accent: '#adfa1d',
    productsCount: 2,
    heroMetric: 'Open Source',
    heroMetricLabel: 'Web-only · React Native next',
    summary:
      'An open-source YouTube Music alternative built for the web with synchronized lyrics, custom Three.js WebGL scenes, regional charts across seven markets, and Payload CMS v3 + Neon PostgreSQL accounts. Native React Native mobile app in active development.',
    challenge:
      'Mainstream streaming web apps crowd listening sessions with heavy feeds and cannot be audited or self-hosted, while browser CORS rules block direct YouTube Music catalog queries.',
    architecture: [
      { item: 'Vite 6 + React 19 + TypeScript SPA keeps the audio player and Three.js WebGL canvas mounted across route transitions.' },
      { item: 'Server bridge (server/ytmPlugin.ts and cms/src/lib/ytmCore.ts) proxies YouTube Music WEB_REMIX search, 7-region charts, and LRCLIB synced lyrics.' },
      { item: 'Payload CMS v3 on Next.js 15 App Router + Neon PostgreSQL runs same-origin via Vercel Services rewrites for HTTP-only cookie auth, playlists, queues, and dynamic RBAC.' },
      { item: 'React Native 0.88 + Expo Router mobile app in /mobile with Zustand and a custom Android foreground media audio bridge.' },
    ],
    outcomes: [
      { value: 'Web Live', label: 'z-music-tau.vercel.app' },
      { value: 'Open Source', label: 'github.com/husnizayyin/z-music' },
      { value: 'React Native', label: 'Mobile client in development' },
    ],
    deliverables: [
      {
        name: 'Web Listening Room',
        stack: 'React 19 · Vite · LRCLIB',
        detail: 'Synced lyrics with 0.1s manual timing offset, Cmd+K YouTube Music catalog search, and 7-country charts.',
        url: 'https://z-music-tau.vercel.app',
        linkType: 'web' as const,
      },
      {
        name: 'Three.js WebGL Scenes',
        stack: 'Three.js · GLSL',
        detail: 'Four custom shaders (Aurora, Rain, Snow, God Rays) reacting to pointer movement and pausing when tabs hide.',
      },
      {
        name: 'Payload CMS v3 + Neon',
        stack: 'Next.js 15 · PostgreSQL',
        detail: 'HTTP-only cookie sessions, public/private playlists, synced queues, community feeds, and dynamic RBAC.',
      },
      {
        name: 'React Native Next',
        stack: 'Expo Router · Zustand',
        detail: 'Native Android and iOS app under active development with a foreground media playback audio bridge.',
      },
    ],
    ...(heroMediaId ? { coverImage: heroMediaId } : {}),
    ...(galleryItems.length > 0 ? { gallery: galleryItems } : {}),
    tags: [
      { tag: 'OpenSource' },
      { tag: 'React19' },
      { tag: 'ThreeJS' },
      { tag: 'PayloadCMS' },
    ],
    meta: {
      title: 'Z Music: Open-Source YouTube Music Alternative | Husni Zayyin Ansori',
      description:
        'Open-source YouTube Music alternative for the web built with React 19, Vite, Three.js WebGL shaders, Payload CMS v3, and Neon PostgreSQL, with React Native next.',
      ...(heroMediaId || defaultOgId ? { image: heroMediaId || defaultOgId } : {}),
    },
  };

  if (existingCs.docs[0]) {
    await payload.update({
      collection: 'case-studies',
      id: existingCs.docs[0].id,
      data: caseStudyData,
    });
    console.log(`Updated existing case study [${caseStudySlug}] (id=${existingCs.docs[0].id})`);
  } else {
    const createdCs = await payload.create({
      collection: 'case-studies',
      data: caseStudyData,
    });
    console.log(`Created new case study [${caseStudySlug}] (id=${createdCs.id})`);
  }

  process.exit(0);
}

const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].endsWith('seed-zmusic-article.ts');

if (isDirectRun) {
  seedZMusicArticle().catch((err) => {
    console.error('Failed to seed Z Music article:', err);
    process.exit(1);
  });
}
