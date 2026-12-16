'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useTheme } from '@/context/ThemeProvider';
import { SectionDividerTicks } from '@/components/shell/SiteShell';
import { ThreeDigitSphere } from '@/components/three/ThreeDigitSphere';

const FISHEYE_LOGOS = [
  {
    name: 'HS Budiman',
    logo: '/logos/budiman.png',
    size: 'h-16 w-16 p-2.5 opacity-60',
    bg: 'bg-white',
  },
  {
    name: 'Delish SG',
    logo: '/logos/delish.png',
    size: 'h-[72px] w-[72px] p-3 opacity-75',
    bg: 'bg-white',
  },
  {
    name: 'Sinar Terang Mandiri',
    logo: '/logos/stm.jpg',
    size: 'h-[82px] w-[82px] p-2 opacity-90',
    bg: 'bg-white',
  },
  {
    name: 'Archangel Digital SG',
    logo: '/logos/archangel.png',
    size: 'h-24 w-24 p-3 opacity-100 ring-2 ring-[var(--p-fg)]/20',
    bg: 'bg-white',
  },
  {
    name: 'Anyar Group',
    logo: '/logos/anyar.svg',
    size: 'h-[82px] w-[82px] p-3 opacity-90',
    bg: 'bg-white',
  },
  {
    name: 'Cartivern',
    logo: '/logos/cartivern.png',
    size: 'h-[72px] w-[72px] p-2.5 opacity-75',
    bg: 'bg-white',
  },
  {
    name: 'ParentGuide SG',
    logo: '/logos/parentguide.png',
    size: 'h-16 w-16 p-2.5 opacity-60',
    bg: 'bg-white',
  },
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
  const { theme } = useTheme();
  const [centerIdx, setCenterIdx] = useState(3);
  const dragStartX = useRef<number | null>(null);
  const [receiptKey, setReceiptKey] = useState(0);
  const [gaugeKey, setGaugeKey] = useState(0);
  const [vaultKey, setVaultKey] = useState(0);
  const [lineKey, setLineKey] = useState(0);
  const [candleKey, setCandleKey] = useState(0);
  const [laneKey, setLaneKey] = useState(0);
  const [slotMode, setSlotMode] = useState<'pickup' | 'delivery'>('pickup');
  const [slotTime, setSlotTime] = useState('14:00 – 14:30');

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

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 2: 3D DRAGGABLE CYLINDER LOGO CAROUSEL ("Led impactful initiatives at") */}
      <section
        aria-label="Companies and initiatives"
        className="px-6 py-16 sm:px-10 sm:py-20"
      >
        <div className="flex flex-col items-center">
          <h2 className="text-center text-[16px] font-medium text-[var(--p-muted)]">
            Led impactful initiatives at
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
                  className="group absolute flex flex-col items-center gap-2.5 focus:outline-none"
                >
                  <div
                    className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-[var(--p-border)] p-3 shadow-md transition-all duration-300 ${item.bg} ${
                      abs === 0 ? 'ring-2 ring-[#adfa1d]/60' : ''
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

      {/* SECTION 3: EDITORIAL STATEMENT + INTERACTIVE 7-COMPONENT BENTO GALLERY */}
      <section
        aria-label="Interactive Component Gallery"
        className="px-6 py-20 sm:px-10 sm:py-24"
      >
        <h2 className="max-w-4xl text-[clamp(30px,4vw,48px)] font-medium leading-[1.18] tracking-[-0.04em] text-[var(--p-fg)]">
          Engineered systems and components directly rooted in real operations—from consumer storefronts to internal ERP.
        </h2>

        {/* Internally Scrollable Bento Showcase Box */}
        <div className="ui-scroll mt-10 max-h-[780px] overflow-y-auto rounded-2xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-4 pb-6 sm:p-6 sm:pb-8">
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

            {/* 3. Three.js 3D Digit Sphere Vault */}
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4">
              <ReplayHeader
                title="3D Zero-Trust Vault"
                onReplay={() => setVaultKey((k) => k + 1)}
              />
              <div className="relative overflow-hidden rounded-xl bg-[var(--p-card-deep)]">
                <ThreeDigitSphere spinBoost={vaultKey} theme={theme} />
                <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9.5px] tracking-normal text-[#adfa1d]">
                  THREE.JS · EDGE VAULT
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
