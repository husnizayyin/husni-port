'use client';

import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, FileText } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import { PROFILE } from '@/data/profile';
import { SoundButton } from '@/components/ui/SoundButton';

const HERO_SOCIAL_ICONS: Record<
  (typeof PROFILE.socials)[number]['id'],
  React.ComponentType<{ className?: string }>
> = {
  linkedin: FaLinkedinIn,
  github: SiGithub,
  x: FaXTwitter,
};

function PortraitFrame() {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const rx = (-ny * 4).toFixed(2);
    const ry = (nx * 5).toFixed(2);
    el.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      className="relative mx-auto w-full max-w-[330px] overflow-hidden rounded-3xl border border-zinc-200/90 bg-zinc-50/75 shadow-editorial-light will-change-transform sm:max-w-[420px] dark:border-zinc-800/90 dark:bg-zinc-900/45 dark:shadow-editorial-dark"
    >
      {/* Technical Blueprint Grid & Subtle Corner Spec */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-light bg-[size:20px_20px] opacity-55 dark:bg-grid-dark"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(255,92,26,0.08),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(255,92,26,0.14),transparent_70%)]"
      />

      {/* Top Spec Hairline matching Fig 01 / Fig 03 hardware aesthetic */}
      <div className="relative flex items-center justify-between px-4 pt-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
        <span>FIG 00</span>
        <span>JKT · 6.20°S 106.84°E</span>
      </div>

      {/* Crisp Zero-WebGL Portrait Image */}
      <div className="relative mx-auto aspect-[4/5] w-full px-3 pt-1 sm:px-4">
        <img
          src="/husni-hero-cutout.png"
          alt="Husni Zayyin Ansori — Software Engineer"
          width={1200}
          height={1500}
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-contain object-bottom select-none"
        />
      </div>

      {/* Integrated Single-Line Editorial Status Bar */}
      <div className="relative flex items-center justify-between gap-3 border-t border-zinc-200/80 bg-white/90 px-4 py-3 font-mono text-[10.5px] text-zinc-600 backdrop-blur-md sm:text-[11px] dark:border-zinc-800/90 dark:bg-zinc-950/80 dark:text-zinc-400">
        <span className="flex min-w-0 items-center gap-2">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
          <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
            Archangel Digital (SG)
          </span>
        </span>
        <span className="shrink-0 text-zinc-500 dark:text-zinc-400">
          Next.js · Flutter
          <span className="hidden sm:inline"> · Laravel</span>
        </span>
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative overflow-hidden border-b border-zinc-200/80 pt-24 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 dark:border-zinc-900"
    >
      {/* Subtle Architectural Grid Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-light bg-[size:28px_28px] opacity-60 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,#000_35%,transparent_100%)] dark:bg-grid-dark"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main Editorial Split Grid */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column (7 cols): Editorial Positioning */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5C1A]" />
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {PROFILE.name}
              </span>
              <span className="text-zinc-300 dark:text-zinc-700">/</span>
              <span>{PROFILE.location}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-2xl text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-zinc-950 min-[400px]:text-4xl sm:text-5xl lg:text-[3.35rem] dark:text-white"
            >
              {PROFILE.heroHeadline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-[1.0625rem] dark:text-zinc-400"
            >
              {PROFILE.heroSubheadline}
            </motion.p>

            {/* Primary Actions & Socials */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <SoundButton
                href="#work"
                variant="primary"
                className="w-full sm:w-auto"
              >
                <span>Selected Work</span>
                <ArrowDownRight className="h-4 w-4" />
              </SoundButton>

              <SoundButton
                href={PROFILE.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                <FileText className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                <span>Curriculum Vitae</span>
              </SoundButton>

              <div className="flex w-full items-center justify-between rounded-2xl border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2 sm:ml-1 sm:w-auto sm:justify-start sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0 dark:border-zinc-800/80 dark:bg-zinc-900/50 sm:dark:bg-transparent">
                <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-zinc-500 sm:hidden dark:text-zinc-400">
                  Connect
                </span>
                <div className="flex items-center gap-2">
                  {PROFILE.socials.map((s) => {
                    const Icon = HERO_SOCIAL_ICONS[s.id];
                    return (
                      <motion.a
                        key={s.id}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${PROFILE.shortName} on ${s.label}`}
                        title={s.label}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 sm:h-10 sm:w-10 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
                      >
                        <Icon className="h-4 w-4" />
                      </motion.a>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column (5 cols): Technical-Editorial Portrait Frame (Zero WebGL) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <PortraitFrame />
          </motion.div>
        </div>

        {/* Bottom 3-Column Technical Ledger (No generic marketing metrics) */}
        <div className="mt-14 grid grid-cols-1 gap-6 border-t border-zinc-200/80 pt-8 sm:mt-16 sm:grid-cols-3 sm:gap-0 dark:border-zinc-800/90">
          {PROFILE.ledger.map((item, idx) => (
            <div
              key={item.label}
              className={
                idx !== 0
                  ? 'sm:border-l sm:border-zinc-200/80 sm:pl-7 sm:pr-4 dark:sm:border-zinc-800/90'
                  : 'sm:pr-4'
              }
            >
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
                {item.label}
              </div>
              <div className="mt-1.5 text-lg font-bold tracking-tight text-zinc-950 sm:text-xl dark:text-white">
                {item.value}
              </div>
              <div className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
