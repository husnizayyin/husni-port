'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CloudRain, Pause, Play, Snowflake, Sun, Wind } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/context/ThemeProvider';
import {
  HeroWeatherThree,
  type WeatherScene,
} from '@/components/three/HeroWeatherThree';
import { cn } from '@/lib/utils';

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

  // Press-and-hold liquid fill button state
  const [holding, setHolding] = useState(false);
  const [fillPct, setFillPct] = useState(0);
  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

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

  // Press-and-hold liquid fill handler
  const startHold = () => {
    setHolding(true);
    holdStartRef.current = performance.now();
    const duration = 900;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - holdStartRef.current) / duration) * 100);
      setFillPct(pct);
      if (pct >= 100) {
        setHolding(false);
        setFillPct(0);
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      holdRafRef.current = requestAnimationFrame(tick);
    };

    holdRafRef.current = requestAnimationFrame(tick);
  };

  const stopHold = () => {
    setHolding(false);
    if (holdRafRef.current) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setFillPct(0);
  };

  return (
    <section
      id="home"
      aria-label="Hero Introduction"
      onClick={(e) => {
        if (e.target === e.currentTarget) cycleWeather();
      }}
      className="relative flex min-h-svh w-full items-center overflow-hidden bg-[var(--p-bg)] pt-28 pb-16"
    >
      {/* 4-Mode Three.js + Interactive Physics Weather Background */}
      <HeroWeatherThree scene={currentWeather} theme={theme} />

      {/* 3-Column Hero Grid */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-10">
        {/* LEFT COLUMN: Rotating Vapor H1 + Press-and-Hold Liquid Button + Primary CTA */}
        <div className="flex flex-col items-start">
          <div className="mb-3 flex items-center gap-3 font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
            <span>Jakarta &amp; Singapore · 5+ yrs</span>
            <button
              type="button"
              onClick={() => setRolePaused((p) => !p)}
              aria-label={rolePaused ? 'Resume role rotation' : 'Pause role rotation'}
              aria-pressed={rolePaused}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
            >
              {rolePaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
          </div>

          <div className="min-h-[92px] sm:min-h-[104px]">
            <h1
              key={ROTATING_ROLES[roleIdx]}
              className="text-[clamp(34px,3.6vw,46px)] font-semibold leading-[1.04] tracking-[-0.04em] text-[var(--p-fg)]"
            >
              {ROTATING_ROLES[roleIdx].split(' ').map((word, wIdx) => (
                <span key={`${word}-${wIdx}`} className="mr-[0.26em] inline-block whitespace-nowrap">
                  {word.split('').map((ch, cIdx) => {
                    const idx = wIdx * 7 + cIdx;
                    const drift = ((idx % 5) - 2) * 0.04;
                    return (
                      <span
                        key={`${ch}-${cIdx}`}
                        className="animate-vapor-in inline-block"
                        style={{
                          ['--vapor-x' as string]: `${drift}em`,
                          animationDelay: `${idx * 26}ms`,
                        }}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h1>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {/* Press-and-Hold Liquid Fill CTA (with keyboard Enter/Space activation) */}
            <button
              type="button"
              onMouseDown={startHold}
              onMouseUp={stopHold}
              onMouseLeave={stopHold}
              onTouchStart={startHold}
              onTouchEnd={stopHold}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="relative inline-grid h-11 min-h-[44px] touch-none place-items-center overflow-hidden rounded-full border border-[var(--p-border)] bg-[var(--p-bg)] px-5 text-[14px] font-medium text-[var(--p-fg)] select-none transition-transform active:scale-[0.98]"
            >
              {/* Clip wrapper */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ clipPath: 'inset(0px round 9999px)' }}
              >
                <span
                  className="absolute inset-0 transition-[transform] duration-75"
                  style={{
                    transform: `translateY(${115 - fillPct * 1.15}%)`,
                    backgroundColor: theme === 'dark' ? '#18405f' : '#b2dffa',
                    color: theme === 'dark' ? '#18405f' : '#b2dffa',
                  }}
                >
                  <svg
                    viewBox="0 0 240 24"
                    preserveAspectRatio="none"
                    className="animate-liquid-wave absolute -top-5 left-0 h-6 w-[200%]"
                  >
                    <path
                      d="M0 12C20 2 40 2 60 12s40 10 60 0 40-10 60 0 40 10 60 0v12H0Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              </span>
              <span className="relative z-10">
                {holding ? 'Keep holding' : 'About me'}
              </span>
            </button>

            {/* Primary Solid CTA */}
            <a
              href="#work"
              className="group inline-flex h-11 min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[var(--p-fg)] px-5 text-[14px] font-medium text-[var(--p-bg)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>See my work</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
        <div className="flex flex-col divide-y divide-[var(--p-border)] border-y border-[var(--p-border)]">
          {HERO_ACCORDION.map((item, idx) => {
            const isOpen = openAcc === idx;
            return (
              <div key={item.title} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenAcc(idx)}
                  aria-expanded={isOpen}
                  className={cn(
                    'flex w-full items-center justify-between text-left text-[18px] font-normal leading-[1.55] transition-colors',
                    isOpen ? 'text-[var(--p-fg)]' : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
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
