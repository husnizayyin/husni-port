"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Cpu,
  Database,
  Globe,
  Layers,
  LayoutGrid,
  Lock,
  ShieldCheck,
  Smartphone,
  Store,
} from "lucide-react";
import type { CmsCaseStudy } from "@/lib/cms-types";
import { SectionDividerTicks } from "@/components/shell/SiteShell";
import { DotGridBadge } from "@/components/layout/Navbar";
import {
  EditorialImageReveal,
  MonochromeBorderBeam,
} from "@/components/ui/LibrariesFx";
import { cn } from "@/lib/utils";

type ViewMode = "showcase" | "grid";

interface ShowcaseProject {
  id: string;
  index: string;
  title: string;
  client: string;
  year: string;
  role: string;
  category:
    | "Open Source"
    | "Next.js & CMS"
    | "Shopify App"
    | "Mobile Apps"
    | "Enterprise ERP";
  tags: string[];
  summary: string;
  impact: string;
  previewImage: string;
  gallery?: { url: string; label: string; caption?: string; alt?: string }[];
  href: string;
  ctaLabel?: string;
  liveUrl?: string;
  liveLabel?: string;
  isExternal?: boolean;
  highlights: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    desc: string;
  }[];
}

interface ExperimentItem {
  title: string;
  desc: string;
  image: string;
  imageFit?: "cover" | "contain";
  href?: string;
  ctaLabel: string;
  isExternal?: boolean;
  isPrivate?: boolean;
}

const EXPERIMENTS: ExperimentItem[] = [
  {
    title: "Cartivern",
    desc: "Shopify pickup and local delivery app with Online Store 2.0 theme extensions, Checkout Validation Functions, and per-slot capacity limits.",
    image: "/studio/exp-cartivern-logo.png",
    imageFit: "contain",
    ctaLabel: "Private Repo",
    isPrivate: true,
  },
  {
    title: "Z Music",
    desc: "Open-source YouTube Music web player with synced lyrics, custom Three.js WebGL scenes, regional charts, and Payload CMS v3 accounts.",
    image:
      "/articles/z-music/z-music-open-source-youtube-music-alternative-stage-dark.png",
    href: "https://github.com/husnizayyin/z-music",
    ctaLabel: "View Z Music repo",
    isExternal: true,
  },
  {
    title: "Portfolio Web",
    desc: "Personal engineering portfolio built with Next.js, Payload CMS v3, Cloudflare R2 media delivery, and interactive 3D and audio feedback.",
    image: "/og-image.jpg",
    href: "https://github.com/husnizayyin/husni-port",
    ctaLabel: "View Portfolio repo",
    isExternal: true,
  },
  {
    title: "Kanso Rust",
    desc: "Linux desktop app built with Rust, Tauri v2, scrcpy, and BlueZ HID to wake, unlock, and mirror phones with Stealth Screen-Off.",
    image: "/studio/exp-kanso.jpg",
    ctaLabel: "Private Repo",
    isPrivate: true,
  },
  {
    title: "MyMirror",
    desc: "Flutter smart-home mirror client delivering real-time environmental telemetry, modular widgets, and automated morning routines.",
    image: "/studio/exp-iot-mirror.jpg",
    href: "https://github.com/husnizayyin/mymirror",
    ctaLabel: "View MyMirror repo",
    isExternal: true,
  },
  {
    title: "Viral Studios",
    desc: "Short-form video and reels web app built in TypeScript for vertical playback, local captioning, and creator publishing workflows.",
    image: "/articles/viralreels-studio.jpg",
    href: "https://github.com/husnizayyin/virals_reels",
    ctaLabel: "View Viral Studios repo",
    isExternal: true,
  },
];

function buildProjectsFromCms(caseStudies: CmsCaseStudy[]): ShowcaseProject[] {
  const zMusicFlagship: ShowcaseProject = {
    id: "z-music-flagship",
    index: "01",
    title: "Z Music: Open-Source YouTube Music Alternative",
    client: "Open Source · Web App",
    year: "2026",
    role: "Creator & Full-Stack Engineer",
    category: "Open Source",
    tags: ["#OpenSource", "#React19", "#ThreeJS", "#PayloadCMS"],
    summary:
      "An open-source YouTube Music alternative built for the web with synchronized lyrics, custom Three.js WebGL scenes, regional charts across seven markets, and Payload CMS v3 + Neon PostgreSQL accounts. Native React Native mobile app in active development.",
    impact: "Web-only open source · React Native next",
    previewImage:
      "/articles/z-music/z-music-open-source-youtube-music-alternative-stage-dark.png",
    gallery: [
      {
        url: "/articles/z-music/z-music-webgl-aurora-stage-player-dark.png",
        label: "WebGL Stage",
        alt: "Z Music Stage player with Three.js WebGL Aurora shader background",
      },
      {
        url: "/articles/z-music/z-music-discover-regional-charts-dark.png",
        label: "Discover",
        alt: "Z Music Discover hub showing regional charts across seven countries",
      },
      {
        url: "/articles/z-music/z-music-playlist-queue-drawer-auto-next.png",
        label: "Queue",
        alt: "Z Music slide-over Playlist and Next to Play queue drawer with Auto Next switch",
      },
      {
        url: "/articles/z-music/z-music-community-listeners-activity-feed.png",
        label: "Community",
        alt: "Z Music Community activity feed and listeners directory",
      },
    ],
    href: "/articles/z-music-open-source-youtube-music-alternative-web-app",
    ctaLabel: "Read architecture note",
    liveUrl: "https://z-music-tau.vercel.app",
    liveLabel: "Open Web App",
    highlights: [
      {
        icon: Globe,
        title: "Web Listening Room",
        desc: "Synced LRCLIB lyrics with manual timing offset, Cmd+K YouTube Music catalog search, and regional charts across seven markets.",
      },
      {
        icon: Layers,
        title: "Three.js WebGL Scenes",
        desc: "Four custom GLSL shaders (Aurora, Rain, Snow, God Rays) reacting to pointer movement and pausing when the tab is hidden.",
      },
      {
        icon: Database,
        title: "Payload CMS v3 + Neon",
        desc: "HTTP-only cookie sessions, public/private playlists, synced queues, community feeds, and dynamic role-and-module RBAC.",
      },
      {
        icon: Smartphone,
        title: "React Native Next",
        desc: "Native Android and iOS app under active development with Expo Router, Zustand, and a foreground media audio bridge.",
      },
    ],
  };

  const cartivernFlagship: ShowcaseProject = {
    id: "cartivern-flagship",
    index: "02",
    title: "Cartivern: Pickup & Delivery",
    client: "Shopify App Store",
    year: "2026",
    role: "Creator & Full-Stack Engineer",
    category: "Shopify App",
    tags: ["#ShopifyOS2", "#Remix", "#TypeScript", "#Prisma"],
    summary:
      "A Shopify app for managing local delivery and store pickup across any retail business. Customers choose a date and time slot in the cart, backed by per-location schedules, lead times, and order limits.",
    impact: "Enforced slot limits & automated order tagging",
    previewImage: "/articles/cartivern/screen-dashboard.png",
    href: "/articles/building-cartivern-shopify-pickup-and-local-delivery-app",
    ctaLabel: "Read case study",
    highlights: [
      {
        icon: Store,
        title: "Cart & Drawer Picker",
        desc: "Native Online Store 2.0 block for cart pages and slide-out drawers. Installs without editing theme code.",
      },
      {
        icon: ShieldCheck,
        title: "Slot Capacity Limits",
        desc: "Set order caps per time slot or day to prevent overbooking across any store or fulfillment schedule.",
      },
      {
        icon: Database,
        title: "Zones & Lead Times",
        desc: "Restrict local delivery by postal code and enforce order cutoffs, preparation times, and blackout dates.",
      },
      {
        icon: Cpu,
        title: "Order Fulfillment",
        desc: "Automatic Shopify order tags, printable packing lists, and CSV exports built directly into Shopify Admin.",
      },
    ],
  };

  const zMusicFromCms = caseStudies.find((cs) => cs.id.includes("z-music"));
  const zMusicProject: ShowcaseProject = zMusicFromCms
    ? {
        ...zMusicFlagship,
        title: zMusicFromCms.title || zMusicFlagship.title,
        client: zMusicFromCms.client || zMusicFlagship.client,
        role: zMusicFromCms.role || zMusicFlagship.role,
        summary: zMusicFromCms.summary || zMusicFlagship.summary,
        previewImage:
          zMusicFromCms.coverImage?.url || zMusicFlagship.previewImage,
        gallery:
          zMusicFromCms.gallery && zMusicFromCms.gallery.length > 0
            ? zMusicFromCms.gallery
            : zMusicFlagship.gallery,
      }
    : zMusicFlagship;

  const remainingCaseStudies = caseStudies.filter(
    (cs) => !cs.id.includes("z-music"),
  );

  const mapped: ShowcaseProject[] = remainingCaseStudies.map((cs, idx) => {
    const isSg = cs.id.includes("archangel");
    const isAnyar = cs.id.includes("anyar");
    const isMining = cs.id.includes("stars") || cs.id.includes("mining");

    const category: ShowcaseProject["category"] = isSg
      ? "Next.js & CMS"
      : isAnyar
        ? "Mobile Apps"
        : isMining
          ? "Enterprise ERP"
          : "Enterprise ERP";

    const previewImage =
      cs.coverImage?.url ||
      (isSg
        ? "/articles/parentguide-sg.png"
        : isAnyar
          ? "/articles/daily-a-team/cover.png"
          : isMining
            ? "/articles/career-journey/stars-global-photo.jpg"
            : "/articles/malikago-api-docs.jpg");

    const extractedYear = cs.period.toLowerCase().includes("present")
      ? "2026"
      : (cs.period.match(/\d{4}(?!.*\d{4})/)?.[0] ?? "2025");

    return {
      id: cs.id,
      index: String(idx + 3).padStart(2, "0"),
      title: cs.title,
      client: cs.client,
      year: extractedYear,
      role: cs.role,
      category,
      tags: cs.tags.slice(0, 4).map((t) => `#${t.replace(/\s+/g, "")}`),
      summary: cs.summary,
      impact: `${cs.heroMetric} shipped · ${cs.location}`,
      previewImage,
      gallery: cs.gallery && cs.gallery.length > 0 ? cs.gallery : undefined,
      href: cs.deliverables.find((d) => d.url)?.url || "#experience",
      isExternal: Boolean(cs.deliverables.find((d) => d.url)?.url),
      highlights: cs.deliverables.slice(0, 4).map((d, hIdx) => ({
        icon: [Globe, Smartphone, Layers, Database][hIdx % 4],
        title: d.name,
        desc: `${d.stack}: ${d.detail}`,
      })),
    };
  });

  return [zMusicProject, cartivernFlagship, ...mapped];
}

export function CaseStudies({ caseStudies }: { caseStudies: CmsCaseStudy[] }) {
  const projects = useMemo(
    () => buildProjectsFromCms(caseStudies),
    [caseStudies],
  );
  const [selectedCat, setSelectedCat] = useState<string>("All");
  const [viewMode, setViewMode] = useState<ViewMode>("showcase");
  const [activeSlideByProject, setActiveSlideByProject] = useState<
    Record<string, number>
  >({});

  // Default to compact Grid view on mobile (< 768px) to avoid 10,000px+ scroll fatigue
  React.useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setViewMode("grid");
    }
  }, []);

  const categories = useMemo(() => {
    const counts: Record<string, number> = { All: projects.length };
    projects.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.entries(counts);
  }, [projects]);

  const filtered = useMemo(
    () =>
      selectedCat === "All"
        ? projects
        : projects.filter((p) => p.category === selectedCat),
    [projects, selectedCat],
  );

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 4: WORKS (Showcase | Grid) */}
      <section
        id="work"
        aria-label="Selected Works"
        className="scroll-mt-24 px-6 py-12 sm:px-10 sm:py-20 lg:py-24"
      >
        <h2 className="text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
          Works.
        </h2>

        {/* Toolbar Row: Category Filter Pills (single-row scroll on mobile) + 2-Mode View Switcher */}
        <div className="mt-6 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="ui-scroll -mx-6 flex flex-nowrap items-center gap-2 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {categories.map(([cat, count]) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={cn(
                    "inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-[13.5px] font-medium transition-colors sm:min-h-[38px] sm:py-1.5",
                    active
                      ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]"
                      : "border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] hover:text-[var(--p-fg)]",
                  )}
                >
                  <span>{cat}</span>
                  <sup className="font-mono text-[10px] opacity-70">
                    {count}
                  </sup>
                </button>
              );
            })}
          </div>

          {/* 2-Mode View Switcher (Showcase | Grid) */}
          <div className="inline-flex self-start rounded-full border border-[var(--p-border)] bg-[var(--p-card)] p-1 text-[13px] lg:self-auto">
            {(
              [
                { id: "showcase", label: "Showcase", Icon: Layers },
                { id: "grid", label: "Grid", Icon: LayoutGrid },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setViewMode(id)}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 font-medium transition-colors sm:min-h-[36px] sm:py-1.5",
                  viewMode === id
                    ? "bg-[var(--p-surface)] text-[var(--p-fg)]"
                    : "text-[var(--p-muted)] hover:text-[var(--p-fg)]",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* MODE 1: SHOWCASE (Full Editorial Bento + 4-Card Highlight Row) */}
        {viewMode === "showcase" && (
          <div className="mt-12 space-y-20">
            {filtered.map((project, pIdx) => (
              <div key={project.id} id={`work-${project.id}`} className="scroll-mt-28">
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
                  {(() => {
                    const visualCard = (
                      <div className="relative flex min-h-[380px] h-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--p-border)] p-5 sm:min-h-[460px] sm:p-6">
                        {/* Atmospheric Blurred Backdrop */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/studio/backdrop-slate.webp"
                          alt=""
                          aria-hidden="true"
                          width={1200}
                          height={800}
                          loading="lazy"
                          decoding="async"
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
                                {
                                  url: project.previewImage,
                                  label: "Cover",
                                  alt: project.title,
                                },
                                ...project.gallery,
                              ]
                            : [
                                {
                                  url: project.previewImage,
                                  label: "Cover",
                                  alt: project.title,
                                },
                              ];
                          const activeIdx = activeSlideByProject[project.id] ?? 0;
                          const currentSlide = slides[activeIdx] ?? slides[0];
                          const isGalleryScreen = activeIdx > 0;

                          return (
                            <div className="relative z-10 my-auto">
                              <div className="overflow-hidden rounded-xl border border-white/15 bg-[#0d0d0d] shadow-2xl">
                                {pIdx === 0 && !isGalleryScreen ? (
                                  <EditorialImageReveal
                                    src={currentSlide.url}
                                    alt={currentSlide.alt || project.title}
                                    width={1200}
                                    height={750}
                                    borderRadius={12}
                                    imgClassName="aspect-[16/10] w-full object-cover transition-all duration-300"
                                  />
                                ) : (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={currentSlide.url}
                                    alt={currentSlide.alt || project.title}
                                    width={1200}
                                    height={750}
                                    loading="lazy"
                                    decoding="async"
                                    className={cn(
                                      "aspect-[16/10] w-full transition-all duration-300",
                                      isGalleryScreen
                                        ? "bg-[#0b121b] object-contain p-2"
                                        : "object-cover",
                                    )}
                                  />
                                )}
                              </div>

                              {slides.length > 1 && (
                                <div className="mt-3 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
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
                                        "inline-flex min-h-[44px] shrink-0 items-center rounded-full border px-3.5 py-1.5 font-mono text-[11px] tracking-normal transition-colors sm:min-h-[32px] sm:px-2.5 sm:py-1",
                                        activeIdx === sIdx
                                          ? "border-[#adfa1d] bg-black/80 text-[#adfa1d]"
                                          : "border-white/15 bg-black/50 text-white/75 hover:border-white/35 hover:text-white",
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
                    );

                    return pIdx === 0 ? (
                      <div className="lg:col-span-7">
                        <MonochromeBorderBeam
                          borderRadius={16}
                          strength={0.75}
                          className="h-full"
                        >
                          {visualCard}
                        </MonochromeBorderBeam>
                      </div>
                    ) : (
                      <div className="lg:col-span-7">{visualCard}</div>
                    );
                  })()}

                  {/* Right Narrative Card */}
                  <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5 sm:p-6 lg:col-span-5">
                    <div>
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
                          Overview
                        </p>
                        <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--p-fg)]">
                          {project.summary}
                        </p>
                      </div>

                      <div className="mt-5 space-y-3 text-[14px]">
                        <div className="flex items-center justify-between gap-4 border-b border-[var(--p-border)] pb-3">
                          <span className="shrink-0 text-[var(--p-muted)]">
                            Role
                          </span>
                          <span className="text-right font-medium text-[var(--p-fg)]">
                            {project.role}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 border-b border-[var(--p-border)] pb-3">
                          <span className="shrink-0 text-[var(--p-muted)]">
                            Impact
                          </span>
                          <span className="text-right font-medium text-[var(--p-fg)]">
                            {project.impact}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-2.5">
                      {project.isExternal ? (
                        <a
                          href={project.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[var(--p-fg)] pl-2.5 pr-5 py-2.5 text-[14px] font-medium text-[var(--p-bg)] transition-transform hover:scale-[1.03]"
                        >
                          <DotGridBadge inverted size="sm" />
                          <span>{project.ctaLabel ?? `Open ${project.title}`}</span>
                        </a>
                      ) : (
                        <Link
                          href={project.href}
                          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[var(--p-fg)] pl-2.5 pr-5 py-2.5 text-[14px] font-medium text-[var(--p-bg)] transition-transform hover:scale-[1.03]"
                        >
                          <DotGridBadge inverted size="sm" />
                          <span>{project.ctaLabel ?? `Read ${project.title}`}</span>
                        </Link>
                      )}

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] px-4 py-2.5 text-[13.5px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/50"
                        >
                          <span>{project.liveLabel ?? "Open Web App"}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>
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
        {viewMode === "grid" && (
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
                      width={1200}
                      height={750}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-black/80 px-2.5 py-0.5 font-mono text-[11px] tracking-normal text-white">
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
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--p-fg)] px-4 py-2 text-[13px] font-medium text-[var(--p-bg)]"
                    >
                      <span>{project.ctaLabel ?? "Open live project"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={project.href}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--p-fg)] px-4 py-2 text-[13px] font-medium text-[var(--p-bg)]"
                    >
                      <span>{project.ctaLabel ?? "Read case study"}</span>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <SectionDividerTicks />

      {/* SECTION 5: EXPERIMENTS (OTHER REAL BUILDS, 2-COL TABLET / 3-COL DESKTOP) */}
      <section
        id="experiments"
        aria-label="Experiments and Flagship Builds"
        className="scroll-mt-24 px-6 py-12 sm:px-10 sm:py-20 lg:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
              Experiments
            </h2>
            <p className="mt-1 text-[15px] text-[var(--p-muted)]">
              Products and experimental projects.
            </p>
          </div>
          <span className="font-mono text-[12px] tracking-normal text-[var(--p-muted)]">
            0{EXPERIMENTS.length} LIVE BUILDS
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {EXPERIMENTS.map((exp) => (
            <article
              key={exp.title}
              className="group flex flex-col justify-between"
            >
              <div>
                <div className="relative overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[#0c0c0c]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={exp.image}
                    alt={exp.title}
                    width={1200}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className={
                      exp.imageFit === "contain"
                        ? "aspect-video w-full object-contain p-4 transition-transform duration-500 group-hover:scale-[1.04]"
                        : "aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    }
                  />
                </div>

                <h3 className="mt-4 text-[18px] font-medium text-[var(--p-fg)]">
                  {exp.title}
                </h3>
                <p className="mt-1.5 line-clamp-3 text-[14px] leading-[1.6] text-[var(--p-muted)]">
                  {exp.desc}
                </p>
              </div>

              <div className="mt-5 flex justify-start sm:justify-end">
                {exp.isPrivate || !exp.href ? (
                  <span className="inline-flex min-h-[44px] cursor-default items-center gap-1.5 rounded-full border border-[var(--p-border)] px-4 py-2 text-[13.5px] font-medium text-[var(--p-muted)]">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{exp.ctaLabel}</span>
                  </span>
                ) : exp.isExternal ? (
                  <a
                    href={exp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--p-border)] px-4 py-2 text-[13.5px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)] hover:bg-[var(--p-fg)] hover:text-[var(--p-bg)]"
                  >
                    <span>{exp.ctaLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={exp.href}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--p-border)] px-4 py-2 text-[13.5px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)] hover:bg-[var(--p-fg)] hover:text-[var(--p-bg)]"
                  >
                    <span>{exp.ctaLabel}</span>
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
