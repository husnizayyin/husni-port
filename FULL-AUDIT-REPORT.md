# Full SEO Audit Report — https://husnizayn.com

**Audit Date:** 2026-12-23  
**Scope:** `full-site` (Homepage deep dive + crawl of 11 internal pages / 107 discovered internal URLs + `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, security headers, redirect chains, social meta, schema, and media delivery headers)  
**Business Type Detected:** Personal Portfolio / Senior Software Engineering Consultancy & Technical Blog (`Next.js` + `Payload CMS v3` on `Vercel`)  
**Methodology:** LLM-first SEO analysis backed by deterministic scripts from the `seo` skill, scored per `llm-audit-rubric.md`.

---

## A) Audit Summary

- **Overall SEO Health Score:** **57 / 100** (*Needs Improvement* — **Score Confidence: Medium**, as live Google PageSpeed Insights / CrUX CWV data was rate-limited by HTTP 429)
- **Site Foundation:** Strong core crawlability (`HTTP 200`, `112ms` TTFB, clean `308`/`301` HTTPS/apex redirects, valid `robots.txt` & `sitemap.xml`), excellent AI search readiness (`llms.txt` 100/100 + `llms-full.txt`), and rich `@graph` JSON-LD entity modeling.
- **Primary Bottlenecks:** Missing HTTP security headers (`45/100`), uncached Payload media delivery (`max-age=0`, `x-vercel-cache: MISS`), oversized legacy image formats without `width`/`height` attributes (23/24 images), and 51 under-linked tag/orphan pages with 22 empty-anchor links.

### Category Score Breakdown (Weighted)

| Category | Weight | Score | Confidence | Key Driver |
| :--- | :---: | :---: | :---: | :--- |
| Technical SEO | 25% | **61 / 100** | Confirmed | Clean HTTPS/canonical/sitemap (+); penalized by 5 missing security headers & uncached media API (−) |
| Content Quality (E-E-A-T) | 20% | **62 / 100** | Confirmed | Strong E-E-A-T & 2,064 words (+); penalized by very dense readability (Flesch 27.1) (−) |
| On-Page SEO | 15% | **53 / 100** | Confirmed | Ideal title/meta/H1/OG (+); penalized by 51 under-linked tag pages, 22 empty anchors, generic CTAs (−) |
| Schema / Structured Data | 15% | **62 / 100** | Confirmed | Rich `@graph` entity linking (+); penalized by duplicate `#work` URLs & truncated descriptions in `ItemList` (−) |
| Performance (CWV) | 10% | **40 / 100** | **Low** | Fast TTFB & font preloads (+); penalized by heavy preloaded assets (`733 KB` SVG, `492 KB` JPG), GTM preload, uncached media, missing live CWV (−) |
| Image Optimization | 10% | **40 / 100** | Confirmed | Good alt text & lazy loading (+); penalized by 23/24 images missing `width`/`height` & oversized PNG/JPG/SVG (−) |
| AI Search Readiness (GEO) | 5% | **75 / 100** | Confirmed | `llms.txt` (100/100) + `llms-full.txt` + major AI crawlers managed (+); 7 secondary AI bots unmanaged (−) |
| **Overall Weighted Score** | **100%** | **57 / 100** | **Medium** | **Needs Improvement** (fixing headers, media caching, and image optimization will quickly raise score to 75–85+) |

### Top 3 Issues
1. **Uncached Media Endpoint & Oversized Unsized Images (Performance / Images):** `/api/media/file/*` responds with `cache-control: public, max-age=0, must-revalidate` (`x-vercel-cache: MISS`), serves uncompressed PNG/JPGs up to `775 KB`, and `23/24` homepage `<img>` tags lack `width`/`height` attributes (CLS risk).
2. **Missing Security Headers (Technical SEO):** `5/6` essential HTTP security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) are missing (`Security Score: 45/100`), HSTS lacks `includeSubDomains`, and `x-powered-by: Next.js, Payload` is exposed.
3. **Internal Linking & Tag Page Dilution (On-Page SEO):** `51` potential orphan/under-linked pages (`≤1` incoming link, predominantly `/articles/tag/*`), `22` links with empty anchor text, and repetitive `"Give it a try"` CTAs pointing generically to `/articles`.

### Top 3 Opportunities (Quick Wins)
1. **Add Security Headers & Cache Headers in `next.config`:** Adding standard security headers and immutable/long-lived `Cache-Control` headers for `/api/media/file/*` immediately boosts Technical SEO and repeat-visit performance.
2. **Convert Heavy Assets to WebP/AVIF & Add Explicit Image Dimensions:** Compressing `avatar_husni_blink.svg` (`733 KB`), `backdrop-slate.jpg` (`492 KB`), `husni-portrait-hd.jpg` (`533 KB`), and `sgat-...png` (`775 KB`) plus adding `width`/`height` (or `next/image`) eliminates CLS risk and cuts homepage transfer weight by >1.5 MB.
3. **Fix Schema `ItemList` URLs, `og:image` Ratio, & Tag Indexing:** Point `ItemList` case studies to dedicated case-study/article URLs with full descriptions, resize `og:image` to `1200×630` (`1.91:1`), and `noindex` thin 1-article `/articles/tag/*` pages to consolidate crawl budget.

---

## B) Findings Table

| Area | Severity | Confidence | Finding | Evidence | Fix |
| :--- | :---: | :---: | :--- | :--- | :--- |
| Technical SEO | ⚠️ Warning | Confirmed | 5 of 6 HTTP security headers are missing and HSTS lacks `includeSubDomains` | `security_headers.py`: Score `45/100`; only `Strict-Transport-Security: max-age=63072000` present. Missing `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. | Add security headers in `next.config.*` `headers()` (or Vercel headers) and append `; includeSubDomains; preload` to HSTS. |
| Technical SEO | ⚠️ Warning | Confirmed | Payload media endpoint disables CDN caching and returns JSON on `HEAD` requests | `curl` on `/api/media/file/og-image.jpg?prefix=media`: `cache-control: public, max-age=0, must-revalidate`, `x-vercel-cache: MISS`, `x-powered-by: Next.js, Payload`; `HEAD` returns `content-type: application/json`. | Set `Cache-Control: public, max-age=31536000, immutable` (or `s-maxage=86400, stale-while-revalidate=604800`) on media responses, disable `poweredByHeader: false` in `next.config`, and serve media via CDN/R2 public URL or `next/image`. |
| Technical SEO | ✅ Pass | Confirmed | HTTPS, canonical, redirects, `robots.txt`, and `sitemap.xml` are properly configured | `http://` → `308` HTTPS; `www.` → `301` apex; `https://husnizayn.com` returns `200` in `112ms`; `canonical: https://husnizayn.com`; `robots.txt` & `sitemap.xml` valid (HTTP 200). | Maintain current configuration. |
| Image Optimization | ⚠️ Warning | Confirmed | 23 of 24 homepage `<img>` tags lack `width` and `height` attributes | `parse_html.py`: only `avatar_husni_blink.svg` has `width="340" height="340"`; all other 23 `<img>` elements have `width: null, height: null, is_responsive_fill: false`. | Use `next/image` with explicit `width`/`height` or `fill` inside an `aspect-ratio` container to prevent CLS. |
| Image Optimization | ⚠️ Warning | Confirmed | Oversized unoptimized assets (PNG/JPG/SVG) inflate page weight | `curl`: `sgat-...-hero-desktop.png` (`774.8 KB`), `avatar_husni_blink.svg` (`733.3 KB`), `husni-portrait-hd.jpg` (`533.3 KB`), `backdrop-slate.jpg` (`492.0 KB`), `z-music-...png` (`226.1 KB`). | Convert PNG/JPG assets to WebP/AVIF (target `<100–150 KB` each), minify/optimize `avatar_husni_blink.svg` via SVGO or rasterize/simplify embedded paths, and lazy-load repeated `backdrop-slate.jpg`. |
| Performance (CWV) | ⚠️ Warning | Confirmed | Heavy assets and GTM script are preloaded in `<head>`, competing with LCP | `parse_html.py` `resource_hints.preload`: preloads `avatar_husni_blink.svg` (`733 KB`), `backdrop-slate.jpg` (`492 KB`), and `gtm.js`. | Remove `<link rel="preload">` for `gtm.js` (load with `next/script strategy="afterInteractive"` or `"lazyOnload"`) and avoid preloading a `492 KB` decorative backdrop. |
| Performance (CWV) | ℹ️ Info | Hypothesis | Live Core Web Vitals (LCP, INP, CLS) could not be measured via PSI API | `pagespeed.py`: `Error: Rate limited by Google API (429)`. | Run Lighthouse locally (`npx lighthouse https://husnizayn.com --preset=perf`) or rerun `pagespeed.py` with a `PAGESPEED_API_KEY`. |
| On-Page SEO | ⚠️ Warning | Confirmed | 51 potential orphan/under-linked pages and 22 links with empty anchor text | `internal_links.py` (11 pages crawled, 107 unique URLs): `51` URLs have `≤1` incoming link (mostly `/articles/tag/*`); `22` links have empty anchor text. | Add `noindex, follow` to tag archive pages with fewer than 2–3 articles (or consolidate redundant tags like `neon` vs `neon-postgresql`), and add descriptive `aria-label` or visible text to all icon/card links. |
| On-Page SEO | ⚠️ Warning | Confirmed | Generic and misrouted CTA anchor text on homepage | `parse_html.py`: `"Give it a try"` appears 5× (2 internal links point to `/articles` instead of specific experiment/article URLs); `"View project"` appears 2×. | Replace generic anchors with descriptive text (e.g., `"Explore ArtCraft engine"`, `"Read Payload CMS scalability guide"`) and point experiment CTAs to their exact article/demo URLs. |
| On-Page SEO | ⚠️ Warning | Confirmed | `og:image` has non-standard `2.5:1` aspect ratio and `og:locale` is missing | `social_meta.py` (`92/100`) & `parse_html.py`: `og:image` is `1983×793` (recommended `1200×630`, `1.91:1`); `og:locale` missing. | Regenerate `og-image.jpg` at `1200×630` and add `<meta property="og:locale" content="en_US" />`. |
| Schema / Structured Data | ⚠️ Warning | Confirmed | `ItemList` (`#case-studies`) repeats `#work` URL for all 5 items with truncated descriptions | `parse_html.py` JSON-LD: all 5 `CreativeWork` items share `"url": "https://husnizayn.com/#work"` and 4 descriptions end with `…`. | Link each `CreativeWork` item to its dedicated case-study/article URL (or unique fragment) and provide complete, non-truncated sentences. |
| Schema / Structured Data | ℹ️ Info | Confirmed | `validate_schema.py` flagged `Missing @type` on `@graph` blocks (script false positive) | Both JSON-LD blocks use valid top-level `{"@context": "https://schema.org", "@graph": [...]}` with typed nodes inside. | No fix needed for `@graph` syntax; optionally add `SearchAction` to `WebSite` if site search exists. |
| Content Quality | ⚠️ Warning | Confirmed | Homepage copy readability is very dense (`Flesch: 27.1`, Grade `15.1`) | `readability.py`: `1,183` body words, avg sentence `22.8` words, `20.8%` complex words (`3+` syllables). | Shorten homepage intro and project summaries to 12–18 words per sentence so engineering managers and recruiters can scan value propositions quickly. |
| Content Quality | ℹ️ Info | Confirmed | Minor spacing artifact in hero H3 and typo in GitHub card text | `parse_html.py`: H3 reads `"I’mHusni Zayyin Ansori, aSoftware Engineercrafting..."` and Z Music repo text reads `"Music streeaming"`. | Add spaces around inline highlighted `<span>` elements in the H3 and fix `"streeaming"` → `"streaming"` in the GitHub repo description. |
| AI Search Readiness (GEO) | ✅ Pass | Confirmed | `llms.txt` (`100/100`) and `llms-full.txt` are live and well-structured | `llms_txt_checker.py`: HTTP `200`, 3 sections, 28 links, `100/100` score; `llms-full.txt` found. | Keep `llms.txt` synced when publishing new flagship articles. |
| AI Search Readiness (GEO) | ⚠️ Warning | Confirmed | 7 secondary AI crawlers are not explicitly declared in `robots.txt` | `robots_checker.py`: `ChatGPT-User`, `Applebot-Extended`, `Bytespider`, `CCBot`, `anthropic-ai`, `FacebookBot`, `Amazonbot` inherit `*`. | Explicitly declare allow/disallow policies for `ChatGPT-User`, `Applebot-Extended`, and `anthropic-ai` (and optionally block scraping-only bots like `Bytespider`/`CCBot` if desired). |
| Technical SEO / Links | ℹ️ Info | Confirmed | External LinkedIn link returned HTTP `999` during automated crawl | `broken_links.py`: `25/26` healthy; `[999] https://www.linkedin.com/in/husnizayn/`. | No action required — HTTP `999` is LinkedIn's standard anti-bot response; manually verified URL format is valid. |

---

## C) Category-by-Category Chain-of-Thought Evaluation

### 1. Technical SEO (Weight: 25%) — Score: **61 / 100**
- **Positive Signals (5):**
  1. Clean HTTPS with `308` HTTP→HTTPS and `301` `www`→apex redirects (`112ms` final response, 0 hops).
  2. Valid `robots.txt` (HTTP 200) referencing `https://husnizayn.com/sitemap.xml` and managing 5 major AI crawlers.
  3. Valid XML `sitemap.xml` with ISO `lastmod` timestamps plus an HTML `/sitemap` page.
  4. Proper self-referencing `<link rel="canonical" href="https://husnizayn.com">`, `meta robots: index, follow`, `lang="en"`, `charset="utf-8"`, and mobile viewport.
  5. Zero broken internal links (`25/26` healthy; LinkedIn `999` is bot protection).
- **Deficit Signals (2):**
  1. Missing 5 of 6 security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`; score `45/100`) and HSTS lacks `includeSubDomains`.
  2. `/api/media/file/*` serves `cache-control: public, max-age=0, must-revalidate` (`x-vercel-cache: MISS`), exposes `x-powered-by: Next.js, Payload`, and returns `application/json` on `HEAD`.
- **Calculation:** Base `5 / (5 + 2) × 100 = 71` − 2 Warnings (`−10`) = **61 / 100**.
- **Justification:** Score of 61 reflects solid crawlability, canonicals, and redirect hygiene (+), penalized by missing HTTP security headers (Warning, −5) and uncached Payload media responses (Warning, −5).

### 2. Content Quality & E-E-A-T (Weight: 20%) — Score: **62 / 100**
- **Positive Signals (4):**
  1. Strong content depth (`2,064` total words / `1,183` body words on homepage), far exceeding thin-content thresholds.
  2. High E-E-A-T authority: named author, Singapore/Indonesia career track, employer (`Archangel Digital Studios`), university (`UNTAG Surabaya`), CV PDF, and social profiles.
  3. First-hand production engineering proof across 23 technical articles and open-source repositories.
  4. Clear topical focus around Next.js, Payload CMS v3, PostgreSQL, Flutter, and custom Shopify apps.
- **Deficit Signals (2):**
  1. Dense readability (`Flesch Reading Ease: 27.1`, `Flesch-Kincaid Grade: 15.1`, `20.8%` complex words, `22.8` words/sentence).
  2. Minor text glitches: concatenated H3 spans (`"I’mHusni Zayyin Ansori, aSoftware Engineercrafting..."`) and `"Music streeaming"` typo.
- **Calculation:** Base `4 / (4 + 2) × 100 = 67` − 1 Warning (`−5`) = **62 / 100**.
- **Justification:** Score of 62 reflects strong E-E-A-T signals and substantive technical content (+), penalized by difficult readability on the homepage (Warning, −5).

### 3. On-Page SEO (Weight: 15%) — Score: **53 / 100**
- **Positive Signals (5):**
  1. Title tag (`59` chars) is within optimal `50–60` char range and targets primary role + brand.
  2. Meta description (`155` chars) is within optimal `150–160` char range with clear value proposition.
  3. Single `<h1>` with semantic `h1 → h2 → h3 → h4` structure.
  4. Strong Open Graph (`6/7`) and complete Twitter Card (`6/6`) tags (`92/100`).
  5. Clear internal links to `/articles`, `/services/shopify-nextjs-developer`, `/sitemap`, and CV.
- **Deficit Signals (3):**
  1. `51` potential orphan/under-linked pages (`≤1` incoming link, mostly `/articles/tag/*`) and `22` links with empty anchor text.
  2. Repetitive/generic anchors (`"Give it a try"` ×5, `"View project"` ×2) with 2 experiment links pointing generically to `/articles`.
  3. Non-standard `og:image` ratio (`1983×793` = `2.5:1`) and missing `og:locale`.
- **Calculation:** Base `5 / (5 + 3) × 100 = 63` − 2 Warnings (`−10`) = **53 / 100**.
- **Justification:** Score of 53 reflects strong title, meta description, and heading structure (+), penalized by tag-page internal linking dilution and empty anchors (Warning, −5) plus generic/misrouted CTA anchors (Warning, −5).

### 4. Schema / Structured Data (Weight: 15%) — Score: **62 / 100**
- **Positive Signals (4):**
  1. Valid JSON-LD `@graph` connecting `WebSite`, `Person`, `ProfessionalService`, `ProfilePage`, `ItemList`, and `TechArticle`/`BlogPosting` via `@id`.
  2. Zero deprecated/restricted types (no `FAQPage` or `HowTo`).
  3. Detailed `Person` schema with 40 `knowsAbout` topics, `sameAs`, `worksFor`, `alumniOf`, and `hasOccupation`.
  4. `ProfilePage` `hasPart` properly structures 6 recent articles with `datePublished`, `image`, and `author`.
- **Deficit Signals (2):**
  1. `ItemList` (`#case-studies`) uses identical URL `https://husnizayn.com/#work` for all 5 items and truncated descriptions ending with `…`.
  2. `WebSite` lacks `SearchAction`, and `ProfilePage` name/description slightly differs from HTML metadata.
- **Calculation:** Base `4 / (4 + 2) × 100 = 67` − 1 Warning (`−5`) = **62 / 100**.
- **Justification:** Score of 62 reflects comprehensive, well-linked JSON-LD entity graphs (+), penalized by duplicate `#work` URLs and truncated descriptions in `ItemList` (Warning, −5).

### 5. Performance / Core Web Vitals (Weight: 10%) — Score: **40 / 100** *(Confidence: Low)*
- **Positive Signals (3):**
  1. Fast initial HTML TTFB (`112ms`).
  2. Font preloading (3 WOFF2 files) and Google Fonts `preconnect`.
  3. `loading="lazy"` on 17 below-the-fold images.
- **Deficit Signals (3):**
  1. Heavy preloaded resources (`733 KB` SVG avatar, `492 KB` backdrop JPG, and `gtm.js`) compete with critical rendering.
  2. Uncached media API (`max-age=0`, `x-vercel-cache: MISS`).
  3. Live LCP, INP, and CLS metrics unverified due to PageSpeed Insights API `429` rate limit.
- **Calculation:** Base `3 / (3 + 3) × 100 = 50` − 2 Warnings (`−10`) = **40 / 100**.
- **Justification:** Score of 40 reflects fast TTFB and font preloads (+), penalized by heavy preloaded assets/GTM (Warning, −5) and uncached media responses (Warning, −5), with Low confidence until live CWV (LCP, INP, CLS) are measured.

### 6. Image Optimization (Weight: 10%) — Score: **40 / 100**
- **Positive Signals (3):**
  1. Descriptive `alt` attributes on all editorial and project images.
  2. Proper empty `alt=""` on decorative backdrop images.
  3. `loading="lazy"` applied to 17 of 24 images.
- **Deficit Signals (3):**
  1. `23/24` homepage `<img>` tags lack explicit `width` and `height` attributes.
  2. Large legacy formats (`775 KB` PNG, `733 KB` SVG, `533 KB` JPG, `492 KB` JPG, `226 KB` PNG) instead of WebP/AVIF.
  3. `backdrop-slate.jpg` (`492 KB`) rendered 6× without `loading="lazy"`.
- **Calculation:** Base `3 / (3 + 3) × 100 = 50` − 2 Warnings (`−10`) = **40 / 100**.
- **Justification:** Score of 40 reflects strong alt-text hygiene (+), penalized by missing `width`/`height` dimensions on 23/24 images (Warning, −5) and oversized non-next-gen image formats (Warning, −5).

### 7. AI Search Readiness / GEO (Weight: 5%) — Score: **75 / 100**
- **Positive Signals (4):**
  1. `llms.txt` live (HTTP 200) with `100/100` quality score (3 sections, 28 links).
  2. `llms-full.txt` live (HTTP 200).
  3. 5 major AI search/LLM crawlers explicitly managed in `robots.txt`.
  4. Rich entity graph (`Person`, `ProfessionalService`, `TechArticle`) enables accurate AI citations.
- **Deficit Signals (1):**
  1. 7 secondary AI crawlers (`ChatGPT-User`, `Applebot-Extended`, `Bytespider`, `CCBot`, `anthropic-ai`, `FacebookBot`, `Amazonbot`) not explicitly declared in `robots.txt`.
- **Calculation:** Base `4 / (4 + 1) × 100 = 80` − 1 Warning (`−5`) = **75 / 100**.
- **Justification:** Score of 75 reflects best-in-class `llms.txt`/`llms-full.txt` and entity markup (+), lightly penalized by unmanaged secondary AI crawlers (Warning, −5).

---

## D) Unknowns, Follow-ups & Environment Limitations

### Environment Limitations
- **Google PageSpeed Insights API (`429 Rate Limited`):** `pagespeed.py --strategy mobile` hit the unauthenticated Google PSI quota limit. Live Lab/CrUX values for **LCP**, **INP**, and **CLS** were not collected.

### Open Follow-ups (to move `Hypothesis` → `Confirmed`)
1. Run Lighthouse Mobile/Desktop locally (`npx lighthouse https://husnizayn.com --output=json`) or set `PAGESPEED_API_KEY` and re-run `pagespeed.py` to confirm actual **LCP** (`≤2.5s`), **INP** (`≤200ms`), and **CLS** (`≤0.1`).
2. Inspect Google Search Console (GSC) Coverage/Indexing report to confirm whether the 51 `/articles/tag/*` pages are causing "Crawled - currently not indexed" bloat.
3. Audit individual article pages (`/articles/*`) and `/services/shopify-nextjs-developer` for per-page `BreadcrumbList` and `TechArticle` schema completeness.
