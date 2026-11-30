'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FaGooglePlay } from 'react-icons/fa6';
import { CASE_STUDIES } from '@/data/experience';
import { useAppSound } from '@/context/SoundProvider';
import { asksForStillness } from '@/components/iso/react/live';
import { cn } from '@/lib/utils';

interface SettleValue {
  x: number;
  v: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function settle(state: SettleValue, target: number, dt: number, seconds: number, calm: boolean) {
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

export function CaseStudies() {
  const { playSound } = useAppSound();
  const sectionRef = useRef<HTMLElement>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const overlayRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const count = CASE_STUDIES.length;
    const depthStates: SettleValue[] = Array.from({ length: count }, () => ({ x: 0, v: 0 }));
    const depthTargets: number[] = Array.from({ length: count }, () => 0);

    let rafId = 0;
    let lastTime = 0;
    let inViewport = true;

    const getStickyTopPx = (idx: number) => {
      const vw = window.innerWidth;
      const base = vw < 640 ? 86 : vw < 1024 ? 100 : 110;
      const step = vw < 640 ? 13 : 18;
      return base + idx * step;
    };

    // Equalize card heights across all 4 cards so buried cards never protrude at the bottom
    const syncUniformCardHeights = () => {
      const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
      if (!cards.length) return;
      cards.forEach((c) => {
        c.style.minHeight = '';
      });
      const vh = window.innerHeight || 800;
      const maxAllowed = Math.max(vh - getStickyTopPx(count - 1) - 16, 680);
      let tallest = 0;
      for (const c of cards) {
        tallest = Math.max(tallest, c.offsetHeight);
      }
      if (tallest > 0 && tallest <= maxAllowed) {
        const targetMin = `${tallest}px`;
        cards.forEach((c) => {
          c.style.minHeight = targetMin;
        });
      }
    };

    const measureTargets = () => {
      const vh = window.innerHeight || 800;
      let frontIndex = 0;

      for (let i = 0; i < count; i++) {
        const slot = slotRefs.current[i];
        if (!slot) continue;
        const rect = slot.getBoundingClientRect();
        const stickyTop = getStickyTopPx(i);

        if (rect.top <= stickyTop + 44) {
          frontIndex = i;
        }

        // Buried depth: 0 when this card is in front, +1 for each subsequent card stacked over it
        let buried = 0;
        for (let j = i + 1; j < count; j++) {
          const nextSlot = slotRefs.current[j];
          if (!nextSlot) continue;
          const nextRect = nextSlot.getBoundingClientRect();
          const nextSticky = getStickyTopPx(j);
          const travelSpan = Math.max(200, Math.min(vh * 0.56, 420));
          const cover = clamp(1 - (nextRect.top - nextSticky) / travelSpan, 0, 1);
          buried += cover;
        }
        depthTargets[i] = buried;
      }

      if (frontIndex !== activeIdxRef.current) {
        activeIdxRef.current = frontIndex;
        setActiveIdx(frontIndex);
      }
    };

    const renderStack = () => {
      const vw = window.innerWidth;
      const isMobile = vw < 640;

      for (let i = 0; i < count; i++) {
        const card = cardRefs.current[i];
        const shade = overlayRefs.current[i];
        if (!card) continue;

        const d = depthStates[i]!.x; // 0 = front active card, up to 3 = deepest stacked card

        // Every card stays 100% solid opaque so background text never bleeds through
        const scaleStep = isMobile ? 0.036 : 0.044;
        const scale = Math.max(0.84, 1 - d * scaleStep);
        const zDepth = -d * (isMobile ? 26 : 44);
        const tiltX = -Math.min(4.2, d * 1.4);

        if (d < 0.002) {
          card.style.transform = 'perspective(1400px) translate3d(0, 0, 0) scale(1) rotateX(0deg)';
        } else {
          card.style.transform = `perspective(1400px) translate3d(0, 0, ${zDepth.toFixed(1)}px) scale(${scale.toFixed(4)}) rotateX(${tiltX.toFixed(2)}deg)`;
        }

        if (shade) {
          // Progressive depth tint on receding cards so the active front card stands out sharply
          const dimAlpha = clamp(d * 0.14, 0, 0.42);
          shade.style.opacity = dimAlpha.toFixed(3);
        }
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60;
      lastTime = now;
      const calm = asksForStillness();
      let moving = false;

      for (let i = 0; i < count; i++) {
        if (settle(depthStates[i]!, depthTargets[i]!, dt, 0.12, calm)) moving = true;
      }

      renderStack();

      if (moving && inViewport) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTime = 0;
      }
    };

    const kick = () => {
      if (!inViewport) return;
      if (asksForStillness()) {
        for (let i = 0; i < count; i++) {
          depthStates[i]!.x = depthTargets[i]!;
          depthStates[i]!.v = 0;
        }
        renderStack();
        return;
      }
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleScroll = () => {
      measureTargets();
      kick();
    };

    const handleResize = () => {
      syncUniformCardHeights();
      measureTargets();
      kick();
    };

    syncUniformCardHeights();
    measureTargets();
    for (let i = 0; i < count; i++) {
      depthStates[i]!.x = depthTargets[i]!;
    }
    renderStack();

    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        inViewport = Boolean(latest?.isIntersecting);
        if (inViewport) {
          handleScroll();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          lastTime = 0;
        }
      },
      { rootMargin: '240px 0px' }
    );
    observer.observe(section);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToCard = (idx: number) => {
    playSound('tick');
    const slot = slotRefs.current[idx];
    if (!slot) return;
    const vw = window.innerWidth;
    const stickyTop = (vw < 640 ? 86 : vw < 1024 ? 100 : 110) + idx * (vw < 640 ? 13 : 18);
    const y = slot.getBoundingClientRect().top + window.scrollY - stickyTop + 4;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-label="Case Studies and Launched Products"
      className="relative border-b border-zinc-200/80 py-16 sm:py-24 lg:py-28 dark:border-zinc-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Quick Deck Index Selector (Aligned flush with max-w-7xl across all sections) */}
        <div>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <span className="h-2 w-2 rounded-full bg-[#FF5C1A]" />
                <span>02 / Case Studies &amp; Launched Products</span>
              </div>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl dark:text-white">
                15 products launched to production.
              </h2>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Web portals, mobile apps, e-commerce stores, and internal business systems delivered for clients across Singapore and Indonesia.
            </p>
          </div>

          {/* Interactive Deck Jump Pills */}
          <div
            className="mt-6 flex flex-wrap items-center gap-1.5"
            role="navigation"
            aria-label="Jump to case study card"
          >
            {CASE_STUDIES.map((study, idx) => {
              const isCurrent = activeIdx === idx;
              return (
                <button
                  key={study.id}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] font-medium transition-colors',
                    isCurrent
                      ? 'border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                      : 'border-zinc-200/90 bg-zinc-50/80 text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white'
                  )}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: study.accent }}
                  />
                  <span>{study.index}</span>
                  <span className="hidden sm:inline">
                    · {study.client.split(' ').slice(0, 2).join(' ')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Proportional 3D Perspective Sticky Card Stack */}
        <div className="relative mx-auto mt-8 max-w-5xl sm:mt-10">
          {CASE_STUDIES.map((study, idx) => {
            const isCompactList = study.deliverables.length <= 3;

            return (
              <div
                key={study.id}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                style={{
                  zIndex: idx + 1,
                }}
                className={cn(
                  'sticky',
                  idx === 0 && 'top-[5.375rem] sm:top-[6.25rem] lg:top-[6.875rem]',
                  idx === 1 && 'top-[6.1875rem] sm:top-[7.375rem] lg:top-[8rem]',
                  idx === 2 && 'top-[7rem] sm:top-[8.5rem] lg:top-[9.125rem]',
                  idx === 3 && 'top-[7.8125rem] sm:top-[9.625rem] lg:top-[10.25rem]',
                  idx < CASE_STUDIES.length - 1 ? 'mb-8 sm:mb-12 lg:mb-16' : 'mb-0'
                )}
              >
                <article
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    if (!target.closest('a, button') && activeIdx > idx) {
                      scrollToCard(idx);
                    }
                  }}
                  style={{
                    transformOrigin: '50% 0%',
                    willChange: 'transform',
                  }}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-zinc-200 bg-white p-5 shadow-[0_-6px_24px_-10px_rgba(9,9,11,0.08),0_24px_56px_-16px_rgba(9,9,11,0.14)] transition-colors hover:border-zinc-300 sm:p-7 lg:p-8 dark:border-zinc-800 dark:bg-[#111115] dark:shadow-[0_-8px_28px_-10px_rgba(0,0,0,0.65),0_28px_64px_-16px_rgba(0,0,0,0.82)] dark:hover:border-zinc-700"
                >
                  {/* Solid-Surface Depth Tint Overlay for Receding Cards */}
                  <div
                    ref={(el) => {
                      overlayRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 rounded-3xl bg-zinc-200 opacity-0 dark:bg-black"
                  />

                  {/* Top Signature Accent Strip (Visible on Stacked Peeking Edges) */}
                  <div
                    className="absolute inset-x-0 top-0 h-1.5"
                    style={{ backgroundColor: study.accent }}
                  />

                  {/* Top Meta Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3.5 text-xs font-medium text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono text-xs font-bold"
                        style={{ color: study.accent }}
                      >
                        {study.index}
                      </span>
                      <span className="text-zinc-300 dark:text-zinc-700">·</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                        {study.client}
                      </span>
                      <span className="hidden text-zinc-400 md:inline dark:text-zinc-500">
                        ({study.location})
                      </span>
                    </div>

                    <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-900">
                      {study.period}
                    </span>
                  </div>

                  {/* Balanced 2-Column Interior on Desktop / Clean Proportional Stack on Mobile */}
                  <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center lg:gap-8">
                    {/* Left Column (5 cols): Case Narrative & Outcomes */}
                    <div className="flex flex-col justify-between lg:col-span-5">
                      <div>
                        <h3 className="text-xl font-bold leading-snug tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
                          {study.title}
                        </h3>

                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {study.summary}
                        </p>
                      </div>

                      {/* Outcomes Strip */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {study.outcomes.map((out) => (
                          <span
                            key={out.label}
                            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50/90 px-2.5 py-1 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
                          >
                            <strong className="font-semibold text-zinc-950 dark:text-white">
                              {out.value}
                            </strong>
                            <span>{out.label}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right Column (7 cols): Proportional Deliverables Grid */}
                    <div className="lg:col-span-7">
                      <div
                        className={cn(
                          'grid gap-2 sm:gap-2.5',
                          isCompactList
                            ? 'grid-cols-1 sm:grid-cols-2 [&>*:nth-child(3)]:sm:col-span-2'
                            : 'grid-cols-2'
                        )}
                      >
                        {study.deliverables.map((item) => {
                          const chipClass = cn(
                            'flex items-center justify-between gap-2 sm:gap-3 rounded-2xl border border-zinc-100 bg-zinc-50/90 px-3 sm:px-3.5 transition-colors dark:border-zinc-800/85 dark:bg-zinc-950/70',
                            isCompactList ? 'py-3 sm:py-3.5' : 'py-2.5'
                          );

                          const inner = (
                            <>
                              <div className="min-w-0">
                                <div className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                  {item.name}
                                </div>
                                <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                                  {item.stack}
                                </div>
                                {isCompactList ? (
                                  <div className="mt-1 line-clamp-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                                    {item.detail}
                                  </div>
                                ) : null}
                              </div>
                              {item.url &&
                                (item.linkType === 'play' ? (
                                  <FaGooglePlay
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-colors group-hover/chip:text-[#3FA98A]"
                                  />
                                ) : (
                                  <ArrowUpRight
                                    aria-hidden="true"
                                    className="h-4 w-4 shrink-0 text-zinc-400 transition-all group-hover/chip:-translate-y-0.5 group-hover/chip:translate-x-0.5 group-hover/chip:text-[#FF5C1A]"
                                  />
                                ))}
                            </>
                          );

                          return item.url ? (
                            <a
                              key={item.name}
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={
                                item.linkType === 'play'
                                  ? `${item.name} on Google Play`
                                  : `Open ${item.name}`
                              }
                              onPointerDown={() => playSound('click')}
                              className={`${chipClass} group/chip hover:border-zinc-400 hover:bg-white dark:hover:border-zinc-600 dark:hover:bg-zinc-900`}
                            >
                              {inner}
                            </a>
                          ) : (
                            <div key={item.name} className={chipClass}>
                              {inner}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800/80">
                    <div className="flex items-baseline gap-2">
                      <span
                        className="text-xl font-bold tracking-tight sm:text-2xl"
                        style={{ color: study.accent }}
                      >
                        {study.heroMetric}
                      </span>
                      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {study.heroMetricLabel}
                      </span>
                    </div>

                    <a
                      href="#experience"
                      onPointerDown={() => playSound('tick')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-950 hover:text-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-white dark:hover:text-zinc-950"
                    >
                      <span>Role &amp; experience</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
