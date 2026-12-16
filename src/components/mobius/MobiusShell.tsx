'use client';

import React, { useEffect, useState } from 'react';

export function MobiusShell({ children }: { children: React.ReactNode }) {
  const [timeStr, setTimeStr] = useState<string>('');
  const [cursor, setCursor] = useState<{ x: number; y: number; active: boolean; visible: boolean }>({
    x: -100,
    y: -100,
    active: false,
    visible: false,
  });

  // Live Jakarta (WIB) real-time clock (matching Möbius bottom-right live clock)
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date());
        setTimeStr(formatted);
      } catch {
        setTimeStr('WIB');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Custom Möbius cursor: small solid #000 dot that expands to a circle with white → over [data-cursor="arrow"]
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) return;

    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const hasArrow = Boolean(target?.closest('[data-cursor="arrow"]'));
      setCursor({
        x: e.clientX,
        y: e.clientY,
        active: hasArrow,
        visible: true,
      });
    };

    const onLeave = () => {
      setCursor((prev) => ({ ...prev, visible: false }));
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-white text-black">
      {children}

      {/* Persistent Bottom-Right Live Location & Clock (mix-blend-mode: difference) */}
      <div
        aria-live="off"
        className="pointer-events-none fixed bottom-5 right-5 z-40 hidden items-center gap-2 text-[13px] font-bold uppercase tracking-[0.03em] text-white mix-blend-difference sm:flex lg:right-6"
      >
        <span className="opacity-65">JAKARTA, ID</span>
        <span>{timeStr || 'WIB'}</span>
      </div>

      {/* Custom Möbius Pointer (Desktop only) */}
      {cursor.visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[90] hidden lg:flex items-center justify-center rounded-full bg-black text-white transition-[width,height,margin] duration-200 ease-out"
          style={{
            transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0) translate(-50%, -50%)`,
            width: cursor.active ? '64px' : '10px',
            height: cursor.active ? '64px' : '10px',
          }}
        >
          {cursor.active && (
            <span className="text-[20px] font-normal leading-none">→</span>
          )}
        </div>
      )}
    </div>
  );
}
