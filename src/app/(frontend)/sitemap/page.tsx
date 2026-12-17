import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SectionDividerTicks } from '@/components/shell/SiteShell';
import { getAllCategories, getPublishedArticles, getSiteProfile } from '@/lib/cms';
import { SITE_URL, buildOgImageFromCms, serializeJsonLd } from '@/lib/seo';
import { slugify } from '@/lib/slugify';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [profile, articles] = await Promise.all([
    getSiteProfile(),
    getPublishedArticles(),
  ]);

  const title = 'HTML Sitemap & Content Directory';
  const description = `Complete directory of pages, services, categories, and ${articles.length} technical engineering articles on husnizayn.com.`;
  const ogImage = buildOgImageFromCms(
    profile.meta?.image,
    '/og-image.jpg',
    `${title} | ${profile.name}`
  );

  return {
    title,
    description,
    alternates: {
      canonical: '/sitemap',
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/sitemap`,
      siteName: profile.name,
      title: `${title} | ${profile.name}`,
      description,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      site: profile.handle,
      creator: profile.handle,
      title: `${title} | ${profile.name}`,
      description,
      images: [ogImage.url],
    },
  };
}

export default async function HtmlSitemapPage() {
  const [profile, articles, categories] = await Promise.all([
    getSiteProfile(),
    getPublishedArticles(),
    getAllCategories(),
  ]);

  const articlesByCategory = new Map<string, { name: string; slug: string | null; items: typeof articles }>();
  const categoryNameBySlug = new Map(categories.map((c) => [c.slug, c.name]));

  for (const article of articles) {
    const slug = article.categoryObj?.slug || slugify(article.category || 'general');
    const name = article.categoryObj?.name || categoryNameBySlug.get(slug) || article.category || 'Engineering';
    const existing = articlesByCategory.get(slug);
    if (existing) {
      existing.items.push(article);
    } else {
      articlesByCategory.set(slug, {
        name,
        slug: categoryNameBySlug.has(slug) ? slug : null,
        items: [article],
      });
    }
  }

  const activeCategories = categories.filter(
    (cat) => (articlesByCategory.get(cat.slug)?.items.length ?? 0) > 0
  );
  const groupedSections = Array.from(articlesByCategory.values());

  const primaryPages = [
    {
      title: 'Home: Portfolio & Engineering Overview',
      href: '/',
      description:
        'Overview of 15+ production systems shipped across Next.js, Payload CMS v3, Flutter, and custom Shopify apps.',
    },
    {
      title: 'Custom Shopify App & Next.js Development Services',
      href: '/services/shopify-nextjs-developer',
      description:
        'Commercial engineering capabilities, 3 to 6 week Shopify app delivery timelines, Next.js + Payload CMS v3 architecture, and remote availability FAQ.',
    },
    {
      title: 'Engineering Articles & Architecture Case Notes',
      href: '/articles',
      description: `Complete index of ${articles.length} production breakdowns, technical deep dives, and architecture notes.`,
    },
    {
      title: 'Machine-Readable Site Summary (llms.txt)',
      href: '/llms.txt',
      description:
        'Structured plain-text index of primary pages and published engineering articles for AI coding agents and crawlers.',
    },
  ];

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/sitemap#webpage`,
        url: `${SITE_URL}/sitemap`,
        name: `HTML Sitemap & Content Directory | ${profile.name}`,
        description: `Categorized HTML sitemap of all primary pages and ${articles.length} engineering articles on husnizayn.com.`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Sitemap', item: `${SITE_URL}/sitemap` },
        ],
      },
    ],
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--p-bg)] text-[var(--p-fg)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <Navbar />

      <main id="main-content" className="pt-28 pb-16 sm:pt-32 sm:pb-24">
        <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
          <div className="px-6 pb-12 sm:px-10">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[12px] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>

            <div className="mt-4 max-w-3xl">
              <p className="font-mono text-[11.5px] uppercase tracking-normal text-[var(--brand-text)]">
                HTML Sitemap · {articles.length + primaryPages.length} Indexed Destinations
              </p>
              <h1 className="mt-3 text-[clamp(32px,4.2vw,48px)] font-semibold leading-[1.06] tracking-[-0.04em] text-[var(--p-fg)]">
                Complete Site Directory
              </h1>
              <p className="mt-4 text-[15.5px] leading-[1.68] text-[var(--p-muted)]">
                Every primary page, topic archive, and production engineering article published on husnizayn.com, organized by category for readers and search crawlers.
              </p>
            </div>
          </div>

          <SectionDividerTicks />

          {/* Primary Pages */}
          <section aria-label="Primary Pages" className="px-6 py-12 sm:px-10">
            <h2 className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
              Primary Pages
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {primaryPages.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5 transition-colors hover:border-[var(--p-fg)]/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-[16px] font-semibold leading-snug text-[var(--p-fg)]">
                          {item.title}
                        </h3>
                        <ArrowUpRight
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--p-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--p-fg)]"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-2 text-[13.5px] leading-[1.6] text-[var(--p-muted)]">
                        {item.description}
                      </p>
                    </div>
                    <span className="mt-3 font-mono text-[11px] text-[var(--p-muted)]">
                      {item.href}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <SectionDividerTicks />

          {/* Topic Categories */}
          {activeCategories.length > 0 && (
            <>
              <section aria-label="Article Categories" className="px-6 py-12 sm:px-10">
                <h2 className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
                  Topic Categories ({activeCategories.length})
                </h2>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {activeCategories.map((cat) => {
                    const count = articlesByCategory.get(cat.slug)?.items.length ?? 0;
                    return (
                      <Link
                        key={cat.slug}
                        href={`/articles/category/${cat.slug}`}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2 text-[13.5px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40"
                      >
                        <span>{cat.name}</span>
                        <span className="font-mono text-[11.5px] text-[var(--p-muted)]">
                          ({count})
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
              <SectionDividerTicks />
            </>
          )}

          {/* Articles Grouped by Category */}
          <section aria-label="Published Articles" className="px-6 py-12 sm:px-10">
            <h2 className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
              Engineering Articles &amp; Case Studies ({articles.length})
            </h2>

            <div className="mt-8 space-y-10">
              {groupedSections.map((group) => {
                const list = group.items;
                return (
                  <div key={group.name}>
                    <div className="flex items-baseline justify-between gap-4 border-b border-[var(--p-border)] pb-3">
                      <h3 className="text-[20px] font-semibold tracking-[-0.03em] text-[var(--p-fg)]">
                        {group.name}
                      </h3>
                      {group.slug ? (
                        <Link
                          href={`/articles/category/${group.slug}`}
                          className="font-mono text-[12px] text-[var(--p-muted)] hover:text-[var(--p-fg)]"
                        >
                          Archive ({list.length})
                        </Link>
                      ) : (
                        <span className="font-mono text-[12px] text-[var(--p-muted)]">
                          {list.length} {list.length === 1 ? 'article' : 'articles'}
                        </span>
                      )}
                    </div>
                    <ul className="mt-4 divide-y divide-[var(--p-border)]">
                      {list.map((article) => (
                        <li key={article.slug} className="py-4">
                          <Link
                            href={`/articles/${article.slug}`}
                            className="group block"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-[15.5px] font-medium text-[var(--p-fg)] underline-offset-4 group-hover:underline">
                                {article.title}
                              </span>
                              <span className="font-mono text-[11.5px] text-[var(--p-muted)]">
                                {article.publishedAt} · {article.readTime}
                              </span>
                            </div>
                            <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[var(--p-muted)]">
                              {article.meta?.description || article.excerpt || article.subtitle}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <Footer profile={profile} />
    </div>
  );
}
