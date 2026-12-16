'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/context/ThemeProvider';
import { cn } from '@/lib/utils';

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
    body: 'From custom Shopify delivery & pickup apps (Cartivern) and Payload CMS v3 portals to offline-ready Flutter POS and mining HRIS.',
  },
  {
    title: 'Full-stack & mobile engineering',
    body: 'I own the entire lifecycle—UI craft, Next.js, Flutter, Laravel, PostgreSQL, and Cloudflare edge infrastructure—without agency handoff delays.',
  },
] as const;

export function HeroSection() {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  const [roleIdx, setRoleIdx] = useState(0);
  const [openAcc, setOpenAcc] = useState<number>(0);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  // Press-and-hold liquid fill button state
  const [holding, setHolding] = useState(false);
  const [fillPct, setFillPct] = useState(0);
  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  // Rotating vapor-in role title
  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % ROTATING_ROLES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  // Cursor-tracking eyes for center vector portrait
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

  // Multi-layered Weather Canvas (Rain in Dark Mode, Gentle Snow/Particles in Light Mode)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const count = theme === 'dark' ? 85 : 42;
    const drops = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: theme === 'dark' ? 12 + Math.random() * 18 : 2 + Math.random() * 2.5,
      speed: theme === 'dark' ? 9 + Math.random() * 7 : 0.6 + Math.random() * 1.1,
      drift: theme === 'dark' ? -1.4 : (Math.random() - 0.5) * 0.6,
      alpha: theme === 'dark' ? 0.08 + Math.random() * 0.16 : 0.18 + Math.random() * 0.25,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const d of drops) {
        if (theme === 'dark') {
          // Falling rain streaks
          ctx.strokeStyle = `rgba(250, 250, 250, ${d.alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + d.drift * 2, d.y + d.len);
          ctx.stroke();
        } else {
          // Gentle snow / ambient sky particles in light mode
          ctx.fillStyle = `rgba(115, 115, 115, ${d.alpha})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.len, 0, Math.PI * 2);
          ctx.fill();
        }

        d.x += d.drift;
        d.y += d.speed;
        if (d.y > canvas.height + 20) {
          d.y = -20;
          d.x = Math.random() * canvas.width;
        }
        if (d.x < -20) d.x = canvas.width + 20;
        if (d.x > canvas.width + 20) d.x = -20;
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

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
        const aboutEl = document.getElementById('about');
        aboutEl?.scrollIntoView({ behavior: 'smooth' });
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
      className="relative flex min-h-svh w-full items-center overflow-hidden bg-[var(--p-bg)] pt-28 pb-16"
    >
      {/* Background Weather Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      {/* Light Mode Breathing Sun & Drifting Cloud Atmosphere */}
      {theme === 'light' && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            className="animate-sun-breathe absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(253, 224, 71, 0.35) 0%, rgba(255,255,255,0) 70%)',
            }}
          />
          <div className="animate-cloud-drift absolute top-[18%] h-24 w-72 rounded-full bg-black/[0.03] blur-2xl" />
        </div>
      )}

      {/* 3-Column Poulo Hero Grid */}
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
              className="animate-vapor-in text-[clamp(34px,3.6vw,46px)] font-semibold leading-[1.04] tracking-[-0.04em] text-[var(--p-fg)]"
            >
              {ROTATING_ROLES[roleIdx]}
            </h1>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {/* Press-and-Hold Liquid Fill CTA */}
            <button
              type="button"
              onMouseDown={startHold}
              onMouseUp={stopHold}
              onMouseLeave={stopHold}
              onTouchStart={startHold}
              onTouchEnd={stopHold}
              className="relative overflow-hidden rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-5 py-2.5 text-[14px] font-medium text-[var(--p-fg)] select-none transition-transform active:scale-[0.98]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#18405f] transition-[height] duration-75"
                style={{ height: `${fillPct}%` }}
              />
              <span className="relative z-10">
                {holding ? 'Keep holding...' : 'About me'}
              </span>
            </button>

            {/* Shimmer Outline CTA */}
            <a
              href="#work"
              className="poulo-shimmer inline-flex items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-transparent px-5 py-2.5 text-[14px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40"
            >
              <span>See my work</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* CENTER COLUMN: Cursor-Tracking Monochrome Vector Portrait */}
        <div
          ref={portraitRef}
          className="mx-auto flex items-center justify-center"
        >
          <div className="relative flex h-[280px] w-[240px] items-center justify-center sm:h-[320px] sm:w-[270px]">
            <svg
              viewBox="0 0 260 310"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-full text-[var(--p-fg)]"
              role="img"
              aria-label="Stylized cursor-tracking portrait of Husni"
            >
              {/* Soft ambient backdrop aura */}
              <circle
                cx="130"
                cy="155"
                r="116"
                stroke="currentColor"
                strokeOpacity="0.08"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              {/* Shoulders / Hoodie */}
              <path
                d="M44 290 C50 236, 84 214, 130 214 C176 214, 210 236, 216 290"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M96 220 C108 242, 152 242, 164 220"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Neck */}
              <path
                d="M112 192 L112 216 M148 192 L148 216"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Head contour */}
              <path
                d="M78 122 C78 72, 182 72, 182 122 C182 168, 160 200, 130 200 C100 200, 78 168, 78 122 Z"
                fill="var(--p-bg)"
                stroke="currentColor"
                strokeWidth="2.4"
              />
              {/* Hairline & stylized hair */}
              <path
                d="M76 118 C72 80, 98 54, 132 54 C166 54, 190 78, 184 118 C174 96, 154 88, 130 88 C104 88, 86 98, 76 118 Z"
                fill="currentColor"
              />
              {/* Ears */}
              <path
                d="M77 128 C68 128, 68 150, 79 152"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M183 128 C192 128, 192 150, 181 152"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Eyebrows */}
              <path
                d="M96 122 Q108 117 119 121"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M141 121 Q152 117 164 122"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Minimalist Frames / Eye Sockets */}
              <rect
                x="93"
                y="128"
                width="30"
                height="22"
                rx="11"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeOpacity="0.85"
              />
              <rect
                x="137"
                y="128"
                width="30"
                height="22"
                rx="11"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeOpacity="0.85"
              />
              <path d="M123 138 L137 138" stroke="currentColor" strokeWidth="1.8" />
              {/* Cursor-Tracking Pupils */}
              <g
                style={{
                  transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`,
                  transition: 'transform 80ms linear',
                }}
              >
                <circle cx="108" cy="139" r="4.2" fill="currentColor" />
                <circle cx="152" cy="139" r="4.2" fill="currentColor" />
                <circle cx="109.5" cy="137.5" r="1.2" fill="var(--p-bg)" />
                <circle cx="153.5" cy="137.5" r="1.2" fill="var(--p-bg)" />
              </g>
              {/* Nose & Calm Smile */}
              <path
                d="M130 144 L127 160 L134 162"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M116 174 Q130 183 144 174"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* RIGHT COLUMN: 3-Item Expandable Poulo Accordion */}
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
    </section>
  );
}
