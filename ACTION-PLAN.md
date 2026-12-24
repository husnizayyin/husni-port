# SEO Action Plan — https://husnizayn.com

**Target Site:** `https://husnizayn.com`  
**Audit Date:** 2026-12-23  
**Current Overall Score:** **57 / 100** (*Needs Improvement*)  
**Projected Score After Phase 1 & 2:** **78–85 / 100** (*Good – Excellent*)

---

## Phase 1 — Quick Wins (High Impact, Low Effort — Fix Within 1 Week)

### 1. Add Missing HTTP Security Headers & Disable `X-Powered-By`
- **Area:** Technical SEO | **Priority:** High | **Effort:** Low (15 mins)
- **Evidence:** `security_headers.py` scored `45/100` (5 of 6 headers missing; HSTS missing `includeSubDomains`; `x-powered-by: Next.js, Payload` exposed).
- **Action:** In `next.config.ts` / `next.config.mjs`:
  - Set `poweredByHeader: false`.
  - Add `headers()` for `/(.*)` with:
    - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
    - `X-Frame-Options: SAMEORIGIN`
    - `X-Content-Type-Options: nosniff`
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
    - `Content-Security-Policy` (start with `Content-Security-Policy-Report-Only` to verify GTM, Google Fonts, Vercel Analytics, and Payload Admin before enforcing).

### 2. Enable CDN Caching on `/api/media/file/*` Responses
- **Area:** Technical SEO & Performance | **Priority:** High | **Effort:** Low (30 mins)
- **Evidence:** Media requests currently return `cache-control: public, max-age=0, must-revalidate` and `x-vercel-cache: MISS`.
- **Action:**
  - Configure `Cache-Control: public, max-age=31536000, s-maxage=31536000, immutable` (or `public, s-maxage=86400, stale-while-revalidate=604800`) on Payload media static delivery / Cloudflare R2 public URLs.
  - Where possible, serve media directly from a dedicated CDN/R2 custom domain (e.g., `cdn.husnizayn.com`) so static images bypass the serverless `/api/[...slug]` Next.js route entirely and properly support `HEAD` requests.

### 3. Add Explicit `width`/`height` & Convert Heavy Images to WebP/AVIF
- **Area:** Image Optimization & Performance (CLS/LCP) | **Priority:** High | **Effort:** Low–Medium (1–2 hours)
- **Evidence:** `23/24` homepage `<img>` tags lack `width`/`height`; key assets are oversized (`sgat-...png` `775 KB`, `avatar_husni_blink.svg` `733 KB`, `husni-portrait-hd.jpg` `533 KB`, `backdrop-slate.jpg` `492 KB`).
- **Action:**
  - Replace raw `<img>` tags with Next.js `<Image>` (with explicit `width`/`height` or `fill` inside fixed `aspect-ratio` wrappers).
  - Convert `backdrop-slate.jpg`, `husni-portrait-hd.jpg`, and article PNGs to **WebP/AVIF** (target `<100 KB` for thumbnails, `<150 KB` for hero images).
  - Optimize `avatar_husni_blink.svg` (`733 KB`) using SVGO (or export rasterized layers as WebP inside SVG/CSS) to get it under `100 KB`.
  - Add `loading="lazy"` to repeated below-the-fold `backdrop-slate.jpg` instances.

### 4. Stop Preloading `gtm.js` and Decorative `backdrop-slate.jpg`
- **Area:** Performance (LCP / INP) | **Priority:** High | **Effort:** Low (15 mins)
- **Evidence:** `<head>` preloads `gtm.js` and `backdrop-slate.jpg` (`492 KB`), competing with LCP paint and main-thread hydration.
- **Action:**
  - Remove `<link rel="preload">` for `gtm.js` and load Google Tag Manager using Next.js `<Script strategy="afterInteractive" />` (or `"lazyOnload"`).
  - Remove `<link rel="preload">` for `backdrop-slate.jpg` unless it is the actual LCP element (and if it is, compress it to `<80 KB` WebP first).

### 5. Fix `og:image` Dimensions & Add `og:locale`
- **Area:** On-Page / Social SEO | **Priority:** Medium | **Effort:** Low (15 mins)
- **Evidence:** `og:image` is `1983×793` (`2.5:1` ratio); `og:locale` is missing.
- **Action:**
  - Export `og-image.jpg` at `1200×630` (`1.91:1`) so previews do not clip on LinkedIn, X/Twitter, and Slack.
  - Add `locale: 'en_US'` to Next.js `metadata.openGraph`.

---

## Phase 2 — Strategic Improvements (High Impact, Medium Effort — Within 2–4 Weeks)

### 6. Consolidate Tag Taxonomy & Fix Empty Anchor Links
- **Area:** On-Page SEO & Crawl Budget | **Priority:** High | **Effort:** Medium (1–2 hours)
- **Evidence:** `internal_links.py` detected `51` potential orphan/under-linked pages (`≤1` incoming link, mostly `/articles/tag/*` like `neon` + `neon-postgresql`) and `22` links with empty anchor text.
- **Action:**
  - Merge duplicate/near-duplicate tags (e.g., `neon` and `neon-postgresql`) and apply `robots: { index: false, follow: true }` on `/articles/tag/*` pages that have fewer than 3 articles.
  - Audit all icon-only or card wrapper `<a>` tags across the site and ensure every link has visible text or an accessible `aria-label`.
  - Replace generic homepage anchors (`"Give it a try"` ×5, `"View project"` ×2) with descriptive keyword-rich anchors pointing directly to each experiment's specific article or live URL.

### 7. Upgrade `ItemList` (`#case-studies`) JSON-LD Schema
- **Area:** Schema / Structured Data | **Priority:** Medium | **Effort:** Low–Medium (30 mins)
- **Evidence:** All 5 `CreativeWork` entries in `#case-studies` point to `https://husnizayn.com/#work` and 4 have truncated descriptions ending with `…`.
- **Action:**
  - Point each `CreativeWork` item to its dedicated case-study/article URL (e.g., `/articles/z-music-open-source-youtube-music-alternative-web-app`, `/articles/building-cartivern-shopify-pickup-and-local-delivery-app`) or unique section anchor (`#work-z-music`, `#work-sgat`, etc.).
  - Replace truncated `…` strings with clean, complete 1–2 sentence descriptions.

### 8. Improve Homepage Readability & Fix Minor Copy Glitches
- **Area:** Content Quality & UX | **Priority:** Medium | **Effort:** Medium (1 hour)
- **Evidence:** `readability.py` reported `Flesch Reading Ease: 27.1` (`Grade 15.1`, `22.8` words/sentence); hero H3 has missing whitespace around spans (`"I’mHusni Zayyin Ansori, aSoftware Engineercrafting..."`); GitHub card has typo `"Music streeaming"`.
- **Action:**
  - Trim homepage project summaries to crisp 12–18 word sentences highlighting *problem → architecture → measurable outcome*.
  - Add explicit spaces around inline `<span>` tags in the bio `<h3>`.
  - Fix `"streeaming"` → `"streaming"` in the `husnizayyin/z-music` GitHub repository description.

---

## Phase 3 — Maintenance & Verification (Low Urgency / Backlog)

### 9. Explicitly Manage Remaining AI Crawlers in `robots.txt`
- **Area:** AI Search Readiness (GEO) | **Priority:** Low | **Effort:** Low (10 mins)
- **Evidence:** 7 secondary AI bots (`ChatGPT-User`, `Applebot-Extended`, `Bytespider`, `CCBot`, `anthropic-ai`, `FacebookBot`, `Amazonbot`) currently inherit `*`.
- **Action:** Add explicit rules in `robots.ts` / `robots.txt` for `ChatGPT-User`, `Applebot-Extended`, and `anthropic-ai` (allowing public content while keeping `/admin` and `/api` disallowed), and decide whether to disallow training-only scrapers (`Bytespider`, `CCBot`).

### 10. Measure Live Core Web Vitals (LCP, INP, CLS)
- **Area:** Performance Verification | **Priority:** Medium | **Effort:** Low (10 mins)
- **Evidence:** Google PageSpeed Insights API returned HTTP `429` during this audit.
- **Action:** Run Lighthouse Mobile & Desktop after deploying Phase 1 fixes (or re-run `pagespeed.py` with `PAGESPEED_API_KEY`) and verify targets: **LCP ≤ 2.5s**, **INP ≤ 200ms**, **CLS ≤ 0.1**.
