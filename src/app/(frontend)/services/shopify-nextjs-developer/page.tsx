import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Check, Layers, ShoppingBag, Smartphone } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MonochromeBorderBeam } from '@/components/ui/LibrariesFx';
import { getSiteProfile } from '@/lib/cms';
import {
  SITE_FAQS,
  SITE_URL,
  buildOgImageFromCms,
  buildServicesFaqJsonLd,
  serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 3600;

const PAGE_PATH = '/services/shopify-nextjs-developer';
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getSiteProfile();
  const title =
    'Custom Shopify App & Next.js Full-Stack Development Services';
  const ogTitle = `${title} | ${profile.name}`;
  const description =
    'Hire Husni Zayyin Ansori for custom Shopify apps (Remix, Checkout UI, Shopify Functions), Next.js + Payload CMS v3 platforms on PostgreSQL, and Flutter enterprise ERP/HRIS systems across Singapore & global teams.';
  const ogImage = buildOgImageFromCms(
    profile.meta?.image,
    '/og-image.jpg',
    `${title} | ${profile.name}`
  );

  return {
    title,
    description,
    keywords: [
      'Custom Shopify App Developer',
      'Shopify Checkout UI Extensions',
      'Shopify Functions Developer',
      'Next.js Payload CMS v3 Developer',
      'Senior Full-Stack Engineer Singapore',
      'Flutter Enterprise ERP HRIS Developer',
      profile.name,
    ],
    alternates: {
      canonical: PAGE_PATH,
    },
    openGraph: {
      type: 'website',
      url: PAGE_URL,
      siteName: profile.name,
      title: ogTitle,
      description,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      site: profile.handle,
      creator: profile.handle,
      title: ogTitle,
      description,
      images: [ogImage.url],
    },
  };
}

interface CapabilityCaseStudyLink {
  title: string;
  href: string;
  tag: string;
}

interface CapabilityBlock {
  index: string;
  title: string;
  summary: string;
  highlights: string[];
  stack: string[];
  icon: 'shopify' | 'nextjs' | 'flutter';
  caseStudies: CapabilityCaseStudyLink[];
}

const CAPABILITIES: CapabilityBlock[] = [
  {
    index: '01',
    title: 'Custom Shopify App & Checkout UI Development',
    summary:
      'Production Shopify apps built on modern Online Store 2.0 Theme App Extensions, server-validated Checkout UI Extensions, Shopify Functions, Remix, Prisma, and Polaris, engineered for high-volume F&B, catering, and multi-outlet retail operations.',
    highlights: [
      'Online Store 2.0 Theme App Extensions & Checkout UI validation',
      'Shopify Functions for custom delivery rates, postal-code zones & fulfillment rules',
      'Remix + Prisma + Polaris embedded admin dashboards & kitchen prep workflows',
    ],
    stack: ['Remix', 'Shopify Functions', 'Checkout UI', 'Prisma', 'Polaris', 'TypeScript'],
    icon: 'shopify',
    caseStudies: [
      {
        title: 'Cartivern: Shopify Pickup & Local Delivery App',
        href: '/articles/building-cartivern-shopify-pickup-and-local-delivery-app',
        tag: 'Shopify App Store',
      },
      {
        title: 'Custom Shopify Bento & Catering Engine (Tora Tora Tora SG)',
        href: '/articles/custom-shopify-bento-catering-engine-tora-tora-tora-singapore',
        tag: 'Shopify Commerce',
      },
      {
        title: 'Occasion-Driven Shopify Catering Storefront (Delish.sg)',
        href: '/articles/occasion-driven-shopify-catering-storefront-delish-sg',
        tag: 'Storefront Engineering',
      },
    ],
  },
  {
    index: '02',
    title: 'Enterprise Next.js & Payload CMS v3 Platforms',
    summary:
      'High-speed, SEO-engineered web platforms running Payload CMS v3 natively inside the Next.js App Router on PostgreSQL, combining direct Local API queries, instant on-demand ISR revalidation, and editorial publishing workflows with zero headless middleware overhead.',
    highlights: [
      'Unified Next.js App Router + Payload CMS v3 architecture on PostgreSQL',
      'Sub-second directory search, dynamic taxonomies & structured JSON-LD SEO',
      'Cloudflare R2 media pipelines, role-based editorial workflows & zero-downtime deploys',
    ],
    stack: ['Next.js', 'Payload CMS v3', 'PostgreSQL', 'TypeScript', 'Tailwind CSS', 'Cloudflare R2'],
    icon: 'nextjs',
    caseStudies: [
      {
        title: 'Payload CMS in Production: Corporate-Scale Lessons',
        href: '/articles/payload-cms-in-production-corporate-scale-lessons',
        tag: 'Architecture',
      },
      {
        title: 'Engineering ParentGuide.sg Education Discovery Platform',
        href: '/articles/engineering-parentguide-sg-education-discovery-platform',
        tag: 'Directory Platform',
      },
      {
        title: 'Building RetireWell.sg Active Ageing Events Directory',
        href: '/articles/building-retirewell-sg-active-ageing-events-directory-platform',
        tag: 'Singapore Portal',
      },
      {
        title: 'SGAT Digital Sanctuary Portal (Next.js Singapore)',
        href: '/articles/sgat-digital-sanctuary-portal-nextjs-singapore',
        tag: 'Next.js Platform',
      },
    ],
  },
  {
    index: '03',
    title: 'Cross-Platform Flutter & Enterprise ERP/HRIS Systems',
    summary:
      'Offline-capable mobile apps and back-office ERP/HRIS platforms built with clean Flutter architecture (MVVM, Riverpod/BLoC), Laravel/PostgreSQL APIs, and interactive API documentation, proven to deliver 30% HRIS operational efficiency gains across retail and mining teams.',
    highlights: [
      '30% HRIS efficiency gain across attendance, leave & field-operations workflows',
      'Offline-capable Flutter POS with resilient local sync & clean MVVM architecture',
      'Interactive API documentation & maintainable backend contracts for enterprise teams',
    ],
    stack: ['Flutter', 'Dart', 'Riverpod / BLoC', 'Laravel', 'PostgreSQL', 'REST APIs'],
    icon: 'flutter',
    caseStudies: [
      {
        title: 'Clean Flutter Architecture: MVVM, Riverpod vs BLoC for POS',
        href: '/articles/clean-flutter-architecture-mvvm-riverpod-vs-bloc-pos',
        tag: 'Mobile Architecture',
      },
      {
        title: 'Designing Interactive HRIS API Docs: MalikaGo',
        href: '/articles/designing-interactive-hris-api-docs-malikago',
        tag: 'Enterprise HRIS',
      },
    ],
  },
];

function CapabilityIcon({ kind }: { kind: CapabilityBlock['icon'] }) {
  if (kind === 'shopify') return <ShoppingBag className="h-5 w-5" />;
  if (kind === 'nextjs') return <Layers className="h-5 w-5" />;
  return <Smartphone className="h-5 w-5" />;
}

export default async function ShopifyNextjsDeveloperPage() {
  const profile = await getSiteProfile();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: 'Custom Shopify App & Next.js Full-Stack Development Services',
        description:
          'Custom Shopify app development, enterprise Next.js + Payload CMS v3 platforms, and Flutter ERP/HRIS engineering by Husni Zayyin Ansori.',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#service` },
        mainEntity: { '@id': `${SITE_URL}/#service` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Shopify & Next.js Services',
            item: PAGE_URL,
          },
        ],
      },
      buildServicesFaqJsonLd(PAGE_URL),
    ],
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-white dark:bg-[#0B0C0F]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <Navbar />

      <main id="main-content" className="pb-16 pt-10 sm:pb-24 sm:pt-14">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          {/* Back Breadcrumb */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#646973] transition-colors hover:text-[#111318] dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>

          {/* Editorial Hero & Answer-First Positioning */}
          <header className="mt-6 rounded-[32px] bg-[#F4F5F7] p-7 sm:p-11 lg:p-14 dark:bg-zinc-900/65">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.04)] dark:bg-zinc-950 dark:text-zinc-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Singapore (SGT) · APAC &amp; Global Remote Engineering</span>
            </div>

            <h1 className="mt-6 max-w-4xl font-serif text-[38px] font-medium leading-[1.06] tracking-[-0.02em] text-[#111318] sm:text-[50px] lg:text-[58px] dark:text-white">
              Custom Shopify App &amp; Next.js Full-Stack Development Services
            </h1>

            <p className="mt-5 max-w-3xl text-[15.5px] leading-[1.75] text-[#3B3F47] sm:text-[16.5px] dark:text-zinc-300">
              <strong className="font-semibold text-[#111318] dark:text-white">
                Husni Zayyin Ansori
              </strong>{' '}
              is a Senior Full-Stack &amp; Shopify App Engineer with{' '}
              <strong className="font-semibold text-[#111318] dark:text-white">
                5+ years of experience shipping 15+ production platforms
              </strong>
              , delivering{' '}
              <strong className="font-semibold text-[#111318] dark:text-white">
                2x faster time-to-market
              </strong>{' '}
              by owning custom Shopify apps, Next.js + Payload CMS v3 platforms, and Flutter enterprise systems end-to-end for Singapore and global teams.
            </p>

            {/* Key Proof Metrics */}
            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {[
                { value: '15+', label: 'Production Platforms Shipped' },
                { value: '5+ Yrs', label: 'Senior Full-Stack Delivery' },
                { value: '2x', label: 'Faster Time-to-Market' },
                { value: '3–6 Wks', label: 'Typical Shopify App Build' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[20px] bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(17,19,24,0.03)] dark:bg-zinc-950/90"
                >
                  <div className="text-[26px] font-bold leading-none tracking-[-0.03em] text-[#111318] sm:text-[30px] dark:text-white">
                    {stat.value}
                  </div>
                  <div className="mt-2 text-[12px] font-medium text-[#646973] dark:text-zinc-400">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
              >
                <span>Book A Call</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={`mailto:${profile.email}?subject=Shopify%20%2F%20Next.js%20Engineering%20Inquiry`}
                className="inline-flex items-center gap-2 rounded-full border border-[#D8DCE4] bg-white px-5 py-3 text-xs font-medium text-[#111318] transition-colors hover:border-[#111318] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-500"
              >
                <span>{profile.email}</span>
              </a>
            </div>
          </header>

          {/* 3 Core Capability Sections */}
          <section aria-label="Core Engineering Capabilities" className="mt-14 space-y-8 sm:mt-16">
            <div className="max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#646973] dark:text-zinc-400">
                Core Capabilities
              </div>
              <h2 className="mt-2 font-serif text-[34px] font-medium leading-[1.1] tracking-[-0.02em] text-[#111318] sm:text-[42px] dark:text-white">
                Production-Proven Engineering Pillars
              </h2>
            </div>

            {CAPABILITIES.map((cap, idx) => {
              const card = (
                <article
                  key={cap.index}
                  className="rounded-[28px] border border-[#ECEEF2] bg-[#F8F9FA] p-6 sm:p-9 lg:p-10 dark:border-zinc-800/80 dark:bg-zinc-900/50"
                >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
                  <div className="lg:col-span-7">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111318] text-white dark:bg-white dark:text-[#111318]">
                        <CapabilityIcon kind={cap.icon} />
                      </span>
                      <span className="font-mono text-xs font-medium text-[#8B919E]">
                        PILLAR {cap.index}
                      </span>
                    </div>

                    <h3 className="mt-5 font-serif text-[28px] font-medium leading-[1.14] tracking-[-0.015em] text-[#111318] sm:text-[34px] dark:text-white">
                      {cap.title}
                    </h3>

                    <p className="mt-4 text-[14.5px] leading-[1.72] text-[#454A54] dark:text-zinc-300">
                      {cap.summary}
                    </p>

                    <ul className="mt-6 space-y-2.5">
                      {cap.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-[#111318] dark:text-zinc-200"
                        >
                          <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#111318] text-white dark:bg-white dark:text-[#111318]">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {cap.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-[11px] font-medium text-[#525660] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Linked Production Case Studies */}
                  <div className="flex flex-col justify-between rounded-[22px] bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(17,19,24,0.03)] lg:col-span-5 dark:bg-zinc-950/90">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8B919E]">
                        Production Case Studies
                      </div>
                      <div className="mt-4 divide-y divide-[#ECEEF2] dark:divide-zinc-800/80">
                        {cap.caseStudies.map((cs) => (
                          <Link
                            key={cs.href}
                            href={cs.href}
                            className="group flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                          >
                            <div>
                              <div className="font-mono text-[10.5px] text-[#8B919E]">
                                {cs.tag}
                              </div>
                              <div className="mt-0.5 text-[14px] font-medium leading-snug text-[#111318] transition-opacity group-hover:opacity-70 dark:text-zinc-100">
                                {cs.title}
                              </div>
                            </div>
                            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#646973] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#111318] dark:text-zinc-400 dark:group-hover:text-white" />
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 border-t border-[#ECEEF2] pt-4 dark:border-zinc-800/80">
                      <Link
                        href="#contact"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111318] underline-offset-4 hover:underline dark:text-white"
                      >
                        <span>Discuss a similar build</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
                </article>
              );
              return idx === 0 ? (
                <MonochromeBorderBeam key={cap.index} borderRadius={28} strength={0.75}>
                  {card}
                </MonochromeBorderBeam>
              ) : (
                card
              );
            })}
          </section>

          {/* FAQ Section (GEO Answer Blocks matching JSON-LD FAQPage) */}
          <section
            id="faq"
            aria-label="Frequently Asked Questions"
            className="mt-16 sm:mt-20"
          >
            <div className="max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#646973] dark:text-zinc-400">
                Engineering FAQ
              </div>
              <h2 className="mt-2 font-serif text-[34px] font-medium leading-[1.1] tracking-[-0.02em] text-[#111318] sm:text-[42px] dark:text-white">
                Timelines, Architecture &amp; Remote Availability
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
              {SITE_FAQS.map((faq) => (
                <div
                  key={faq.question}
                  className="flex flex-col justify-between rounded-[24px] border border-[#ECEEF2] bg-[#F4F5F7]/70 p-6 sm:p-7 dark:border-zinc-800/80 dark:bg-zinc-900/60"
                >
                  <div>
                    <h3 className="font-serif text-[22px] font-medium leading-[1.24] text-[#111318] dark:text-white">
                      {faq.question}
                    </h3>
                    <p className="mt-3.5 text-[14px] leading-[1.72] text-[#454A54] dark:text-zinc-300">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer profile={profile} />
    </div>
  );
}
