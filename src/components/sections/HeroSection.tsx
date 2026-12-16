'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CloudRain, Snowflake, Sparkles, Sun } from 'lucide-react';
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
  aurora: { label: 'Aurora', Icon: Sparkles },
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
    body: 'I own the entire lifecycle—UI craft, Next.js, Flutter, Laravel, PostgreSQL, and Cloudflare edge infrastructure—without agency handoff delays.',
  },
] as const;

export function HeroSection() {
  const { theme } = useTheme();
  const portraitRef = useRef<HTMLDivElement>(null);

  const [weatherIdx, setWeatherIdx] = useState(0);
  const [roleIdx, setRoleIdx] = useState(0);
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

  // Rotating vapor-in role title
  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % ROTATING_ROLES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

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
        {/* LEFT COLUMN: Rotating Vapor H1 + Press-and-Hold Liquid Button + Shimmer Outline CTA */}
        <div className="flex flex-col items-start">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-3 py-1 font-mono text-[11px] tracking-normal text-[var(--p-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#adfa1d]" />
            <span>JAKARTA &amp; SINGAPORE · 5+ YRS</span>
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
            {/* Press-and-Hold Liquid Fill CTA with Animated SVG Wave Meniscus */}
            <button
              type="button"
              onMouseDown={startHold}
              onMouseUp={stopHold}
              onMouseLeave={stopHold}
              onTouchStart={startHold}
              onTouchEnd={stopHold}
              className="relative inline-grid h-11 touch-none place-items-center overflow-hidden rounded-full border border-[var(--p-border)] bg-[var(--p-bg)] px-5 text-[14px] font-medium text-[var(--p-fg)] select-none transition-transform active:scale-[0.98]"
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

            {/* 4-Layer Metallic Chrome Rim + Specular Glass Sheen + Inset-Bevel CTA */}
            <a
              href="#work"
              className="group relative isolate inline-flex h-11 items-center justify-center overflow-hidden rounded-full px-5 text-[14px] font-medium text-[var(--p-fg)] select-none shadow-[0_8px_22px_rgba(0,0,0,0.16)]"
            >
              {/* Layer 1: Chrome metallic gradient border */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-[-18%] z-0 w-[136%] rounded-[inherit]"
                style={{
                  background:
                    'linear-gradient(105deg, #111 0%, #737373 14%, #fafafa 26%, #525252 38%, #0a0a0a 50%, #a3a3a3 64%, #fff 75%, #404040 87%, #111 100%)',
                }}
              />
              {/* Layer 2: Sweeping specular glass sheen */}
              <span
                aria-hidden="true"
                className="animate-sheen-sweep pointer-events-none absolute inset-y-0 left-[-20%] z-[1] w-[48%] opacity-55 blur-[3px] mix-blend-screen"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.55) 48%, transparent)',
                }}
              />
              {/* Layer 3: Inner surface mask (creates 2px chrome rim) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2px] z-[2] rounded-[inherit] bg-[var(--p-bg)] transition-colors duration-300 group-hover:bg-[var(--p-surface)]"
              />
              {/* Layer 4: Inner glass specular bevel highlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2px] z-[3] rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(0,0,0,0.16)]"
              />
              {/* Layer 5: Label */}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <span>See my work</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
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
                  <span className="font-mono text-[12px] opacity-60">
                    {isOpen ? '—' : '+'}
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
        className="ui-glass absolute bottom-6 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-normal text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
        title="Click to switch Hero atmosphere"
      >
        <WeatherIcon className="h-3.5 w-3.5 text-[#adfa1d]" />
        <span>{WEATHER_META[currentWeather].label}</span>
        <span className="opacity-40">·</span>
        <span className="opacity-70">Switch sky</span>
      </button>
    </section>
  );
}
