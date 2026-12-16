'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { SectionDividerTicks } from '@/components/poulo/PouloShell';

const FISHEYE_LOGOS = [
  { abbr: 'HSB', name: 'HS Budiman', size: 'h-14 w-14 text-[11px] opacity-50' },
  { abbr: 'DLH', name: 'Delish SG', size: 'h-16 w-16 text-[12px] opacity-70' },
  { abbr: 'STM', name: 'Sinar Terang', size: 'h-[76px] w-[76px] text-[13px] opacity-85' },
  { abbr: 'ADS', name: 'Archangel SG', size: 'h-24 w-24 text-[15px] opacity-100 ring-1 ring-white/20' },
  { abbr: 'ANY', name: 'Anyar Group', size: 'h-[76px] w-[76px] text-[13px] opacity-85' },
  { abbr: 'CTV', name: 'Cartivern', size: 'h-16 w-16 text-[12px] opacity-70' },
  { abbr: 'PGS', name: 'ParentGuide', size: 'h-14 w-14 text-[11px] opacity-50' },
] as const;

function ReplayHeader({
  title,
  onReplay,
}: {
  title: string;
  onReplay: () => void;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <span className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
        {title}
      </span>
      <button
        type="button"
        onClick={onReplay}
        aria-label={`Replay ${title}`}
        className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--p-border)] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
      >
        <RotateCcw className="h-3 w-3" />
      </button>
    </div>
  );
}

export function EditorialStatement() {
  const [receiptKey, setReceiptKey] = useState(0);
  const [gaugeKey, setGaugeKey] = useState(0);
  const [vaultKey, setVaultKey] = useState(0);
  const [lineKey, setLineKey] = useState(0);
  const [candleKey, setCandleKey] = useState(0);
  const [laneKey, setLaneKey] = useState(0);
  const [slotMode, setSlotMode] = useState<'pickup' | 'delivery'>('pickup');
  const [slotTime, setSlotTime] = useState('14:00 – 14:30');

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 2: LOGO CAROUSEL ("Led impactful initiatives at") */}
      <section
        aria-label="Companies and initiatives"
        className="px-6 py-16 sm:px-10 sm:py-20"
      >
        <h2 className="text-center text-[16px] font-medium text-[var(--p-muted)]">
          Led impactful initiatives at
        </h2>

        <div className="mt-7 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card-deep)] px-4 py-10">
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            {FISHEYE_LOGOS.map((logo) => (
              <div
                key={logo.name}
                title={logo.name}
                className={`flex flex-col items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-center transition-transform duration-300 hover:scale-110 ${logo.size}`}
              >
                <span className="font-mono font-medium tracking-normal text-[var(--p-fg)]">
                  {logo.abbr}
                </span>
                <span className="mt-0.5 max-w-[85%] truncate text-[9px] text-[var(--p-muted)]">
                  {logo.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDividerTicks />

      {/* SECTION 3: EDITORIAL STATEMENT + INTERACTIVE 7-COMPONENT BENTO GALLERY */}
      <section
        aria-label="Interactive Component Gallery"
        className="px-6 py-20 sm:px-10 sm:py-24"
      >
        <h2 className="max-w-4xl text-[clamp(30px,4vw,48px)] font-medium leading-[1.18] tracking-[-0.04em] text-[var(--p-fg)]">
          Engineered systems and components directly rooted in real operations—from consumer storefronts to internal ERP.
        </h2>

        {/* Internally Scrollable Bento Showcase Box */}
        <div className="poulo-scroll mt-10 max-h-[780px] overflow-y-auto rounded-2xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-4 pb-6 sm:p-6 sm:pb-8">
          {/* ROW 1: 3 Columns (Receipt Printer, Liquid Gauge, OTP Vault) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* 1. Cartivern Thermal Receipt Printer */}
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4">
              <ReplayHeader
                title="Prep Receipt Printer"
                onReplay={() => setReceiptKey((k) => k + 1)}
              />
              <div className="flex h-[170px] items-start justify-center overflow-hidden rounded-xl bg-[var(--p-card-deep)] p-3">
                <motion.div
                  key={receiptKey}
                  initial={{ y: -90, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full max-w-[190px] rounded-md border border-dashed border-[var(--p-border)] bg-[var(--p-card)] p-3 font-mono text-[10px] leading-[1.5] tracking-normal text-[var(--p-fg)] shadow-md"
                >
                  <div className="flex justify-between font-medium">
                    <span>CARTIVERN #1042</span>
                    <span className="text-[#adfa1d]">PAID</span>
                  </div>
                  <div className="my-1.5 border-t border-dashed border-[var(--p-border)]" />
                  <div className="text-[var(--p-muted)]">Method: Store Pickup</div>
                  <div className="text-[var(--p-muted)]">Slot: Sat 14:00–14:30</div>
                  <div className="text-[var(--p-muted)]">Zone: SG-238801</div>
                  <div className="mt-1.5 border-t border-dashed border-[var(--p-border)] pt-1 text-right font-medium">
                    STATUS: READY
                  </div>
                </motion.div>
              </div>
            </div>

            {/* 2. Liquid Capacity Gauge */}
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4">
              <ReplayHeader
                title="Slot Capacity Gauge"
                onReplay={() => setGaugeKey((k) => k + 1)}
              />
              <div className="flex h-[170px] items-center justify-center rounded-xl bg-[var(--p-card-deep)]">
                <div className="relative flex h-[126px] w-[126px] items-center justify-center overflow-hidden rounded-full border border-[var(--p-border)] bg-[var(--p-card)]">
                  <motion.div
                    key={gaugeKey}
                    initial={{ height: '24%' }}
                    animate={{ height: '78%' }}
                    transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 bottom-0 bg-[#18405f]/85"
                  />
                  <div className="relative z-10 text-center">
                    <div className="text-[24px] font-semibold leading-none text-white">
                      78%
                    </div>
                    <div className="mt-1 font-mono text-[9.5px] tracking-normal text-white/75">
                      SLOTS FILLED
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Cloudflare Zero-Trust OTP Vault */}
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4">
              <ReplayHeader
                title="Zero-Trust OTP Vault"
                onReplay={() => setVaultKey((k) => k + 1)}
              />
              <div className="flex h-[170px] flex-col items-center justify-center gap-3 rounded-xl bg-[var(--p-card-deep)] p-4">
                <div className="flex gap-1.5">
                  {['4', '8', '2', '9', '1', '0'].map((digit, i) => (
                    <motion.span
                      key={`${vaultKey}-${i}`}
                      initial={{ rotateX: 90, opacity: 0 }}
                      animate={{ rotateX: 0, opacity: 1 }}
                      transition={{ duration: 0.45, delay: i * 0.08 }}
                      className="flex h-10 w-8 items-center justify-center rounded-lg border border-[var(--p-border)] bg-[var(--p-card)] font-mono text-[15px] font-medium text-[var(--p-fg)]"
                    >
                      {digit}
                    </motion.span>
                  ))}
                </div>
                <span className="font-mono text-[10px] tracking-normal text-[#adfa1d]">
                  TUNNEL VERIFIED · EDGE SG
                </span>
              </div>
            </div>
          </div>

          {/* ROW 2: 2 Columns (ISR Latency Line Chart & Throughput Candlestick Chart) */}
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* 4. Line Forecast Chart */}
            <div className="rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4">
              <ReplayHeader
                title="Next.js + Payload ISR Latency"
                onReplay={() => setLineKey((k) => k + 1)}
              />
              <div className="flex h-[150px] items-end rounded-xl bg-[var(--p-card-deep)] p-4">
                <svg viewBox="0 0 320 100" className="h-full w-full overflow-visible">
                  <motion.path
                    key={lineKey}
                    d="M 0 82 Q 45 72, 80 58 T 160 44 T 240 28 T 320 14"
                    fill="none"
                    stroke="#adfa1d"
                    strokeWidth="2.2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <circle cx="320" cy="14" r="4" fill="#adfa1d" />
                </svg>
              </div>
            </div>

            {/* 5. Candlestick / Throughput Chart */}
            <div className="rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4">
              <ReplayHeader
                title="Daily Deployment Throughput"
                onReplay={() => setCandleKey((k) => k + 1)}
              />
              <div className="flex h-[150px] items-end justify-between gap-2 rounded-xl bg-[var(--p-card-deep)] px-5 py-4">
                {[38, 62, 48, 84, 70, 92, 65, 88, 76, 96].map((h, i) => (
                  <motion.div
                    key={`${candleKey}-${i}`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.55, delay: i * 0.05 }}
                    style={{ height: `${h}%`, transformOrigin: 'bottom' }}
                    className={`w-full rounded-sm ${
                      i % 3 === 0 ? 'bg-[#adfa1d]' : 'bg-[var(--p-fg)]/25'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* ROW 3: 2 Columns (Deploy Agent Lanes + Live Cartivern Slot Picker Mini) */}
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* 6. Deploy Agent Lanes */}
            <div className="rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4">
              <ReplayHeader
                title="Production Deploy Lanes"
                onReplay={() => setLaneKey((k) => k + 1)}
              />
              <div className="space-y-2.5 rounded-xl bg-[var(--p-card-deep)] p-4">
                {[
                  { label: 'Next.js Edge Build', pct: '100%' },
                  { label: 'PostgreSQL Pool Sync', pct: '92%' },
                  { label: 'Cloudflare R2 Media', pct: '86%' },
                ].map((lane, i) => (
                  <div key={`${laneKey}-${lane.label}`}>
                    <div className="mb-1 flex justify-between font-mono text-[10.5px] tracking-normal text-[var(--p-muted)]">
                      <span>{lane.label}</span>
                      <span className="text-[var(--p-fg)]">{lane.pct}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--p-surface)]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: lane.pct }}
                        transition={{ duration: 0.9, delay: i * 0.12 }}
                        className="h-full rounded-full bg-[var(--p-fg)]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. Live Interactive Cartivern Slot Picker Mini */}
            <div className="rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
                  Cartivern Cart Widget (Live)
                </span>
                <span className="rounded-full bg-[#adfa1d]/15 px-2 py-0.5 font-mono text-[10px] tracking-normal text-[#adfa1d]">
                  SHOPIFY OS 2.0
                </span>
              </div>
              <div className="rounded-xl bg-[var(--p-card-deep)] p-4">
                <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] p-1 text-[12px]">
                  {(['pickup', 'delivery'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSlotMode(mode)}
                      className={`rounded-full py-1.5 font-medium capitalize transition-colors ${
                        slotMode === mode
                          ? 'bg-[var(--p-fg)] text-[var(--p-bg)]'
                          : 'text-[var(--p-muted)]'
                      }`}
                    >
                      {mode === 'pickup' ? 'Store Pickup' : 'Local Delivery'}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['11:00 – 12:00', '14:00 – 14:30', '17:00 – 18:00'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSlotTime(t)}
                      className={`rounded-full border px-3 py-1 font-mono text-[11px] tracking-normal transition-colors ${
                        slotTime === t
                          ? 'border-[#adfa1d] bg-[#adfa1d]/15 text-[#adfa1d]'
                          : 'border-[var(--p-border)] text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <p className="mt-3 font-mono text-[10.5px] tracking-normal text-[var(--p-muted)]">
                  Selected: <span className="text-[var(--p-fg)]">{slotMode}</span> ·{' '}
                  <span className="text-[#adfa1d]">{slotTime}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
