'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import { CAREER_TIMELINE } from '@/data/experience';
import { PROFILE } from '@/data/profile';
import { useAppSound } from '@/context/SoundProvider';
import { asksForStillness } from '@/components/iso/react/live';
import { cn } from '@/lib/utils';

interface SettleVal {
  x: number;
  v: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function settle(state: SettleVal, target: number, dt: number, seconds: number, calm: boolean) {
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

const MOBILE_YEAR_SHORT = ['Now', "'25", "'22", "'20", "'19"] as const;

export function ExperienceTimeline() {
  const { playSound } = useAppSound();
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const activeIdxRef = useRef<number>(0);

  const trackRef = useRef<HTMLDivElement>(null);
  const spineFillRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardTiltRef = useRef<HTMLDivElement>(null);
  const ghost1Ref = useRef<HTMLDivElement>(null);
  const ghost2Ref = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  // Sync sticky scroll track -> active role + vertical spine progress (Desktop >= 1024px)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const count = CAREER_TIMELINE.length;
    const progressState: SettleVal = { x: 0, v: 0 };
    let targetProgress = 0;
    let rafId = 0;
    let lastTime = 0;

    const renderSpine = (p: number) => {
      if (spineFillRef.current) {
        spineFillRef.current.style.transform = `scaleY(${clamp(p, 0, 1).toFixed(4)})`;
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60;
      lastTime = now;
      const moving = settle(progressState, targetProgress, dt, 0.1, asksForStillness());
      renderSpine(progressState.x);
      if (moving) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTime = 0;
      }
    };

    const handleScroll = () => {
      if (window.innerWidth < 1024) {
        targetProgress = activeIdxRef.current / Math.max(1, count - 1);
        renderSpine(targetProgress);
        return;
      }

      const rect = track.getBoundingClientRect();
      const stickyOffset = 96; // matches lg:top-24
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight + stickyOffset);
      const scrolled = clamp(stickyOffset - rect.top, 0, scrollable);
      const p = clamp(scrolled / scrollable, 0, 1);

      targetProgress = p;
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }

      const nextIdx = Math.min(count - 1, Math.floor(p * count));
      if (nextIdx !== activeIdxRef.current) {
        const prev = activeIdxRef.current;
        activeIdxRef.current = nextIdx;
        setDirection(nextIdx > prev ? 1 : -1);
        setActiveIdx(nextIdx);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Critically damped 3D pointer tilt & specular sheen (zero React re-renders per frame)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const rx: SettleVal = { x: 0, v: 0 };
    const ry: SettleVal = { x: 0, v: 0 };
    const sx: SettleVal = { x: 50, v: 0 };
    const sy: SettleVal = { x: 35, v: 0 };
    const sheenOpacity: SettleVal = { x: 0, v: 0 };

    let targetRx = 0;
    let targetRy = 0;
    let targetSx = 50;
    let targetSy = 35;
    let targetSheen = 0;
    let rafId = 0;
    let lastTime = 0;

    const renderTilt = () => {
      if (cardTiltRef.current) {
        cardTiltRef.current.style.transform = `perspective(1300px) rotateX(${rx.x.toFixed(2)}deg) rotateY(${ry.x.toFixed(2)}deg) translate3d(0, 0, 0)`;
      }
      if (ghost1Ref.current) {
        const px = (-ry.x * 1.4).toFixed(2);
        const py = (10 + rx.x * 1.0).toFixed(2);
        ghost1Ref.current.style.transform = `perspective(1300px) translate3d(${px}px, ${py}px, -26px) scale(0.97) rotateX(${(rx.x * 0.5).toFixed(2)}deg) rotateY(${(ry.x * 0.5).toFixed(2)}deg)`;
      }
      if (ghost2Ref.current) {
        const px = (-ry.x * 2.4).toFixed(2);
        const py = (20 + rx.x * 1.7).toFixed(2);
        ghost2Ref.current.style.transform = `perspective(1300px) translate3d(${px}px, ${py}px, -52px) scale(0.94) rotateX(${(rx.x * 0.25).toFixed(2)}deg) rotateY(${(ry.x * 0.25).toFixed(2)}deg)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.opacity = sheenOpacity.x.toFixed(3);
        sheenRef.current.style.background = `radial-gradient(520px circle at ${sx.x.toFixed(1)}% ${sy.x.toFixed(1)}%, rgba(255, 92, 26, 0.08), transparent 62%)`;
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60;
      lastTime = now;
      const calm = asksForStillness();

      const m1 = settle(rx, targetRx, dt, 0.14, calm);
      const m2 = settle(ry, targetRy, dt, 0.14, calm);
      const m3 = settle(sx, targetSx, dt, 0.12, calm);
      const m4 = settle(sy, targetSy, dt, 0.12, calm);
      const m5 = settle(sheenOpacity, targetSheen, dt, 0.16, calm);

      renderTilt();

      if (m1 || m2 || m3 || m4 || m5) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTime = 0;
      }
    };

    const kick = () => {
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || asksForStillness()) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      targetRy = (nx - 0.5) * 6.2;
      targetRx = -(ny - 0.5) * 4.8;
      targetSx = nx * 100;
      targetSy = ny * 100;
      targetSheen = 1;
      kick();
    };

    const onPointerLeave = () => {
      targetRx = 0;
      targetRy = 0;
      targetSheen = 0;
      kick();
    };

    renderTilt();
    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const selectRole = useCallback(
    (nextIdx: number) => {
      const count = CAREER_TIMELINE.length;
      const bounded = ((nextIdx % count) + count) % count;
      playSound('tick');

      if (typeof window !== 'undefined' && window.innerWidth >= 1024 && trackRef.current) {
        const track = trackRef.current;
        const stickyOffset = 96;
        const trackTopDoc = track.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight + stickyOffset);
        // Land squarely in the middle of that role's scroll segment
        const targetFraction = (bounded + 0.35) / count;
        const targetY = trackTopDoc - stickyOffset + scrollable * clamp(targetFraction, 0, 1);
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
      } else if (bounded !== activeIdxRef.current) {
        const prev = activeIdxRef.current;
        activeIdxRef.current = bounded;
        setDirection(bounded > prev ? 1 : -1);
        setActiveIdx(bounded);
      }
    },
    [playSound]
  );

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      selectRole(activeIdx + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      selectRole(activeIdx - 1);
    }
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) return;
    if (info.offset.x < -55 || info.velocity.x < -300) {
      selectRole(activeIdx + 1);
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      selectRole(activeIdx - 1);
    }
  };

  const activeRole = CAREER_TIMELINE[activeIdx]!;

  return (
    <section
      id="experience"
      aria-label="Work Experience and Education"
      className="relative overflow-x-clip border-b border-zinc-200/80 py-16 sm:py-24 lg:py-28 dark:border-zinc-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Desktop Sticky Scroll Track (240vh on lg+, natural height on mobile/tablet) */}
        <div ref={trackRef} className="relative lg:min-h-[240vh]">
          <div className="lg:sticky lg:top-24">
            {/* Section Header — Aligned flush with max-w-7xl */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-[#3FA98A]" />
                  <span>04 / Work Experience</span>
                </div>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl dark:text-white">
                  Professional career &amp; experience.
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                  5+ years of full-time remote, hybrid, and on-site software engineering experience aligned directly with my LinkedIn profile.
                </p>
              </div>

              {/* Compact Desktop Step Controls */}
              <div className="hidden items-center gap-2 sm:flex">
                <span className="mr-1 font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
                  0{activeIdx + 1} / 0{CAREER_TIMELINE.length}
                </span>
                <button
                  type="button"
                  aria-label="Previous role"
                  onClick={() => selectRole(activeIdx - 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next role"
                  onClick={() => selectRole(activeIdx + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mobile / Tablet 5-Stop Interactive Timeline Rail (< lg) */}
            <div className="mt-7 lg:hidden">
              {/* Top Thumb Controls + Active Counter */}
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Tap stop or swipe card
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 font-mono text-[11px] font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
                    0{activeIdx + 1} / 0{CAREER_TIMELINE.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Previous role"
                    onClick={() => selectRole(activeIdx - 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next role"
                    onClick={() => selectRole(activeIdx + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Full-Width 5-Stop Visual Progress Rail */}
              <div
                className="relative mt-3.5 rounded-2xl border border-zinc-200/85 bg-zinc-50/80 px-4 py-3.5 dark:border-zinc-800/85 dark:bg-zinc-900/55"
                role="tablist"
                aria-label="Career timeline stops"
              >
                {/* Horizontal Track Spine */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-8 right-8 top-[24px] h-[2px] rounded-full bg-zinc-200 dark:bg-zinc-800"
                />
                {/* Animated Progress Fill */}
                <motion.div
                  aria-hidden="true"
                  animate={{
                    scaleX: activeIdx / Math.max(1, CAREER_TIMELINE.length - 1),
                  }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  style={{ transformOrigin: 'left' }}
                  className="pointer-events-none absolute left-8 right-8 top-[24px] h-[2px] rounded-full bg-gradient-to-r from-[#FF5C1A] via-[#7B6CF6] to-[#3FA98A]"
                />

                <div className="relative z-10 grid grid-cols-5">
                  {CAREER_TIMELINE.map((item, idx) => {
                    const isActive = idx === activeIdx;
                    const isPassed = idx < activeIdx;
                    return (
                      <button
                        key={item.company}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`${item.role} at ${item.company}`}
                        onClick={() => selectRole(idx)}
                        className="group flex flex-col items-center gap-1.5 focus:outline-none"
                      >
                        <span className="flex h-5 w-5 items-center justify-center">
                          <span
                            className={cn(
                              'rounded-full border-2 border-zinc-50 transition-all duration-300 dark:border-zinc-900',
                              isActive
                                ? 'h-3.5 w-3.5 ring-4 ring-zinc-950/15 dark:ring-white/20'
                                : isPassed
                                  ? 'h-2.5 w-2.5 opacity-95'
                                  : 'h-2.5 w-2.5 opacity-50'
                            )}
                            style={{ backgroundColor: item.accent }}
                          />
                        </span>
                        <span
                          className={cn(
                            'font-mono text-[10.5px] font-semibold transition-colors',
                            isActive
                              ? 'text-zinc-950 dark:text-white'
                              : 'text-zinc-400 dark:text-zinc-500'
                          )}
                        >
                          {MOBILE_YEAR_SHORT[idx]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Main Split 3D Chrono-Rail (4 cols) + Depth-Stage Dossier (8 cols), Equal Height */}
            <div className="mt-6 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
              {/* Left Column (Desktop): Balanced-Height Kinetic Chrono-Rail with Exact Centered Dots */}
              <div
                className="relative hidden lg:col-span-4 lg:flex lg:flex-col lg:justify-between lg:pb-6"
                role="tablist"
                aria-orientation="vertical"
                aria-label="Career chronology"
              >
                <div className="relative flex flex-1 flex-col justify-between gap-2">
                  {/* Background Spine — exact center at x = 26px (pl-4 [16px] + half of w-5 [10px]) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-10 left-[25px] top-10 w-[2px] rounded-full bg-zinc-200/85 dark:bg-zinc-800"
                  />
                  {/* Live Scroll Progress Spine */}
                  <div
                    ref={spineFillRef}
                    aria-hidden="true"
                    style={{ transformOrigin: 'top', transform: 'scaleY(0)' }}
                    className="pointer-events-none absolute bottom-10 left-[25px] top-10 w-[2px] rounded-full bg-gradient-to-b from-[#FF5C1A] via-[#7B6CF6] to-[#3FA98A]"
                  />

                  {CAREER_TIMELINE.map((item, idx) => {
                    const isActive = idx === activeIdx;
                    const isPassed = idx < activeIdx;
                    return (
                      <button
                        key={item.company}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => selectRole(idx)}
                        className={cn(
                          'group relative flex w-full flex-1 items-center gap-4 rounded-2xl py-3.5 pl-4 pr-4 text-left transition-colors duration-200',
                          isActive
                            ? 'text-zinc-950 dark:text-white'
                            : 'text-zinc-500 hover:bg-zinc-50/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900/50 dark:hover:text-zinc-200'
                        )}
                      >
                        {/* Active Spring Plate */}
                        {isActive && (
                          <motion.span
                            layoutId="chrono-rail-active"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 -z-10 rounded-2xl border border-zinc-200/95 bg-white shadow-editorial-light dark:border-zinc-700/90 dark:bg-zinc-900/90 dark:shadow-editorial-dark"
                          />
                        )}

                        {/* Node Dot — Centered precisely on x = 26px */}
                        <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center">
                          <span
                            className={cn(
                              'rounded-full border-2 border-white transition-all duration-300 dark:border-[#09090B]',
                              isActive
                                ? 'h-3.5 w-3.5 ring-4 ring-zinc-950/10 dark:ring-white/15'
                                : isPassed
                                  ? 'h-2.5 w-2.5 opacity-95'
                                  : 'h-2.5 w-2.5 opacity-55 group-hover:opacity-100'
                            )}
                            style={{ backgroundColor: item.accent }}
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] tracking-wide text-zinc-400 dark:text-zinc-500">
                            <span
                              className={cn(
                                isActive && 'font-semibold text-zinc-700 dark:text-zinc-300'
                              )}
                            >
                              {item.period}
                            </span>
                            <span>0{idx + 1}</span>
                          </div>
                          <div className="mt-0.5 truncate text-sm font-bold tracking-tight">
                            {item.company}
                          </div>
                          <div className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {item.role}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Proportional 3D Perspective Depth-Stage Dossier */}
              <div
                ref={stageRef}
                tabIndex={0}
                onKeyDown={handleStageKeyDown}
                aria-label="Selected career role dossier — scroll, use arrow keys, or swipe to switch roles"
                className="relative flex flex-col pb-6 outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C1A] focus-visible:ring-offset-4 focus-visible:ring-offset-white lg:col-span-8 dark:focus-visible:ring-offset-[#09090B]"
              >
                {/* 3D Ghost Depth Plate 2 (Deepest Back Plane) */}
                <div
                  ref={ghost2Ref}
                  aria-hidden="true"
                  style={{ transformOrigin: '50% 50%' }}
                  className="pointer-events-none absolute inset-x-4 bottom-0 top-2 -z-20 rounded-3xl border border-zinc-200/70 bg-zinc-100/75 dark:border-zinc-800/60 dark:bg-zinc-900/45"
                />

                {/* 3D Ghost Depth Plate 1 (Mid Depth Plane) */}
                <div
                  ref={ghost1Ref}
                  aria-hidden="true"
                  style={{ transformOrigin: '50% 50%' }}
                  className="pointer-events-none absolute inset-x-2 bottom-2 top-1 -z-10 rounded-3xl border border-zinc-200/90 bg-zinc-50/90 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/75"
                />

                {/* Interactive 3D Tilting Dossier Container (Uniform Proportional Height) */}
                <div
                  ref={cardTiltRef}
                  style={{
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                  }}
                  className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-zinc-200/95 bg-white shadow-[0_24px_60px_-18px_rgba(9,9,11,0.12),0_4px_16px_-4px_rgba(9,9,11,0.05)] lg:min-h-[470px] dark:border-zinc-800/95 dark:bg-[#111115] dark:shadow-[0_28px_70px_-18px_rgba(0,0,0,0.82),0_0_0_1px_rgba(255,255,255,0.05)]"
                >
                  {/* Specular Cursor-Tracking Light Sheen */}
                  <div
                    ref={sheenRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 opacity-0"
                  />

                  {/* Top Role Accent Bar */}
                  <div
                    className="h-1.5 w-full shrink-0 transition-colors duration-300"
                    style={{ backgroundColor: activeRole.accent }}
                  />

                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeRole.company}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.22}
                      dragDirectionLock
                      onDragEnd={handleDragEnd}
                      whileDrag={{ scale: 0.985, cursor: 'grabbing' }}
                      initial={{
                        opacity: 0,
                        x: direction > 0 ? 28 : -28,
                        rotateY: direction > 0 ? -5 : 5,
                        scale: 0.98,
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        rotateY: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        x: direction > 0 ? -24 : 24,
                        rotateY: direction > 0 ? 4 : -4,
                        scale: 0.98,
                      }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      style={{ touchAction: 'pan-y' }}
                      className="relative z-20 flex flex-1 flex-col justify-between p-5 sm:p-7"
                    >
                      <div>
                        {/* Dossier Top Meta */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3.5 dark:border-zinc-800/80">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            <span
                              className="font-mono font-bold"
                              style={{ color: activeRole.accent }}
                            >
                              0{activeIdx + 1}
                            </span>
                            <span className="text-zinc-300 dark:text-zinc-700">·</span>
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {activeRole.period}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {activeRole.location}
                            </span>
                            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                              {activeRole.workMode}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {activeRole.metrics.map((m) => (
                              <div
                                key={m.label}
                                className="rounded-xl border border-zinc-200/80 bg-zinc-50 px-3 py-1 text-right dark:border-zinc-800 dark:bg-zinc-950"
                              >
                                <div className="text-xs font-bold text-zinc-950 dark:text-white">
                                  {m.value}
                                </div>
                                <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                  {m.label}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Role Title & Headline */}
                        <div className="mt-4">
                          <h3 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
                            {activeRole.role}{' '}
                            <span className="font-medium text-zinc-500 dark:text-zinc-400">
                              · {activeRole.company}
                            </span>
                          </h3>
                          <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            {activeRole.headline}
                          </p>
                          <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {activeRole.description}
                          </p>
                        </div>

                        {/* Staggered Left-to-Right Highlights */}
                        <ul className="mt-4 space-y-2">
                          {activeRole.highlights.map((h, hIdx) => (
                            <motion.li
                              key={h}
                              initial={{ opacity: 0, x: -12 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.28,
                                delay: 0.05 + hIdx * 0.04,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
                            >
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0"
                                style={{ color: activeRole.accent }}
                              />
                              <span>{h}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>

                      {/* Tech Stack + Mobile Navigation Footer (Pinned to bottom) */}
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-4 dark:border-zinc-800/80">
                        <div className="flex flex-wrap gap-1.5">
                          {activeRole.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5 sm:hidden">
                          <button
                            type="button"
                            aria-label="Previous role"
                            onClick={() => selectRole(activeIdx - 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <span className="font-mono text-[11px] text-zinc-500">
                            0{activeIdx + 1}/0{CAREER_TIMELINE.length}
                          </span>
                          <button
                            type="button"
                            aria-label="Next role"
                            onClick={() => selectRole(activeIdx + 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Education Foundation Card (Always visible cleanly below the sticky track) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45 }}
          className="mt-10 flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200/80 bg-zinc-50/80 p-6 sm:flex-row sm:items-center sm:p-7 dark:border-zinc-800/80 dark:bg-zinc-900/40"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Education
              </div>
              <h3 className="mt-0.5 text-lg font-bold text-zinc-950 sm:text-xl dark:text-white">
                {PROFILE.education.degree} · {PROFILE.education.university}
              </h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {PROFILE.education.thesis}
              </p>
            </div>
          </div>
          <div className="shrink-0 rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 text-left sm:text-right dark:border-zinc-800 dark:bg-zinc-950">
            <div className="text-lg font-bold text-zinc-950 dark:text-white">
              GPA {PROFILE.education.gpa}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Informatics Engineering
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
