'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  Globe,
  Layers,
  LayoutGrid,
  Repeat2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
} from 'lucide-react';
import type { CmsCaseStudy } from '@/lib/cms-types';
import { SectionDividerTicks } from '@/components/shell/SiteShell';
import { DotGridBadge } from '@/components/layout/Navbar';
import { cn } from '@/lib/utils';

type ViewMode = 'showcase' | 'grid' | 'deck';

interface ShowcaseProject {
  id: string;
  index: string;
  title: string;
  client: string;
  year: string;
  role: string;
  category: 'Next.js & CMS' | 'Shopify App' | 'Mobile Apps' | 'Enterprise ERP';
  tags: string[];
  summary: string;
  impact: string;
  previewImage: string;
  gallery?: { url: string; label: string; caption?: string; alt?: string }[];
  href: string;
  isExternal?: boolean;
  highlights: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string }[];
}

const EXPERIMENTS = [
  {
    title: 'Cartivern: Pickup & Delivery',
    desc: 'Shopify pickup and local delivery scheduling app with configurable time slots, lead times, capacity limits, postal zones, and order exports.',
    image: '/studio/exp-cartivern.jpg',
    href: '/articles/building-cartivern-shopify-pickup-and-local-delivery-app',
    isExternal: false,
    badge: 'Flagship · Shopify App',
  },
  {
    title: 'ArtCraft — Crafting Engine',
    desc: 'Intentional web-based creative crafting engine built with TypeScript for digital artists, UI designers, and interactive media workflows.',
    image: '/studio/exp-artcraft.jpg',
    href: 'https://github.com/husnizayyin/artcraft',
    isExternal: true,
    badge: 'TypeScript · Canvas',
  },
  {
    title: 'MyMirror — Smart IoT Client',
    desc: 'Flutter smart-home mirror interface delivering real-time environmental telemetry, modular widgets, and automated morning routines.',
    image: '/studio/exp-iot-mirror.jpg',
    href: 'https://github.com/husnizayyin/mymirror',
    isExternal: true,
    badge: 'Flutter · IoT',
  },
  {
    title: 'ViralReels Studio',
    desc: 'Short-form video & reels web platform engineered in TypeScript for streamlined vertical playback and creator publishing workflows.',
    image: '/articles/viralreels-studio.jpg',
    href: 'https://github.com/husnizayyin/virals_reels',
    isExternal: true,
    badge: 'Media · Web App',
  },
  {
    title: 'Cloudflare Zero-Trust Dev',
    desc: 'Remote full-stack engineering stack combining Cloudflare Tunnels, Zero Trust access policies, and R2 media pipelines.',
    image: '/articles/cloudflare-dev-environment/03-cloudflare-tunnel-architecture.jpg',
    href: '/articles',
    isExternal: false,
    badge: 'DevOps · Edge',
  },
  {
    title: 'Payload CMS v3 Scalability',
    desc: 'Production architecture blueprint for Next.js Local API, PostgreSQL connection pooling, on-demand ISR, and Cloudflare R2.',
    image: '/articles/payload-cms-scalability-production/hero-payload-scalability.png',
    href: '/articles',
    isExternal: false,
    badge: 'Next.js · Payload v3',
  },
] as const;

function buildProjectsFromCms(caseStudies: CmsCaseStudy[]): ShowcaseProject[] {
  const flagship: ShowcaseProject = {
    id: 'cartivern-flagship',
    index: '01',
    title: 'Cartivern: Pickup & Delivery',
    client: 'Shopify App Store',
    year: '2026',
    role: 'Creator & Full-Stack Engineer',
    category: 'Shopify App',
    tags: ['#ShopifyOS2', '#Remix', '#TypeScript', '#Prisma'],
    summary:
      'A Shopify app for managing local delivery and store pickup across any retail business. Customers choose a date and time slot in the cart, backed by per-location schedules, lead times, and order limits.',
    impact: 'Enforced slot limits & automated order tagging',
    previewImage: '/articles/cartivern/screen-dashboard.png',
    href: '/articles/building-cartivern-shopify-pickup-and-local-delivery-app',
    highlights: [
      { icon: Store, title: 'Cart & Drawer Picker', desc: 'Native Online Store 2.0 block for cart pages and slide-out drawers. Installs without editing theme code.' },
      { icon: ShieldCheck, title: 'Slot Capacity Limits', desc: 'Set order caps per time slot or day to prevent overbooking across any store or fulfillment schedule.' },
      { icon: Database, title: 'Zones & Lead Times', desc: 'Restrict local delivery by postal code and enforce order cutoffs, preparation times, and blackout dates.' },
      { icon: Cpu, title: 'Order Fulfillment', desc: 'Automatic Shopify order tags, printable packing lists, and CSV exports built directly into Shopify Admin.' },
    ],
  };

  const mapped: ShowcaseProject[] = caseStudies.map((cs, idx) => {
    const isSg = cs.id.includes('archangel');
    const isAnyar = cs.id.includes('anyar');
    const isMining = cs.id.includes('stars') || cs.id.includes('mining');

    const category: ShowcaseProject['category'] = isSg
      ? 'Next.js & CMS'
      : isAnyar
        ? 'Mobile Apps'
        : isMining
          ? 'Enterprise ERP'
          : 'Enterprise ERP';

    const previewImage =
      cs.coverImage?.url ||
      (isSg
        ? '/articles/parentguide-sg.png'
        : isAnyar
          ? '/articles/daily-a-team/cover.png'
          : isMining
            ? '/articles/career-journey/stars-global-photo.jpg'
            : '/articles/malikago-api-docs.jpg');

    const extractedYear = cs.period.toLowerCase().includes('present')
      ? '2026'
      : (cs.period.match(/\d{4}(?!.*\d{4})/)?.[0] ?? '2025');

    return {
      id: cs.id,
      index: String(idx + 2).padStart(2, '0'),
      title: cs.title,
      client: cs.client,
      year: extractedYear,
      role: cs.role,
      category,
      tags: cs.tags.slice(0, 4).map((t) => `#${t.replace(/\s+/g, '')}`),
      summary: cs.summary,
      impact: `${cs.heroMetric} shipped · ${cs.location}`,
      previewImage,
      gallery: cs.gallery && cs.gallery.length > 0 ? cs.gallery : undefined,
      href: cs.deliverables.find((d) => d.url)?.url || '#experience',
      isExternal: Boolean(cs.deliverables.find((d) => d.url)?.url),
      highlights: cs.deliverables.slice(0, 4).map((d, hIdx) => ({
        icon: [Globe, Smartphone, Layers, Database][hIdx % 4],
        title: d.name,
        desc: `${d.stack} — ${d.detail}`,
      })),
    };
  });

  return [flagship, ...mapped];
}

export function CaseStudies({ caseStudies }: { caseStudies: CmsCaseStudy[] }) {
  const projects = useMemo(() => buildProjectsFromCms(caseStudies), [caseStudies]);
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('showcase');
  const [deckIdx, setDeckIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [activeSlideByProject, setActiveSlideByProject] = useState<Record<string, number>>({});

  const categories = useMemo(() => {
    const counts: Record<string, number> = { All: projects.length };
    projects.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.entries(counts);
  }, [projects]);

  const filtered = useMemo(
    () =>
      selectedCat === 'All'
        ? projects
        : projects.filter((p) => p.category === selectedCat),
    [projects, selectedCat]
  );

  const safeDeckIdx = deckIdx % Math.max(1, filtered.length);
  const deckCard = filtered[safeDeckIdx] ?? projects[0];

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 4: WORKS (Showcase | Grid | 3D Deck) */}
      <section
        id="work"
        aria-label="Selected Works"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <h2 className="text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
          Works.
        </h2>

        {/* Toolbar Row: Category Filter Pills (Left) + 3-Mode View Switcher (Right) */}
        <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map(([cat, count]) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCat(cat);
                    setDeckIdx(0);
                    setFlipped(false);
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13.5px] font-medium transition-colors',
                    active
                      ? 'border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]'
                      : 'border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                  )}
                >
                  <span>{cat}</span>
                  <sup className="font-mono text-[10px] opacity-70">{count}</sup>
                </button>
              );
            })}
          </div>

          {/* 3-Mode View Switcher */}
          <div className="inline-flex self-start rounded-full border border-[var(--p-border)] bg-[var(--p-card)] p-1 text-[13px] lg:self-auto">
            {(
              [
                { id: 'showcase', label: 'Showcase', Icon: Sparkles },
                { id: 'grid', label: 'Grid', Icon: LayoutGrid },
                { id: 'deck', label: 'Deck', Icon: Layers },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setViewMode(id);
                  setFlipped(false);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-colors',
                  viewMode === id
                    ? 'bg-[var(--p-surface)] text-[var(--p-fg)]'
                    : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* MODE 1: SHOWCASE (Full Editorial Bento + 4-Card Highlight Row) */}
        {viewMode === 'showcase' && (
          <div className="mt-12 space-y-20">
            {filtered.map((project, pIdx) => (
              <div key={project.id}>
                {pIdx > 0 && (
                  <div className="mb-16">
                    <SectionDividerTicks />
                  </div>
                )}

                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[28px] font-medium leading-[1.25] tracking-[-0.04em] text-[var(--p-fg)] sm:text-[32px]">
                    {project.title}
                  </h3>
                  <div className="flex flex-wrap gap-2 font-mono text-[12px] tracking-normal text-[var(--p-muted)]">
                    {project.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>

                {/* 2-Column Bento Row */}
                <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {/* Left Visual Card: Blurred Backdrop + Centered 16:10 UI + Floating Prompt Bar */}
                  <div className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl border border-[var(--p-border)] p-5 sm:min-h-[460px] sm:p-6 lg:col-span-7">
                    {/* Atmospheric Blurred Backdrop */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/studio/backdrop-slate.jpg"
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-black/35"
                    />

                    {/* Centered 16:10 Rounded UI Preview */}
                    {(() => {
                      const slides = project.gallery?.length
                        ? [
                            { url: project.previewImage, label: 'Cover', alt: project.title },
                            ...project.gallery,
                          ]
                        : [{ url: project.previewImage, label: 'Cover', alt: project.title }];
                      const activeIdx = activeSlideByProject[project.id] ?? 0;
                      const currentSlide = slides[activeIdx] ?? slides[0];
                      const isGalleryScreen = activeIdx > 0;

                      return (
                        <div className="relative z-10 my-auto">
                          <div className="overflow-hidden rounded-xl border border-white/15 bg-[#0d0d0d] shadow-2xl">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={currentSlide.url}
                              alt={currentSlide.alt || project.title}
                              loading="lazy"
                              className={cn(
                                'aspect-[16/10] w-full transition-all duration-300',
                                isGalleryScreen ? 'bg-[#0b121b] object-contain p-2' : 'object-cover'
                              )}
                            />
                          </div>

                          {slides.length > 1 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {slides.map((slide, sIdx) => (
                                <button
                                  key={`${project.id}-${slide.label}`}
                                  type="button"
                                  onClick={() =>
                                    setActiveSlideByProject((prev) => ({
                                      ...prev,
                                      [project.id]: sIdx,
                                    }))
                                  }
                                  className={cn(
                                    'rounded-full border px-2.5 py-1 font-mono text-[10.5px] tracking-normal backdrop-blur-md transition-colors',
                                    activeIdx === sIdx
                                      ? 'border-[#adfa1d] bg-black/80 text-[#adfa1d]'
                                      : 'border-white/15 bg-black/50 text-white/75 hover:border-white/35 hover:text-white'
                                  )}
                                >
                                  {slide.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Bottom Metadata Bar */}
                    <div className="relative z-10 mt-4 flex items-center justify-between font-mono text-[11px] tracking-normal text-white/75">
                      <span>{project.client}</span>
                      <span>
                        {project.category} · {project.year}
                      </span>
                    </div>
                  </div>

                  {/* Right Narrative Card */}
                  <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5 sm:p-6 lg:col-span-5">
                    <div>
                      <div className="rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-4">
                        <p className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
                          Overview
                        </p>
                        <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--p-fg)]">
                          {project.summary}
                        </p>
                      </div>

                      <div className="mt-5 space-y-3 text-[14px]">
                        <div className="flex items-center justify-between gap-4 border-b border-[var(--p-border)] pb-3">
                          <span className="shrink-0 text-[var(--p-muted)]">Role</span>
                          <span className="text-right font-medium text-[var(--p-fg)]">
                            {project.role}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 border-b border-[var(--p-border)] pb-3">
                          <span className="shrink-0 text-[var(--p-muted)]">Impact</span>
                          <span className="text-right font-medium text-[var(--p-fg)]">
                            {project.impact}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8">
                      {project.isExternal ? (
                        <a
                          href={project.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2.5 rounded-full bg-[var(--p-fg)] pl-2.5 pr-5 py-2.5 text-[14px] font-medium text-[var(--p-bg)] transition-transform hover:scale-[1.03]"
                        >
                          <DotGridBadge inverted size="sm" />
                          <span>Learn more</span>
                        </a>
                      ) : (
                        <Link
                          href={project.href}
                          className="inline-flex items-center gap-2.5 rounded-full bg-[var(--p-fg)] pl-2.5 pr-5 py-2.5 text-[14px] font-medium text-[var(--p-bg)] transition-transform hover:scale-[1.03]"
                        >
                          <DotGridBadge inverted size="sm" />
                          <span>Learn more</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom 4-Column Highlight Grid */}
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {project.highlights.map((hl) => {
                    const Icon = hl.icon;
                    return (
                      <div
                        key={hl.title}
                        className="group/hl rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4 transition-transform duration-300 hover:-translate-y-1"
                      >
                        <Icon className="h-5 w-5 text-[var(--p-fg)] transition-transform duration-300 group-hover/hl:-rotate-6 group-hover/hl:scale-110" />
                        <h4 className="mt-3 text-[16px] font-medium leading-[1.4] text-[var(--p-fg)]">
                          {hl.title}
                        </h4>
                        <p className="mt-1.5 line-clamp-3 text-[13.5px] leading-[1.55] text-[var(--p-muted)]">
                          {hl.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODE 2: GRID (Clean 3-Column Grid with Index Badge 01–05) */}
        {viewMode === 'grid' && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <div
                key={project.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4 transition-colors hover:border-[var(--p-fg)]/30"
              >
                <div>
                  <div className="relative overflow-hidden rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.previewImage}
                      alt={project.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-0.5 font-mono text-[11px] tracking-normal text-white backdrop-blur-md">
                      {project.index}
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-2">
                    <h3 className="text-[18px] font-medium text-[var(--p-fg)]">
                      {project.title}
                    </h3>
                    <span className="font-mono text-[11px] tracking-normal text-[var(--p-muted)]">
                      {project.year}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-[1.55] text-[var(--p-muted)]">
                    {project.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[11px] tracking-normal text-[var(--p-muted)]">
                    {project.tags.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-[var(--p-surface)] px-2.5 py-0.5"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  {project.isExternal ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-fg)] px-4 py-2 text-[13px] font-medium text-[var(--p-bg)]"
                    >
                      <span>View project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <Link
                      href={project.href}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-fg)] px-4 py-2 text-[13px] font-medium text-[var(--p-bg)]"
                    >
                      <span>View project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODE 3: 3D FLIPPABLE STACKED CARD DECK */}
        {viewMode === 'deck' && deckCard && (
          <div className="mt-12 flex flex-col items-center">
            <div className="relative h-[430px] w-full max-w-[540px] [perspective:1200px]">
              {/* Rotated Backing Deck Cards */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 translate-y-3 rotate-[-3deg] rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] opacity-45"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 translate-y-1.5 rotate-[2.5deg] rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] opacity-70"
              />

              {/* Active 3D Flippable + Drag-to-Throw Swipeable Card */}
              <motion.div
                key={deckCard.id}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.45}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -90 || info.velocity.x < -350) {
                    setFlipped(false);
                    setDeckIdx((i) => (i + 1) % filtered.length);
                  } else if (info.offset.x > 90 || info.velocity.x > 350) {
                    setFlipped(false);
                    setDeckIdx((i) => (i - 1 + filtered.length) % filtered.length);
                  }
                }}
                whileDrag={{ scale: 0.98, rotateZ: -3 }}
                onClick={() => setFlipped((f) => !f)}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="preserve-3d relative h-full w-full cursor-grab active:cursor-grabbing"
              >
                {/* FRONT FACE */}
                <div className="backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5 shadow-2xl">
                  <div className="relative overflow-hidden rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={deckCard.previewImage}
                      alt={deckCard.title}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 font-mono text-[11px] tracking-normal text-white">
                      {deckCard.index} / {String(filtered.length).padStart(2, '0')}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[22px] font-medium text-[var(--p-fg)]">
                      {deckCard.title}
                    </h3>
                    <p className="mt-1 text-[13.5px] text-[var(--p-muted)]">
                      {deckCard.client} · {deckCard.year}
                    </p>
                  </div>
                  <div className="flex items-center justify-between font-mono text-[11.5px] tracking-normal text-[var(--p-muted)]">
                    <span>Front · tap to flip</span>
                    <Repeat2 className="h-4 w-4 text-[var(--p-fg)]" />
                  </div>
                </div>

                {/* BACK FACE */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-6 shadow-2xl">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-normal text-[#adfa1d]">
                      Architecture &amp; Deliverables
                    </span>
                    <h3 className="mt-2 text-[22px] font-medium text-[var(--p-fg)]">
                      {deckCard.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-[1.6] text-[var(--p-muted)]">
                      {deckCard.summary}
                    </p>
                    <div className="mt-5 space-y-2">
                      {deckCard.highlights.slice(0, 3).map((hl) => (
                        <div
                          key={hl.title}
                          className="rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] px-3.5 py-2 text-[13px]"
                        >
                          <strong className="font-medium text-[var(--p-fg)]">
                            {hl.title}:
                          </strong>{' '}
                          <span className="text-[var(--p-muted)]">{hl.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11.5px] tracking-normal text-[var(--p-muted)]">
                      Back · tap to flip
                    </span>
                    <Link
                      href={deckCard.href}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-fg)] px-4 py-2 text-[13px] font-medium text-[var(--p-bg)]"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Deck Controls */}
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setDeckIdx((i) => (i - 1 + filtered.length) % filtered.length);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-fg)] hover:bg-[var(--p-surface)]"
                aria-label="Previous project card"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2 font-mono text-[12px] tracking-normal text-[var(--p-fg)] hover:bg-[var(--p-surface)]"
              >
                <Repeat2 className="h-3.5 w-3.5" />
                <span>Flip</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setDeckIdx((i) => (i + 1) % filtered.length);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-fg)] hover:bg-[var(--p-surface)]"
                aria-label="Next project card"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      <SectionDividerTicks />

      {/* SECTION 5: EXPERIMENTS (FEATURING CARTIVERN + REAL BUILDS, 3-COL 16:9 GRID) */}
      <section
        id="experiments"
        aria-label="Experiments and Flagship Builds"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
              Experiments
            </h2>
            <p className="mt-1 text-[15px] text-[var(--p-muted)]">
              Products, Shopify apps, and technical experiments, including Cartivern.
            </p>
          </div>
          <span className="font-mono text-[12px] tracking-normal text-[var(--p-muted)]">
            0{EXPERIMENTS.length} LIVE BUILDS
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {EXPERIMENTS.map((exp) => (
            <article key={exp.title} className="group flex flex-col justify-between">
              <div>
                <div className="relative overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[#0c0c0c]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={exp.image}
                    alt={exp.title}
                    loading="lazy"
                    className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-0.5 font-mono text-[10.5px] tracking-normal text-white/90 backdrop-blur-md">
                    {exp.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-[18px] font-medium text-[var(--p-fg)]">
                  {exp.title}
                </h3>
                <p className="mt-1.5 line-clamp-3 text-[14px] leading-[1.6] text-[var(--p-muted)]">
                  {exp.desc}
                </p>
              </div>

              <div className="mt-5 flex justify-end">
                {exp.isExternal ? (
                  <a
                    href={exp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--p-border)] px-4 py-1.5 text-[13.5px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)] hover:bg-[var(--p-fg)] hover:text-[var(--p-bg)]"
                  >
                    <span>Give it a try</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href={exp.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--p-border)] px-4 py-1.5 text-[13.5px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)] hover:bg-[var(--p-fg)] hover:text-[var(--p-bg)]"
                  >
                    <span>Give it a try</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
