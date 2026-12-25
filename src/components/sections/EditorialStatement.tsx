'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { SectionDividerTicks } from '@/components/shell/SiteShell';
import { ZMusicWidget } from './ZMusicWidget';
import { DonorWall3DWidget } from './DonorWall3DWidget';

const CARTIVERN_SLOTS = [
  { time: '11:00 – 12:00', booked: 4, limit: 10 },
  { time: '14:00 – 14:30', booked: 7, limit: 10 },
  { time: '17:00 – 18:00', booked: 10, limit: 10 },
] as const;

export function EditorialStatement() {
  // Card 1: Cartivern interactive cart picker
  const [slotMode, setSlotMode] = useState<'pickup' | 'delivery'>('pickup');
  const [slotTime, setSlotTime] = useState<string>('14:00 – 14:30');

  // Card 2: Cartivern order fulfillment record
  const [slipKey, setSlipKey] = useState(0);

  const selectedSlot =
    CARTIVERN_SLOTS.find((s) => s.time === slotTime) ?? CARTIVERN_SLOTS[1];
  const generatedTag = `${slotMode}-2026-12-19-${slotTime.slice(0, 5).replace(':', '')}`;

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 2: PRODUCTION SYSTEM SNAPSHOTS (5 FOCUSED, REAL INTERACTIVE DEMOS) */}
      <section
        aria-label="Production system snapshots"
        className="px-6 py-12 sm:px-10 sm:py-20 lg:py-24"
      >
        <div className="max-w-3xl">
          <h2 className="text-[clamp(28px,3.6vw,44px)] font-medium leading-[1.18] tracking-[-0.04em] text-[var(--p-fg)]">
            Production systems I build, from storefront widgets to internal operations.
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-[var(--p-muted)]">
            Interactive sample previews of real modules I&apos;ve shipped across open-source media apps, Shopify apps, web platforms, mobile retail apps, and enterprise HRIS. Displayed counts and timings are illustrative demo values.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* 0. Z Music Interactive Synced Lyrics Player */}
          <ZMusicWidget />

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

              <div className="mt-4 rounded-xl bg-[var(--p-card-deep)] p-4">
                <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[var(--p-card)] p-1 text-[12.5px]">
                  {(['pickup', 'delivery'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSlotMode(mode)}
                      className={`min-h-[44px] rounded-full px-2 py-2 font-medium transition-colors sm:min-h-[36px] sm:py-1.5 ${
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

              <div className="mt-4 flex min-h-[158px] items-center justify-center overflow-hidden rounded-xl bg-[var(--p-card-deep)] p-4">
                <motion.div
                  key={`${slipKey}-${slotMode}-${slotTime}`}
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full max-w-[300px] rounded-lg border border-dashed border-[var(--p-border)] bg-[var(--p-card)] p-3.5 font-mono text-[11px] leading-[1.6] tracking-normal text-[var(--p-fg)] shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2 font-medium">
                    <span>ORDER #1042</span>
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-[#adfa1d]/15 dark:text-[#adfa1d]">
                      SCHEDULED
                    </span>
                  </div>
                  <div className="my-2 border-t border-dashed border-[var(--p-border)]" />
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[var(--p-muted)]">
                    <span>Method</span>
                    <span className="text-[var(--p-fg)]">
                      {slotMode === 'pickup' ? 'Store Pickup' : 'Local Delivery'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[var(--p-muted)]">
                    <span>Window</span>
                    <span className="text-[var(--p-fg)]">Sat 19 Dec · {slotTime}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[var(--p-muted)]">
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

          {/* 3. SGAT Interactive 3D Donor Wall & Copper Brick Reservation */}
          <DonorWall3DWidget />
        </div>
      </section>
    </div>
  );
}
