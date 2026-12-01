'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CircularPortfolioBadge } from '@/components/ui/CircularPortfolioBadge';

const FLOATING_SKILLS_ROW_1 = [
  { label: 'Next.js Web', rotate: '-rotate-3' },
  { label: 'Flutter Apps', rotate: 'rotate-2' },
  { label: 'Enterprise ERP', rotate: '-rotate-2' },
];

const FLOATING_SKILLS_ROW_2 = [
  { label: 'Shopify Liquid', rotate: 'rotate-2' },
  { label: 'React Native', rotate: '-rotate-2' },
  { label: 'PostgreSQL', rotate: 'rotate-3' },
];

function FourPointStar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

function GeometricBrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 4H17L23 11H11L5 4Z" />
      <path d="M5 15H17L23 22H11L5 15Z" />
    </svg>
  );
}

export function HeroSection() {
  return (
    <section
      id="top"
      aria-label="Hero Introduction"
      className="relative overflow-hidden bg-white pt-8 pb-6 sm:pt-12 sm:pb-10 lg:pt-12 lg:pb-10 dark:bg-[#0B0C0F]"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Balanced 3-Column Editorial Grid — Zero Overlap on Desktop */}
        <div className="grid grid-cols-1 items-stretch gap-y-8 lg:min-h-[650px] lg:grid-cols-[minmax(0,1fr)_minmax(340px,430px)_minmax(0,1fr)] lg:gap-x-6 xl:min-h-[700px] xl:grid-cols-[minmax(0,1fr)_460px_minmax(0,1fr)]">
          {/* LEFT COLUMN: Bold Metrics, Tilted Skill Pills, Circular Badge, Giant "I AM HUSNI" */}
          <div className="relative z-20 flex flex-col justify-between py-2 lg:py-4">
            <div>
              {/* Top Stats */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="flex items-start gap-10 sm:gap-14"
              >
                <div>
                  <div className="text-[36px] font-bold leading-none tracking-[-0.03em] text-[#111318] sm:text-[42px] xl:text-[46px] dark:text-white">
                    15+
                  </div>
                  <div className="mt-2 text-[13px] font-medium text-[#525660] sm:text-[14px] dark:text-zinc-400">
                    Systems Shipped
                  </div>
                </div>
                <div>
                  <div className="text-[36px] font-bold leading-none tracking-[-0.03em] text-[#111318] sm:text-[42px] xl:text-[46px] dark:text-white">
                    5+
                  </div>
                  <div className="mt-2 text-[13px] font-medium text-[#525660] sm:text-[14px] dark:text-zinc-400">
                    Years Experience
                  </div>
                </div>
              </motion.div>

              {/* Playfully Tilted Pill Cluster */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="mt-8 flex flex-col gap-3 sm:mt-9"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  {FLOATING_SKILLS_ROW_1.map((item) => (
                    <span
                      key={item.label}
                      className={`inline-flex items-center gap-1.5 rounded-full bg-[#F4F5F7] px-3.5 py-2 text-[12px] font-medium text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.05)] transition-transform duration-300 hover:rotate-0 sm:text-[13px] dark:bg-zinc-900 dark:text-zinc-200 ${item.rotate}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#111318] dark:bg-zinc-300" />
                      {item.label}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2.5 pl-2">
                  {FLOATING_SKILLS_ROW_2.map((item) => (
                    <span
                      key={item.label}
                      className={`inline-flex items-center gap-1.5 rounded-full bg-[#F4F5F7] px-3.5 py-2 text-[12px] font-medium text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.05)] transition-transform duration-300 hover:rotate-0 sm:text-[13px] dark:bg-zinc-900 dark:text-zinc-200 ${item.rotate}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#111318] dark:bg-zinc-300" />
                      {item.label}
                    </span>
                  ))}
                </div>
              </motion.div>

              {/* Circular Spinning "View Portfolio" Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.14 }}
                className="mt-8 hidden lg:block"
              >
                <CircularPortfolioBadge href="#work" />
              </motion.div>
            </div>

            {/* Bottom-Left Monumental Serif Display */}
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-8 hidden whitespace-nowrap font-serif text-[76px] font-medium uppercase leading-[0.9] tracking-[-0.025em] text-[#111318] lg:block xl:text-[104px] dark:text-white"
            >
              I AM
              <br />
              HUSNI
            </motion.h1>
          </div>

          {/* CENTER COLUMN: Dead-Center Cropped Portrait Cutout with Smooth Bottom Fade */}
          <div className="relative z-10 flex items-end justify-center overflow-hidden">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06 }}
              className="relative flex w-full items-end justify-center"
            >
              <img
                src="/husni-hero-cutout.png"
                alt="Husni Zayyin Ansori — Software Engineer"
                className="h-[460px] w-full max-w-[440px] object-cover object-top sm:h-[560px] lg:h-[650px] lg:max-w-none xl:h-[700px]"
              />
              {/* Soft bottom fade melting portrait cleanly into canvas */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/90 to-transparent sm:h-40 dark:from-[#0B0C0F] dark:via-[#0B0C0F]/90"
              />
            </motion.div>
          </div>

          {/* Mobile/Tablet Title & Badge Row (below portrait on < lg) */}
          <div className="relative z-20 -mt-14 flex items-end justify-between lg:hidden">
            <h1 className="font-serif text-[58px] font-medium uppercase leading-[0.92] tracking-[-0.02em] text-[#111318] sm:text-[74px] dark:text-white">
              I AM
              <br />
              HUSNI
            </h1>
            <CircularPortfolioBadge href="#work" className="mb-1" />
          </div>

          {/* RIGHT COLUMN: Role Title, Sparkle + Readable Bio, Bold Statement */}
          <div className="relative z-20 flex flex-col justify-between py-2 lg:items-end lg:py-4">
            {/* Top-Right Role Lockup */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="flex items-start gap-3.5 lg:self-end"
            >
              <GeometricBrandMark className="mt-2.5 h-7 w-7 shrink-0 text-[#111318] xl:h-8 xl:w-8 dark:text-white" />
              <div className="font-serif text-[42px] font-medium leading-[1.02] tracking-[-0.015em] text-[#111318] sm:text-[48px] xl:text-[56px] dark:text-white">
                Software
                <br />
                Engineer
              </div>
            </motion.div>

            {/* Middle-Right Sparkle & High-Contrast Editorial Intro */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="mt-8 flex max-w-[300px] flex-col items-start lg:my-auto lg:items-center lg:self-end lg:text-center"
            >
              <FourPointStar className="h-6 w-6 text-[#111318] dark:text-white" />
              <p className="mt-3.5 text-[14.5px] font-medium leading-[1.65] text-[#454A54] sm:text-[15.5px] dark:text-zinc-300">
                Hi, I&apos;m Husni — a Software Engineer with 5+ years of experience crafting scalable web, mobile, and enterprise systems.
              </p>
            </motion.div>

            {/* Bottom-Right Bold Value Statement */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="mt-8 text-[28px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111318] sm:text-[32px] lg:mt-0 lg:self-end lg:text-left xl:text-[38px] dark:text-white"
            >
              I Build
              <br />
              Systems That
              <br />
              Scale &amp; Perform
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
