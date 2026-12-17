'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, RefreshCw, RotateCcw } from 'lucide-react';
import { SectionDividerTicks } from '@/components/shell/SiteShell';

const FISHEYE_LOGOS = [
  {
    name: 'HS Budiman',
    logo: '/logos/budiman.png',
    bg: 'bg-white',
  },
  {
    name: 'Delish SG',
    logo: '/logos/delish.png',
    bg: 'bg-white',
  },
  {
    name: 'Sinar Terang Mandiri',
    logo: '/logos/stm.jpg',
    bg: 'bg-white',
  },
  {
    name: 'Archangel Digital SG',
    logo: '/logos/archangel.png',
    bg: 'bg-white',
  },
  {
    name: 'Anyar Group',
    logo: '/logos/anyar.svg',
    bg: 'bg-white',
  },
  {
    name: 'Cartivern',
    logo: '/logos/cartivern.png',
    bg: 'bg-white',
  },
  {
    name: 'ParentGuide SG',
    logo: '/logos/parentguide.png',
    bg: 'bg-white',
  },
] as const;

const CARTIVERN_SLOTS = [
  { time: '11:00 – 12:00', booked: 4, limit: 10 },
  { time: '14:00 – 14:30', booked: 7, limit: 10 },
  { time: '17:00 – 18:00', booked: 10, limit: 10 },
] as const;

const BRANCH_SYNC_DATA = [
  {
    id: 'hq',
    label: 'Retail HQ',
    system: 'Daily Enterprise ERP',
    records: '428 staff shifts',
    db: 'MS SQL Server',
    latency: '24ms',
  },
  {
    id: 'bandung',
    label: 'Store Bandung',
    system: 'Triwarna & RKM Apps',
    records: '1,240 loyalty syncs',
    db: 'Laravel API · MySQL',
    latency: '31ms',
  },
  {
    id: 'mining',
    label: 'Mining Site A',
    system: 'Biometric HRIS & Payroll',
    records: '312 face check-ins',
    db: 'PostgreSQL',
    latency: '19ms',
  },
] as const;

const ISR_STEPS = [
  { step: 'Payload CMS hook fires on publish', metric: '12ms' },
  { step: 'Next.js on-demand ISR revalidates route', metric: '38ms' },
  { step: 'Cloudflare edge serves fresh HTML', metric: '19ms TTFB' },
] as const;

export function EditorialStatement() {
  const [centerIdx, setCenterIdx] = useState(3);
  const dragStartX = useRef<number | null>(null);

  // Card 1: Cartivern interactive cart picker
  const [slotMode, setSlotMode] = useState<'pickup' | 'delivery'>('pickup');
  const [slotTime, setSlotTime] = useState<string>('14:00 – 14:30');

  // Card 2: Cartivern order fulfillment record
  const [slipKey, setSlipKey] = useState(0);

  // Card 3: Next.js + Payload ISR revalidation flow
  const [isrRunKey, setIsrRunKey] = useState(0);

  // Card 4: Multi-branch ERP & HRIS sync
  const [branchIdx, setBranchIdx] = useState(0);

  const handleDragStart = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
  };

  const handleDragEnd = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx > 35) {
      setCenterIdx((i) => (i - 1 + FISHEYE_LOGOS.length) % FISHEYE_LOGOS.length);
    } else if (dx < -35) {
      setCenterIdx((i) => (i + 1) % FISHEYE_LOGOS.length);
    }
  };

  const selectedSlot =
    CARTIVERN_SLOTS.find((s) => s.time === slotTime) ?? CARTIVERN_SLOTS[1];
  const generatedTag = `${slotMode}-2026-12-19-${slotTime.slice(0, 5).replace(':', '')}`;
  const activeBranch = BRANCH_SYNC_DATA[branchIdx] ?? BRANCH_SYNC_DATA[0];

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 2: 3D DRAGGABLE LOGO CAROUSEL */}
      <section
        aria-label="Companies and products"
        className="px-6 py-16 sm:px-10 sm:py-20"
      >
        <div className="flex flex-col items-center">
          <h2 className="text-center text-[16px] font-medium text-[var(--p-muted)]">
            Companies and products I&apos;ve built for
          </h2>
          <span className="mt-1 font-mono text-[10.5px] tracking-normal text-[var(--p-muted)]/60">
            DRAG OR CLICK TO ROTATE
          </span>
        </div>

        <div
          onPointerDown={handleDragStart}
          onPointerUp={handleDragEnd}
          className="mt-6 cursor-grab select-none overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card-deep)] px-4 py-12 active:cursor-grabbing [perspective:1000px]"
        >
          <div className="relative mx-auto flex h-[132px] max-w-[820px] items-center justify-center">
            {FISHEYE_LOGOS.map((item, idx) => {
              const total = FISHEYE_LOGOS.length;
              let rel = idx - centerIdx;
              if (rel > total / 2) rel -= total;
              if (rel < -total / 2) rel += total;

              const abs = Math.abs(rel);
              const x = rel * 114;
              const scale = Math.max(0.62, 1.12 - abs * 0.16);
              const rotateY = rel * -18;
              const opacity = Math.max(0.32, 1 - abs * 0.2);

              return (
                <motion.button
                  key={item.name}
                  type="button"
                  onClick={() => setCenterIdx(idx)}
                  animate={{
                    x,
                    scale,
                    rotateY,
                    opacity,
                    zIndex: 20 - abs,
                  }}
                  transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                  title={item.name}
                  className="group absolute flex flex-col items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:ring-[var(--brand-text)]"
                >
                  <div
                    className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-[var(--p-border)] p-3 shadow-md transition-all duration-300 ${item.bg} ${
                      abs === 0 ? 'ring-2 ring-[var(--p-fg)]/25 dark:ring-[#adfa1d]/60' : ''
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.logo}
                      alt={`${item.name} logo`}
                      loading="lazy"
                      draggable={false}
                      className={`h-full w-full object-contain transition-all duration-300 ${
                        abs === 0 ? 'grayscale-0' : 'grayscale group-hover:grayscale-0'
                      }`}
                    />
                  </div>
                  <span className="whitespace-nowrap font-mono text-[10.5px] tracking-normal text-[var(--p-muted)] group-hover:text-[var(--p-fg)]">
                    {item.name}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      <SectionDividerTicks />

      {/* SECTION 3: PRODUCTION SYSTEM SNAPSHOTS (4 FOCUSED, REAL INTERACTIVE DEMOS) */}
      <section
        aria-label="Production system snapshots"
        className="px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="max-w-3xl">
          <h2 className="text-[clamp(28px,3.6vw,44px)] font-medium leading-[1.18] tracking-[-0.04em] text-[var(--p-fg)]">
            Production systems I build, from storefront widgets to internal operations.
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-[var(--p-muted)]">
            Interactive sample previews of real modules I&apos;ve shipped across Shopify apps, web platforms, mobile retail apps, and enterprise HRIS. Displayed counts and timings are illustrative demo values.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* 1. Cartivern Interactive Cart Date & Time Picker */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
                  Cartivern · Cart Widget
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-normal text-emerald-700 dark:border-[#adfa1d]/30 dark:bg-[#adfa1d]/10 dark:text-[#adfa1d]">
                  SHOPIFY OS 2.0
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-4">
                <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] p-1 text-[12.5px]">
                  {(['pickup', 'delivery'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSlotMode(mode)}
                      className={`rounded-full py-1.5 font-medium transition-colors ${
                        slotMode === mode
                          ? 'bg-[var(--p-fg)] text-[var(--p-bg)]'
                          : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                      }`}
                    >
                      {mode === 'pickup' ? 'Store Pickup' : 'Local Delivery'}
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {CARTIVERN_SLOTS.map((slot) => {
                    const isFull = slot.booked >= slot.limit;
                    const isSelected = slotTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={isFull}
                        onClick={() => setSlotTime(slot.time)}
                        className={`min-h-[44px] rounded-full border px-3.5 py-1.5 font-mono text-[11px] tracking-normal transition-colors sm:min-h-0 sm:py-1 ${
                          isFull
                            ? 'cursor-not-allowed border-[var(--p-border)] bg-[var(--p-surface)] text-[var(--p-muted)]/50 line-through'
                            : isSelected
                              ? 'border-emerald-600 bg-emerald-50 font-medium text-emerald-800 dark:border-[#adfa1d] dark:bg-[#adfa1d]/15 dark:text-[#adfa1d]'
                              : 'border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                        }`}
                      >
                        {slot.time} {isFull ? '· Full' : ''}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--p-border)] pt-3 font-mono text-[11px] tracking-normal text-[var(--p-muted)]">
                  <span>
                    Capacity:{' '}
                    <strong className="font-medium text-[var(--p-fg)]">
                      {selectedSlot.booked}/{selectedSlot.limit} orders
                    </strong>
                  </span>
                  <span className="rounded bg-[var(--p-card)] px-2 py-0.5 text-[10.5px] text-[var(--p-fg)]">
                    tag: {generatedTag}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-4 text-[13.5px] leading-[1.55] text-[var(--p-muted)]">
              Shoppers select a valid pickup or delivery window in the cart while slot limits block overbooking automatically.
            </p>
          </div>

          {/* 2. Cartivern Scheduled Order Fulfillment Slip */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
                  Cartivern · Fulfillment Record
                </span>
                <button
                  type="button"
                  onClick={() => setSlipKey((k) => k + 1)}
                  aria-label="Replay order slip preview"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--p-border)] px-3 py-1 font-mono text-[10.5px] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)] sm:min-h-0 sm:py-0.5"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Replay</span>
                </button>
              </div>

              <div className="mt-4 flex min-h-[158px] items-center justify-center overflow-hidden rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-4">
                <motion.div
                  key={`${slipKey}-${slotMode}-${slotTime}`}
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full max-w-[300px] rounded-lg border border-dashed border-[var(--p-border)] bg-[var(--p-card)] p-3.5 font-mono text-[11px] leading-[1.6] tracking-normal text-[var(--p-fg)] shadow-sm"
                >
                  <div className="flex items-center justify-between font-medium">
                    <span>ORDER #1042</span>
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-[#adfa1d]/15 dark:text-[#adfa1d]">
                      SCHEDULED
                    </span>
                  </div>
                  <div className="my-2 border-t border-dashed border-[var(--p-border)]" />
                  <div className="flex justify-between text-[var(--p-muted)]">
                    <span>Method</span>
                    <span className="text-[var(--p-fg)]">
                      {slotMode === 'pickup' ? 'Store Pickup' : 'Local Delivery'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[var(--p-muted)]">
                    <span>Window</span>
                    <span className="text-[var(--p-fg)]">Sat 19 Dec · {slotTime}</span>
                  </div>
                  <div className="flex justify-between text-[var(--p-muted)]">
                    <span>Postal Zone</span>
                    <span className="text-[var(--p-fg)]">238801 (Valid)</span>
                  </div>
                </motion.div>
              </div>
            </div>

            <p className="mt-4 text-[13.5px] leading-[1.55] text-[var(--p-muted)]">
              Selected dates, time slots, and zones attach directly to Shopify orders for packing lists and CSV exports.
            </p>
          </div>

          {/* 3. Next.js + Payload CMS v3 On-Demand ISR Flow */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
                  Next.js + Payload CMS · ISR Pipeline
                </span>
                <button
                  type="button"
                  onClick={() => setIsrRunKey((k) => k + 1)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--p-border)] px-3 py-1 font-mono text-[10.5px] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)] sm:min-h-0 sm:py-0.5"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Simulate publish</span>
                </button>
              </div>

              <div className="mt-4 space-y-2.5 rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-4">
                {ISR_STEPS.map((item, idx) => (
                  <motion.div
                    key={`${isrRunKey}-${item.step}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.14 }}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[var(--p-border)] bg-[var(--p-card)] px-3 py-2 text-[12px]"
                  >
                    <div className="flex items-center gap-2 text-[var(--p-fg)]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-[#adfa1d]" />
                      <span>{item.step}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--p-muted)]">
                      {item.metric}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            <p className="mt-4 text-[13.5px] leading-[1.55] text-[var(--p-muted)]">
              Powers production media and community portals in Singapore with instant editor updates and low edge latency.
            </p>
          </div>

          {/* 4. Multi-Branch Retail ERP & HRIS Sync */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
                  Mobile ERP &amp; HRIS · Sample Sync
                </span>
                <span className="rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] px-2.5 py-0.5 font-mono text-[10px] tracking-normal text-[var(--p-muted)]">
                  FLUTTER · LARAVEL
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-4">
                <div className="flex flex-wrap gap-1.5">
                  {BRANCH_SYNC_DATA.map((branch, idx) => (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setBranchIdx(idx)}
                      className={`min-h-[44px] rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors sm:min-h-0 sm:py-1 ${
                        branchIdx === idx
                          ? 'border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]'
                          : 'border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                      }`}
                    >
                      {branch.label}
                    </button>
                  ))}
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2.5 rounded-lg border border-[var(--p-border)] bg-[var(--p-card)] p-3 font-mono text-[11px]">
                  <div>
                    <div className="text-[10px] uppercase text-[var(--p-muted)]">System</div>
                    <div className="mt-0.5 font-sans text-[12.5px] font-medium text-[var(--p-fg)]">
                      {activeBranch.system}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-[var(--p-muted)]">Synced Batch</div>
                    <div className="mt-0.5 font-sans text-[12.5px] font-medium text-[var(--p-fg)]">
                      {activeBranch.records}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-[var(--p-muted)]">Backend</div>
                    <div className="mt-0.5 text-[var(--p-fg)]">{activeBranch.db}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-[var(--p-muted)]">API Status</div>
                    <div className="mt-0.5 font-medium text-emerald-700 dark:text-[#adfa1d]">
                      200 OK · {activeBranch.latency}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-4 text-[13.5px] leading-[1.55] text-[var(--p-muted)]">
              Connects Flutter and React Native field apps to centralized retail POS, biometric attendance, and payroll systems.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
