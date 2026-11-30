'use client';

import React, { useEffect, useRef } from 'react';
import { PROFILE } from '@/data/profile';
import { useAppSound } from '@/context/SoundProvider';
import { asksForStillness } from '@/components/iso/react/live';

interface SettleState {
  x: number;
  v: number;
}

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));

/**
 * Critically damped spring settle from anatomy (references/motion.md):
 * continuous velocity with zero overshoot, sub-stepped 4x per frame.
 */
function settle(state: SettleState, target: number, dt: number, seconds: number, calm: boolean) {
  if (calm) {
    state.x = target;
    state.v = 0;
    return false;
  }
  const w = 1 / seconds;
  const step = dt / 4;
  for (let i = 0; i < 4; i++) {
    state.v += (w * w * (target - state.x) - 2 * w * state.v) * step;
    state.x += state.v * step;
  }
  if (Math.abs(target - state.x) < 1e-4 && Math.abs(state.v) < 1e-4) {
    state.x = target;
    state.v = 0;
    return false;
  }
  return true;
}

/** GSAP power3.out-style smooth deceleration curve */
function easeOutCubic(t: number) {
  const u = clamp(t, 0, 1);
  return 1 - Math.pow(1 - u, 3);
}

/** Smoothstep window mapping progress [start..end] -> [0..1] */
function windowProgress(p: number, start: number, end: number) {
  return easeOutCubic((p - start) / (end - start));
}

export function AboutPillars() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const { playSound } = useAppSound();

  const words = PROFILE.manifesto.split(' ');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const springState: SettleState = { x: 0, v: 0 };
    let targetProgress = 0;
    let rafId = 0;
    let lastTime = 0;
    let isNearViewport = true;

    const computeScrollTarget = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startY = vh * 0.94;
      const endY = vh * (window.innerWidth < 640 ? 0.16 : 0.24);
      const raw = (startY - rect.top) / Math.max(1, startY - endY);

      // Ensure full reveal if user reaches near the bottom on short viewports
      const docBottom =
        document.documentElement.scrollHeight - (window.scrollY + vh);
      if (docBottom < 40 && rect.top < vh) {
        return 1;
      }
      return clamp(raw, 0, 1);
    };

    const applyVisuals = (p: number) => {
      const vw = window.innerWidth || 1280;
      // Responsive horizontal travel from left: subtle on 390px phone, cinematic on desktop
      const travel = Math.min(76, Math.max(26, vw * 0.055));

      // 1. Header block (eyebrow + heading + subheading) glides in from left
      const headerEl = headerRef.current;
      if (headerEl) {
        const hp = windowProgress(p, 0.0, 0.44);
        if (hp >= 0.999) {
          headerEl.style.opacity = '1';
          headerEl.style.transform = '';
          headerEl.style.willChange = 'auto';
        } else {
          const tx = -travel * (1 - hp);
          headerEl.style.opacity = hp.toFixed(3);
          headerEl.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
          headerEl.style.willChange = 'transform, opacity';
        }
      }

      // 2. Manifesto words illuminate progressively left-to-right
      const wordCount = wordRefs.current.length;
      for (let i = 0; i < wordCount; i++) {
        const span = wordRefs.current[i];
        if (!span) continue;
        const ws = 0.08 + (i / Math.max(1, wordCount)) * 0.36;
        const we = ws + 0.18;
        const wp = clamp((p - ws) / (we - ws), 0, 1);
        span.style.opacity = (0.28 + wp * 0.72).toFixed(3);
      }

      // 3. Three capability cards stagger smoothly from left to right
      const cardWindows: ReadonlyArray<[number, number]> = [
        [0.16, 0.66],
        [0.28, 0.78],
        [0.40, 0.90],
      ];

      for (let i = 0; i < cardRefs.current.length; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;
        const [cs, ce] = cardWindows[i] ?? [0.2, 0.8];
        const cp = windowProgress(p, cs, ce);

        if (cp >= 0.999) {
          card.style.opacity = '1';
          card.style.transform = '';
          card.style.willChange = 'auto';
        } else {
          const cardTravel = travel * (1.05 + i * 0.12);
          const tx = -cardTravel * (1 - cp);
          const scale = 0.985 + cp * 0.015;
          card.style.opacity = cp.toFixed(3);
          card.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`;
          card.style.willChange = 'transform, opacity';
        }
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60;
      lastTime = now;
      const calm = asksForStillness();

      // Critically damped settle (τ = 0.16s): GSAP-scrub weight with zero bounce
      const moving = settle(springState, targetProgress, dt, 0.16, calm);
      applyVisuals(springState.x);

      if (moving && isNearViewport) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTime = 0;
      }
    };

    const kick = () => {
      if (!isNearViewport) return;
      if (asksForStillness()) {
        springState.x = 1;
        springState.v = 0;
        applyVisuals(1);
        return;
      }
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScrollOrResize = () => {
      if (asksForStillness()) {
        targetProgress = 1;
        springState.x = 1;
        springState.v = 0;
        applyVisuals(1);
        return;
      }
      targetProgress = computeScrollTarget();
      kick();
    };

    // Initial sync so reloads or anchor jumps (#about) start cleanly
    if (asksForStillness()) {
      targetProgress = 1;
      springState.x = 1;
      applyVisuals(1);
    } else {
      targetProgress = computeScrollTarget();
      springState.x = targetProgress;
      applyVisuals(springState.x);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        isNearViewport = Boolean(latest?.isIntersecting);
        if (isNearViewport) {
          onScrollOrResize();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          lastTime = 0;
        }
      },
      { rootMargin: '160px 0px' }
    );
    observer.observe(section);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => onScrollOrResize();
    motionQuery.addEventListener('change', onMotionChange);

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-label="Core Capabilities"
      className="relative overflow-x-clip border-b border-zinc-200/80 py-16 sm:py-24 lg:py-28 dark:border-zinc-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div ref={headerRef}>
          {/* Eyebrow */}
          <div className="flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-[#FF5C1A]" />
            <span>01 / Core Capabilities</span>
          </div>

          {/* Left-to-Right Scroll-Scrubbed Heading + Contextual Subheading */}
          <h2 className="relative mt-3 max-w-3xl text-3xl font-bold leading-[1.15] tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl dark:text-white">
            {words.map((word, i) => (
              <span
                key={`${word}-${i}`}
                ref={(el) => {
                  wordRefs.current[i] = el;
                }}
                className="mr-[0.26em] inline-block"
              >
                {word}
              </span>
            ))}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
            {PROFILE.manifestoSub}
          </p>
        </div>

        {/* Three Clear Capability Cards — Staggered Left-to-Right Scroll Reveal */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROFILE.pillars.map((pillar, idx) => (
            <article
              key={pillar.index}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onPointerDown={() => playSound('tick')}
              className="group relative flex flex-col justify-between rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-editorial-light transition-[border-color,box-shadow,translate] duration-300 ease-out hover:-translate-y-1 hover:border-zinc-300 sm:p-7 md:[&:nth-child(3)]:col-span-2 lg:[&:nth-child(3)]:col-span-1 dark:border-zinc-800/90 dark:bg-zinc-900/60 dark:shadow-editorial-dark dark:hover:border-zinc-700"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-zinc-400 dark:text-zinc-500">
                    0{idx + 1}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125"
                    style={{ backgroundColor: pillar.accent }}
                  />
                </div>

                <h3 className="mt-4 text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {pillar.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {pillar.summary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                {pillar.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-zinc-200/80 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
