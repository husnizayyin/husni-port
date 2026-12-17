'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export function RouteLoadingIndicator() {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);

  // Clear loading indicator whenever route finishes changing
  useEffect(() => {
    setNavigating(false);
  }, [pathname]);

  useEffect(() => {
    let safetyTimer: number | null = null;

    const handleClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('http')) {
        return;
      }

      // Only trigger for actual page navigation (e.g. /articles, /articles/[slug], /services/...)
      const cleanHref = href.split('#')[0] || '/';
      if (cleanHref === pathname) return;

      setNavigating(true);
      if (safetyTimer) window.clearTimeout(safetyTimer);
      safetyTimer = window.setTimeout(() => setNavigating(false), 6000);
    };

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      if (safetyTimer) window.clearTimeout(safetyTimer);
    };
  }, [pathname]);

  if (!navigating) return null;

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-0 z-[80]">
      {/* Crisp top progress bar */}
      <div className="fixed inset-x-0 top-0 h-[2.5px] overflow-hidden bg-transparent">
        <div className="h-full w-full origin-left animate-pulse bg-[var(--brand-text)]" />
      </div>

      {/* Crisp solid loading status pill */}
      <div className="fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2 font-mono text-[12px] tracking-normal text-[var(--p-fg)] shadow-xl">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--brand-text)]" />
        <span>Loading article...</span>
      </div>
    </div>
  );
}
