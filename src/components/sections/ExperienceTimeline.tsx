'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

export function ExperienceTimeline() {
  const { playSound } = useAppSound();
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardTiltRef = useRef<HTMLDivElement>(null);
  const ghost1Ref = useRef<HTMLDivElement>(null);
  const ghost2Ref = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);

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
        const py = (12 + rx.x * 1.1).toFixed(2);
        ghost1Ref.current.style.transform = `perspective(1300px) translate3d(${px}px, ${py}px, -28px) scale(0.968) rotateX(${(rx.x * 0.55).toFixed(2)}deg) rotateY(${(ry.x * 0.55).toFixed(2)}deg)`;
      }
      if (ghost2Ref.current) {
        const px = (-ry.x * 2.5).toFixed(2);
        const py = (24 + rx.x * 1.9).toFixed(2);
        ghost2Ref.current.style.transform = `perspective(1300px) translate3d(${px}px, ${py}px, -56px) scale(0.936) rotateX(${(rx.x * 0.3).toFixed(2)}deg) rotateY(${(ry.x * 0.3).toFixed(2)}deg)`;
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
      const nx = (e.clientX - rect.left) / rect.width; // 0..1
      const ny = (e.clientY - rect.top) / rect.height; // 0..1
      targetRy = (nx - 0.5) * 6.8;
      targetRx = -(ny - 0.5) * 5.2;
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

  const selectRole = (nextIdx: number) => {
    const count = CAREER_TIMELINE.length;
    const bounded = ((nextIdx % count) + count) % count;
    if (bounded === activeIdx) return;
    playSound('tick');
    setDirection(bounded > activeIdx ? 1 : -1);
    setActiveIdx(bounded);
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      selectRole(activeIdx + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      selectRole(activeIdx - 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 46) {
      selectRole(delta < 0 ? activeIdx + 1 : activeIdx - 1);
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
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              5+ years of full-time remote, hybrid, and on-site software engineering experience aligned directly with my LinkedIn profile.
            </p>
          </div>

          {/* Compact Desktop Step Controls */}
          <div className="hidden items-center gap-2 sm:flex">
            <span className="mr-1 font-mono text-xs text-zinc-400 dark:text-zinc-500">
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

        {/* Mobile / Tablet Horizontal Chrono-Chips (< lg) */}
        <div
          className="mt-8 flex gap-2 overflow-x-auto pb-2 lg:hidden"
          role="tablist"
          aria-label="Career timeline roles"
        >
          {CAREER_TIMELINE.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={item.company}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectRole(idx)}
                className={cn(
                  'relative shrink-0 rounded-2xl border px-3.5 py-2 text-left transition-colors',
                  isActive
                    ? 'border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400'
                )}
              >
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider opacity-80">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: item.accent }}
                  />
                  <span>{item.period.split('–')[0]?.trim()}</span>
                </div>
                <div className="mt-0.5 text-xs font-semibold">
                  {item.company.split(' ').slice(0, 2).join(' ')}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Split 3D Chrono-Rail (4 cols) + Depth-Stage Dossier (8 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 grid grid-cols-1 gap-8 lg:mt-12 lg:grid-cols-12 lg:items-start lg:gap-10"
        >
          {/* Left Column (Desktop): 3D Kinetic Chrono-Rail */}
          <div
            className="relative hidden lg:col-span-4 lg:block"
            role="tablist"
            aria-orientation="vertical"
            aria-label="Career chronology"
          >
            {/* Vertical Architectural Spine */}
            <div
              aria-hidden="true"
              className="absolute bottom-5 left-[1.125rem] top-5 w-[2px] bg-zinc-200/80 dark:bg-zinc-800"
            />

            <div className="space-y-2.5">
              {CAREER_TIMELINE.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={item.company}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectRole(idx)}
                    className={cn(
                      'group relative flex w-full items-start gap-4 rounded-2xl p-4 text-left transition-all duration-300',
                      isActive
                        ? 'text-zinc-950 dark:text-white'
                        : 'text-zinc-500 hover:bg-zinc-50/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900/50 dark:hover:text-zinc-200'
                    )}
                  >
                    {/* Active Spring Background Plate */}
                    {isActive && (
                      <motion.span
                        layoutId="chrono-rail-active"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-2xl border border-zinc-200/95 bg-white shadow-editorial-light dark:border-zinc-700/90 dark:bg-zinc-900/90 dark:shadow-editorial-dark"
                      />
                    )}

                    {/* Node Indicator */}
                    <span className="relative z-10 mt-1 flex h-5 w-5 shrink-0 items-center justify-center">
                      <span
                        className={cn(
                          'rounded-full transition-all duration-300',
                          isActive ? 'h-3 w-3 ring-4 ring-zinc-950/10 dark:ring-white/15' : 'h-2 w-2 opacity-60 group-hover:opacity-100'
                        )}
                        style={{ backgroundColor: item.accent }}
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] tracking-wide text-zinc-400 dark:text-zinc-500">
                        <span className={cn(isActive && 'font-semibold text-zinc-700 dark:text-zinc-300')}>
                          {item.period}
                        </span>
                        <span>0{idx + 1}</span>
                      </div>
                      <div className="mt-1 truncate text-sm font-bold tracking-tight">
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

          {/* Right Column: 3D Perspective Depth-Stage Dossier */}
          <div
            ref={stageRef}
            tabIndex={0}
            onKeyDown={handleStageKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            aria-label="Selected career role dossier — use arrow keys or swipe to switch roles"
            className="relative pb-7 outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C1A] focus-visible:ring-offset-4 focus-visible:ring-offset-white lg:col-span-8 dark:focus-visible:ring-offset-[#09090B]"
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

            {/* Interactive 3D Tilting Dossier Container */}
            <div
              ref={cardTiltRef}
              style={{
                transformStyle: 'preserve-3d',
                willChange: 'transform',
              }}
              className="relative overflow-hidden rounded-3xl border border-zinc-200/95 bg-white shadow-[0_24px_60px_-18px_rgba(9,9,11,0.12),0_4px_16px_-4px_rgba(9,9,11,0.05)] dark:border-zinc-800/95 dark:bg-[#111115] dark:shadow-[0_28px_70px_-18px_rgba(0,0,0,0.82),0_0_0_1px_rgba(255,255,255,0.05)]"
            >
              {/* Specular Cursor-Tracking Light Sheen */}
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 opacity-0"
              />

              {/* Top Role Accent Bar */}
              <div
                className="h-1.5 w-full transition-colors duration-300"
                style={{ backgroundColor: activeRole.accent }}
              />

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeRole.company}
                  initial={{
                    opacity: 0,
                    y: direction > 0 ? 22 : -22,
                    rotateX: direction > 0 ? -7 : 7,
                    scale: 0.975,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    rotateX: 0,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    y: direction > 0 ? -18 : 18,
                    rotateX: direction > 0 ? 6 : -6,
                    scale: 0.975,
                  }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-20 p-6 sm:p-8"
                >
                  {/* Dossier Top Meta */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800/80">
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
                          className="rounded-xl border border-zinc-200/80 bg-zinc-50 px-3 py-1.5 text-right dark:border-zinc-800 dark:bg-zinc-950"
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
                  <div className="mt-5">
                    <h3 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
                      {activeRole.role}{' '}
                      <span className="font-medium text-zinc-500 dark:text-zinc-400">
                        · {activeRole.company}
                      </span>
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {activeRole.headline}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {activeRole.description}
                    </p>
                  </div>

                  {/* Staggered Left-to-Right Highlights */}
                  <ul className="mt-5 space-y-2.5">
                    {activeRole.highlights.map((h, hIdx) => (
                      <motion.li
                        key={h}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.32,
                          delay: 0.06 + hIdx * 0.045,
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

                  {/* Tech Stack + Mobile Navigation Footer */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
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
        </motion.div>

        {/* Education Foundation Card (Always visible underneath) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45 }}
          className="mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200/80 bg-zinc-50/80 p-6 sm:flex-row sm:items-center sm:p-7 dark:border-zinc-800/80 dark:bg-zinc-900/40"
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
