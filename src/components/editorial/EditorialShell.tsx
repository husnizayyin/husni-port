'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface ChapterLink {
  id: string;
  num: string;
  label: string;
  short: string;
}

const CHAPTERS: ChapterLink[] = [
  { id: 'about', num: '01', label: '01 · About', short: 'About' },
  { id: 'work', num: '02', label: '02 · Projects', short: 'Work' },
  { id: 'experience', num: '03', label: '03 · Experience', short: 'Track' },
  { id: 'articles', num: '04', label: '04 · Writing', short: 'Notes' },
  { id: 'stack', num: '05', label: '05 · Stack', short: 'Stack' },
];

export function EditorialShell({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeId, setActiveId] = useState<string>('top');
  const [chapterLabel, setChapterLabel] = useState<string>('00 · Overview');
  const [showPill, setShowPill] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowPill(window.scrollY > 340);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-theme]')
    );
    if (sections.length === 0) return;

    const visibleMap = new Map<HTMLElement, number>();

    const pickActive = () => {
      const viewportMid = window.innerHeight * 0.45;
      let bestEl: HTMLElement | null = null;
      let bestDist = Number.POSITIVE_INFINITY;

      for (const el of sections) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
        const centerDist = Math.abs(
          Math.max(rect.top, Math.min(viewportMid, rect.bottom)) - viewportMid
        );
        if (centerDist < bestDist) {
          bestDist = centerDist;
          bestEl = el;
        }
      }

      if (bestEl) {
        const nextTheme = bestEl.dataset.theme === 'light' ? 'light' : 'dark';
        setTheme(nextTheme);
        if (bestEl.id) setActiveId(bestEl.id);
        if (bestEl.dataset.chapter) {
          setChapterLabel(bestEl.dataset.chapter);
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            visibleMap.set(el, entry.intersectionRatio);
          } else {
            visibleMap.delete(el);
          }
        });
        pickActive();
      },
      {
        rootMargin: '-18% 0px -18% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    sections.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', pickActive, { passive: true });
    pickActive();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', pickActive);
    };
  }, []);

  return (
    <div
      className="editorial-root relative min-h-screen overflow-x-clip"
      data-chapter-theme={theme}
    >
      {/* Subtle tactile film grain overlay */}
      <div className="grain" aria-hidden="true" />

      {children}

      {/* Floating Chapter Telemetry Pill (Desktop, inspired by patch 1 story clock) */}
      <nav
        aria-label="Portfolio chapters"
        className={cn(
          'fixed bottom-5 left-6 z-40 hidden items-center gap-2 rounded-full border border-[var(--rule)] p-1.5 backdrop-blur-xl transition-all duration-500 lg:flex',
          showPill
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-4 opacity-0 pointer-events-none'
        )}
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 84%, transparent)',
          boxShadow: '0 14px 40px -14px rgba(0,0,0,0.42)',
        }}
      >
        <div className="flex items-center gap-2.5 pl-3 pr-2 font-mono text-[12px] tracking-[-0.01em] text-[var(--fg)]">
          <span
            className="h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse"
            style={{
              boxShadow:
                '0 0 0 4px color-mix(in srgb, var(--accent) 24%, transparent)',
            }}
          />
          <span className="min-w-[116px] whitespace-nowrap">{chapterLabel}</span>
        </div>

        <ol className="flex items-center gap-0.5 border-l border-[var(--rule)] pl-1.5">
          {CHAPTERS.map((ch) => {
            const isActive = activeId === ch.id;
            return (
              <li key={ch.id}>
                <a
                  href={`#${ch.id}`}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors duration-300',
                    isActive
                      ? 'bg-[var(--fg)] text-[var(--bg)]'
                      : 'text-[var(--fg-2)] hover:text-[var(--fg)]'
                  )}
                >
                  <span className="font-mono text-[10.5px] opacity-65">
                    {ch.num}
                  </span>
                  <span>{ch.short}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
