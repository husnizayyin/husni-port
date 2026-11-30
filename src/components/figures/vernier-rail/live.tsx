'use client';

import * as React from 'react';
import { IsoThemeScope } from '@/components/iso/IsoThemeScope';
import {
  asksForStillness,
  follow,
  useInView,
  useLoop,
  useStillness,
} from '@/components/iso/react/live';
import { V_HEIGHT, V_TRAVEL, V_WIDTH, shiftVernierX } from './geometry';

interface VernierRailLiveProps {
  code: string;
  sectionLabel: string;
  railBack: React.ReactNode;
  cursor: React.ReactNode;
  railFront: React.ReactNode;
}

const INITIAL_X = -72;
const INITIAL_TRANSFORM = shiftVernierX(INITIAL_X);

function formatMm(x: number): string {
  const sign = x >= 0 ? '+' : '−';
  return `${sign}${Math.abs(x).toFixed(1)} mm`;
}

export function VernierRailLive({
  code,
  sectionLabel,
  railBack,
  cursor,
  railFront,
}: VernierRailLiveProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const cursorRef = React.useRef<SVGGElement>(null);
  const readoutRef = React.useRef<HTMLSpanElement>(null);

  const inView = useInView(containerRef);
  const stillness = useStillness();

  const targetXRef = React.useRef(INITIAL_X);
  const currentXRef = React.useRef(INITIAL_X);

  const kick = useLoop((dt, calm) => {
    const next = follow(currentXRef.current, targetXRef.current, dt, 0.11, calm);
    currentXRef.current = next;
    cursorRef.current?.setAttribute('transform', shiftVernierX(next));
    if (readoutRef.current) {
      const txt = `DATUM · ${formatMm(next)}`;
      if (readoutRef.current.textContent !== txt) readoutRef.current.textContent = txt;
    }
    return Math.abs(targetXRef.current - next) > 0.02;
  }, inView);

  React.useEffect(() => {
    if (!inView) return;

    const computeScrollTarget = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      // Progress 0 when entering bottom of viewport, 1 when leaving top
      const raw = (vh - rect.top) / (vh + rect.height);
      const clamped = Math.max(0, Math.min(1, raw));
      targetXRef.current = (clamped * 2 - 1) * V_TRAVEL;

      if (stillness || asksForStillness()) {
        currentXRef.current = targetXRef.current;
        cursorRef.current?.setAttribute('transform', shiftVernierX(targetXRef.current));
        if (readoutRef.current) {
          readoutRef.current.textContent = `DATUM · ${formatMm(targetXRef.current)}`;
        }
      } else {
        kick();
      }
    };

    computeScrollTarget();
    window.addEventListener('scroll', computeScrollTarget, { passive: true });
    window.addEventListener('resize', computeScrollTarget, { passive: true });
    return () => {
      window.removeEventListener('scroll', computeScrollTarget);
      window.removeEventListener('resize', computeScrollTarget);
    };
  }, [inView, stillness, kick]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative border-b border-zinc-200/80 bg-zinc-50/40 py-3 sm:py-4 dark:border-zinc-900 dark:bg-zinc-950/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
          <span>
            {code} · {sectionLabel}
          </span>
          <span ref={readoutRef} className="tabular-nums text-zinc-500 dark:text-zinc-400">
            DATUM · −72.0 mm
          </span>
        </div>

        <IsoThemeScope className="mt-0.5">
          <div className="vernier-strip">
            <svg
              className="iso-svg mx-auto max-w-5xl"
              viewBox={`0 0 ${V_WIDTH} ${V_HEIGHT}`}
              focusable="false"
            >
              {railBack}
              <g ref={cursorRef} transform={INITIAL_TRANSFORM}>
                {cursor}
              </g>
              {railFront}
            </svg>
          </div>
        </IsoThemeScope>
      </div>
    </div>
  );
}
