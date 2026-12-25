'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { CloudRain, Download, Pause, Play, Snowflake, Sun, Wind } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/context/ThemeProvider';
import { PROFILE } from '@/data/profile';
import type { WeatherScene } from '@/components/three/HeroWeatherThree';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';

const HeroWeatherThree = dynamic(
  () =>
    import('@/components/three/HeroWeatherThree').then(
      (mod) => mod.HeroWeatherThree
    ),
  { ssr: false }
);

const WEATHER_ORDER: WeatherScene[] = ['aurora', 'rain', 'snow', 'godrays'];

const WEATHER_META: Record<
  WeatherScene,
  { label: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  aurora: { label: 'Aurora', Icon: Wind },
  rain: { label: 'Rain', Icon: CloudRain },
  snow: { label: 'Snow', Icon: Snowflake },
  godrays: { label: 'God Rays', Icon: Sun },
};

const ROTATING_ROLES = [
  'Senior Full-Stack Engineer',
  'Next.js & Payload Architect',
  'Custom Shopify Builder',
  'Flutter & Mobile Engineer',
] as const;

const HERO_ACCORDION = [
  {
    title: 'Hi, I’m Husni',
    body: 'I’m a Jakarta-based Senior Software Engineer with 5+ years shipping production platforms for remote product teams across Singapore and Indonesia.',
  },
  {
    title: 'I architect and build real systems',
    body: 'I build software designed to hold up in real-world operations, spanning custom e-commerce tools, multi-tenant portals, POS, and HRIS.',
  },
  {
    title: 'Full-stack & mobile engineering',
    body: 'I own the entire lifecycle (UI craft, Next.js, Flutter, Laravel, PostgreSQL, and Cloudflare edge infrastructure) without agency handoff delays.',
  },
] as const;

export function HeroSection() {
  const { theme } = useTheme();
  const portraitRef = useRef<HTMLDivElement>(null);

  const [weatherIdx, setWeatherIdx] = useState(0);
  const [roleIdx, setRoleIdx] = useState(0);
  const [rolePaused, setRolePaused] = useState(false);
  const [openAcc, setOpenAcc] = useState<number>(0);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  const currentWeather = WEATHER_ORDER[weatherIdx];
  const WeatherIcon = WEATHER_META[currentWeather].Icon;

  const cycleWeather = () => {
    setWeatherIdx((prev) => (prev + 1) % WEATHER_ORDER.length);
  };

  // Rotating vapor-in role title (respects prefers-reduced-motion and pause control)
  useEffect(() => {
    if (rolePaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % ROTATING_ROLES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [rolePaused]);

  // Cursor-tracking parallax for center avatar
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!portraitRef.current) return;
      const rect = portraitRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(1, Math.hypot(dx, dy) / 360);
      setEyeOffset({
        x: Math.cos(angle) * dist * 5.5,
        y: Math.sin(angle) * dist * 4.0,
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <section
      id="home"
      aria-label="Hero Introduction"
      onClick={(e) => {
        if (e.target === e.currentTarget) cycleWeather();
      }}
      className="relative flex w-full items-center overflow-hidden bg-[var(--p-bg)] pt-24 pb-20 lg:min-h-svh lg:pt-28 lg:pb-16"
    >
      {/* 4-Mode Three.js + Interactive Physics Weather Background */}
      <HeroWeatherThree scene={currentWeather} theme={theme} />

      {/* Dark-mode contrast scrim so hero typography stays >= 4.5:1 over bright aurora */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] hidden dark:block dark:bg-[radial-gradient(ellipse_at_top,rgba(10,10,10,0.72)_0%,rgba(10,10,10,0.52)_55%,rgba(10,10,10,0.78)_100%)]"
      />

      {/* Responsive Hero Grid (1-col mobile, 2-col tablet, 3-col desktop) */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 md:grid-cols-2 md:gap-10 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        {/* LEFT COLUMN: Rotating Role + Primary CTA */}
        <div className="flex flex-col items-start">
          <div className="mb-3 flex items-center gap-3 font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)] dark:text-neutral-300">
            <span>Jakarta &amp; Singapore · 5+ yrs</span>
            <button
              type="button"
              onClick={() => setRolePaused((p) => !p)}
              aria-label={rolePaused ? 'Resume role rotation' : 'Pause role rotation'}
              aria-pressed={rolePaused}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
            >
              {rolePaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
          </div>

          <h1 className="text-[clamp(32px,3.8vw,48px)] font-semibold leading-[1.06] tracking-[-0.04em] text-[var(--p-fg)]">
            Husni Zayyin Ansori
          </h1>

          <div className="mt-2.5 min-h-[30px] sm:min-h-[38px]">
            <p
              key={ROTATING_ROLES[roleIdx]}
              className="text-[clamp(18px,2vw,23px)] font-medium leading-[1.25] tracking-[-0.02em] text-[var(--brand-text)]"
            >
              {ROTATING_ROLES[roleIdx]}
            </p>
          </div>

          <p className="mt-3 max-w-md text-[14.5px] leading-[1.6] text-[var(--p-muted)] dark:text-neutral-200">
            Senior Full-Stack Software Engineer architecting scalable Next.js, Payload CMS v3, Flutter, and custom Shopify systems for Singapore and global teams.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {/* Primary Direct-Click CTA */}
            <a
              href="#work"
              className="inline-flex h-11 min-h-[44px] items-center justify-center rounded-full bg-[var(--p-fg)] px-5 text-[14px] font-medium text-[var(--p-bg)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>View case studies</span>
            </a>

            {/* Secondary Direct-Click CTA */}
            <a
              href={PROFILE.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('cv_download', {
                  location: 'hero',
                  file_name: 'CV-Husni-Zayyin-Ansori.pdf',
                })
              }
              className="inline-flex h-11 min-h-[44px] items-center justify-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-5 text-[14px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40 hover:bg-[var(--p-surface)]"
            >
              <Download className="h-4 w-4" />
              <span>Download CV</span>
            </a>
          </div>
        </div>

        {/* CENTER COLUMN: Custom Animated Blinking Avatar with Subtle Cursor Parallax */}
        <div
          ref={portraitRef}
          className="mx-auto flex items-center justify-center"
        >
          <div
            className="relative flex h-[280px] w-[280px] items-center justify-center sm:h-[340px] sm:w-[340px]"
            style={{
              transform: `translate3d(${eyeOffset.x * 1.1}px, ${eyeOffset.y * 1.1}px, 0)`,
              transition: 'transform 120ms ease-out',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/studio/avatar_husni_blink.svg"
              alt="Husni Zayyin Ansori animated avatar"
              width={340}
              height={340}
              fetchPriority="high"
              className="h-full w-full select-none object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.35)]"
            />
          </div>
        </div>

        {/* RIGHT COLUMN: 3-Item Expandable Accordion */}
        <div className="flex flex-col divide-y divide-[var(--p-border)] border-y border-[var(--p-border)] md:col-span-2 lg:col-span-1">
          {HERO_ACCORDION.map((item, idx) => {
            const isOpen = openAcc === idx;
            return (
              <div key={item.title} className="py-1.5">
                <button
                  type="button"
                  onClick={() => setOpenAcc(idx)}
                  aria-expanded={isOpen}
                  className={cn(
                    'flex min-h-[44px] w-full items-center justify-between py-2 text-left text-[17px] font-normal leading-[1.45] transition-colors sm:text-[18px]',
                    isOpen ? 'text-[var(--p-fg)]' : 'text-[var(--p-muted)] hover:text-[var(--p-fg)] dark:text-neutral-300'
                  )}
                >
                  <span>{item.title}</span>
                  <span className="font-mono text-[12px] opacity-60" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-2 text-[14.5px] leading-[1.6] text-[var(--p-muted)]">
                        {item.body}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle Bottom-Center Weather Mode Switcher Pill */}
      <button
        type="button"
        onClick={cycleWeather}
        className="absolute bottom-6 left-1/2 z-20 inline-flex min-h-[44px] -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2 font-mono text-[11px] tracking-normal text-[var(--p-muted)] shadow-sm transition-colors hover:text-[var(--p-fg)]"
        title="Click to switch Hero atmosphere"
      >
        <WeatherIcon className="h-3.5 w-3.5 text-[var(--brand-text)]" />
        <span>{WEATHER_META[currentWeather].label}</span>
        <span className="opacity-40">·</span>
        <span className="opacity-70">Switch sky</span>
      </button>
    </section>
  );
}
