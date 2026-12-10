---
description: Technical SEO and GEO (Generative Engine Optimization) standards for husnizayn.com
---

# Technical SEO & GEO Rules for `husnizayn.com`

Apply these standards automatically whenever creating or editing pages, articles, case studies, or metadata on `husnizayn.com`:

## 1. Canonical Host & URL Hygiene
- Canonical origin is strictly `https://husnizayn.com` (non-`www`, no trailing slash).
- Root layout must keep `metadataBase: new URL('https://husnizayn.com')`.
- Every public route must define explicit `alternates.canonical` in `metadata` or `generateMetadata`.
- Keep `301` redirect from `www.husnizayn.com` to `https://husnizayn.com/:path*` in `next.config.mjs`.
- Keep `X-Robots-Tag: noindex, nofollow` headers on `/:path*.pdf` and `/cv/:path*` in `next.config.mjs`.

## 2. Sitemap, Tag Archives & Crawlers
- Never include `/articles/tag/*` URLs in `src/app/sitemap.ts`.
- All `/articles/tag/[slug]` routes must keep `robots: { index: false, follow: true }`.
- Keep `/services/shopify-nextjs-developer` in `src/app/sitemap.ts` at priority `0.95`.
- Keep `src/app/robots.ts` explicitly allowing `OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, and `Google-Extended`, disallowing `/articles/tag/` and `/api/`, and referencing `https://husnizayn.com/sitemap.xml`.
- Whenever a new flagship case study or service page is published, update `public/llms.txt`.

## 3. Language & `hreflang` Differentiation
- English engineering case studies use `lang="en"`, `openGraph.locale = "en_US"`, and `inLanguage: "en"`.
- Indonesian articles (e.g., career or remote-work essays in Bahasa Indonesia) must be registered in `INDONESIAN_ARTICLE_SLUGS` (or matching slug prefixes in `getArticleLanguage()` inside `src/lib/seo.ts`) so they emit `lang="id"`, `hreflang="id"`, `openGraph.locale = "id_ID"`, and `inLanguage: "id"`.

## 4. GEO (Generative Engine Optimization) Content & Structure
- Every commercial landing page and flagship article must have **strictly one `<h1>`** and an **Answer-First intro paragraph** stating concrete entities, tech stack, and measurable outcomes in the first 2–3 sentences.
- Every technical article must include a **40–60 word direct summary block under question-style `H2` headings** with concrete production metrics (latency, throughput, efficiency gains, or delivery timelines).
- Maintain consistent **Scenario B (Full-Time Remote Product & SaaS Engineering)** entity facts across copy, JSON-LD (`src/lib/seo.ts` + `src/components/seo/JsonLd.tsx`), and off-page profiles:
  - Name: `Husni Zayyin Ansori` (`alternateName: ["Husni", "Husnizayn"]`)
  - Role (`Person.jobTitle`): `Senior Full-Stack Software Engineer`
  - Off-Page Headline: `Senior Full-Stack Software Engineer | Next.js, TypeScript, Payload CMS, Flutter & Custom Shopify Apps`
  - Off-Page Bio: `Senior Full-Stack Software Engineer (5+ yrs) architecting scalable Next.js platforms, Payload CMS v3 backends, Flutter mobile apps, and custom Shopify apps (Cartivern) across Singapore & global remote teams.`
  - Works For: `Archangel Digital Studios` (`SG`)
  - Alumni Of: `Universitas 17 Agustus 1945 Surabaya`
  - Core `knowsAbout` order: `Next.js`, `TypeScript`, `React`, `Payload CMS`, `PostgreSQL`, `Flutter`, `System Architecture`, `Shopify App Development`, `Shopify Checkout UI Extensions`, `Enterprise ERP & HRIS Systems`
  - Proof Points: `5+ years`, `15+ production platforms`, `2x faster time-to-market`, `30% HRIS efficiency gain`, `3–6 weeks` custom Shopify app timeline.
- Every new article must link contextually to `/` and `/services/shopify-nextjs-developer`, use explicit `alternates.canonical` tags, and keep `/articles/tag/*` excluded from `sitemap.xml` with `noindex, follow`.
- Keep FAQ answers in `SITE_FAQS` (`src/lib/seo.ts`) synchronized with both visible FAQ blocks and the root `FAQPage` JSON-LD `@graph`.
