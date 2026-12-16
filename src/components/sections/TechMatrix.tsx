'use client';

import React, { useEffect, useRef } from 'react';
import type { CmsTechItem } from '@/lib/cms-types';
import { resolveTechIcon } from '@/lib/tech-icons';
import { useTheme } from '@/context/ThemeProvider';
import { SectionDividerTicks } from '@/components/poulo/PouloShell';

const CONSTELLATION_HUBS = [
  { label: 'Next.js & Payload CMS', lat: 0.45, lon: 0.2, primary: true },
  { label: 'Shopify OS 2.0 & Remix', lat: -0.35, lon: 1.4, primary: true },
  { label: 'Flutter & React Native', lat: 0.3, lon: 2.6, primary: true },
  { label: 'Laravel & PostgreSQL', lat: -0.5, lon: 3.9, primary: true },
  { label: 'Cloudflare & DevOps', lat: 0.55, lon: 5.1, primary: true },
  { label: 'TypeScript', lat: 0.1, lon: 0.85, primary: false },
  { label: 'On-Demand ISR', lat: 0.72, lon: 0.5, primary: false },
  { label: 'Shopify Functions', lat: -0.1, lon: 1.9, primary: false },
  { label: 'Offline-First POS', lat: 0.05, lon: 3.1, primary: false },
  { label: 'MS SQL & MySQL', lat: -0.7, lon: 4.4, primary: false },
  { label: 'Zero Trust Tunnels', lat: 0.2, lon: 5.7, primary: false },
  { label: 'Tailwind & Motion', lat: -0.2, lon: 0.0, primary: false },
] as const;

export function TechMatrix({ techStack }: { techStack: CmsTechItem[] }) {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Interactive 3D Draggable Rotating Skill Constellation Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let rotY = 0.4;
    let rotX = 0.22;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
    }));

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      rotY += dx * 0.006;
      rotX = Math.max(-1.1, Math.min(1.1, rotX + dy * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    const render = (t: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (!isDragging) {
        rotY += 0.0025;
      }

      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.34;
      const isDark = theme === 'dark';

      // Twinkling background stars
      for (const s of stars) {
        const alpha = 0.12 + 0.18 * Math.sin(t * 0.0015 + s.phase);
        ctx.fillStyle = isDark
          ? `rgba(250, 250, 250, ${alpha})`
          : `rgba(10, 10, 10, ${alpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Faint wireframe latitude/longitude sphere rings
      ctx.strokeStyle = isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(10, 10, 10, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Project 3D nodes
      const projected = CONSTELLATION_HUBS.map((node) => {
        const cosLat = Math.cos(node.lat);
        const x0 = radius * cosLat * Math.cos(node.lon);
        const y0 = radius * Math.sin(node.lat);
        const z0 = radius * cosLat * Math.sin(node.lon);

        // Rotate Y
        const x1 = x0 * Math.cos(rotY) - z0 * Math.sin(rotY);
        const z1 = x0 * Math.sin(rotY) + z0 * Math.cos(rotY);
        // Rotate X
        const y2 = y0 * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = y0 * Math.sin(rotX) + z1 * Math.cos(rotX);

        const scale = 680 / (680 - z2);
        return {
          ...node,
          sx: cx + x1 * scale,
          sy: cy + y2 * scale,
          z: z2,
          depth: (z2 + radius) / (2 * radius),
        };
      });

      // Draw curved connecting arcs between nearby nodes
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < radius * 1.15) {
            const alpha = ((a.depth + b.depth) / 2) * 0.22;
            ctx.strokeStyle = isDark
              ? `rgba(250, 250, 250, ${alpha})`
              : `rgba(10, 10, 10, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.quadraticCurveTo(
              (a.sx + b.sx) / 2,
              (a.sy + b.sy) / 2 - 14,
              b.sx,
              b.sy
            );
            ctx.stroke();
          }
        }
      }

      // Draw nodes sorted back-to-front
      projected
        .sort((a, b) => a.z - b.z)
        .forEach((p) => {
          const alpha = 0.28 + p.depth * 0.72;
          const r = p.primary ? 5.5 : 3.2;

          if (p.primary) {
            ctx.fillStyle = `rgba(173, 250, 29, ${alpha * 0.25})`;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, r * 2.8, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = p.primary
            ? '#adfa1d'
            : isDark
              ? `rgba(250, 250, 250, ${alpha})`
              : `rgba(10, 10, 10, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = p.primary
            ? '500 13px "TikTok Sans", sans-serif'
            : '400 11px "IBM Plex Mono", monospace';
          ctx.fillStyle = isDark
            ? `rgba(250, 250, 250, ${alpha})`
            : `rgba(10, 10, 10, ${alpha})`;
          ctx.fillText(p.label, p.sx + 10, p.sy + 4);
        });

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    };
  }, [theme]);

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 6D: MY STACK (6x5 Monochrome Brand Icon Grid + Interactive 3D Skill Constellation) */}
      <section
        id="stack"
        aria-label="My Stack and Skill Constellation"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
              My Stack
            </p>
            <h2 className="mt-2 text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
              Tools &amp; engineering constellation
            </h2>
          </div>
          <span className="font-mono text-[11.5px] tracking-normal text-[var(--p-muted)]">
            DRAG SPHERE TO EXPLORE
          </span>
        </div>

        {/* 6x5 Monochrome Brand Icon Grid */}
        <div className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">
          {techStack.slice(0, 30).map((tech) => {
            const Icon = resolveTechIcon(tech.iconKey);
            return (
              <div
                key={tech.name}
                title={tech.role}
                className="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] px-3 py-5 text-center transition-colors hover:border-[var(--p-fg)]/35"
              >
                <Icon className="h-6 w-6 text-[var(--p-muted)] transition-colors group-hover:text-[var(--p-fg)]" />
                <span className="truncate text-[12px] text-[var(--p-muted)] group-hover:text-[var(--p-fg)]">
                  {tech.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* Interactive 3D Rotating Skill Constellation Canvas */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card-deep)]">
          <canvas
            ref={canvasRef}
            className="h-[420px] w-full cursor-grab active:cursor-grabbing sm:h-[540px]"
            aria-label="Interactive 3D skill constellation"
          />
        </div>
      </section>
    </div>
  );
}
