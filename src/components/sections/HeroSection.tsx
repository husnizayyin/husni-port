'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { IconType } from 'react-icons';
import {
  SiFlutter,
  SiKotlin,
  SiLaravel,
  SiNextdotjs,
  SiReact,
  SiShopify,
  SiSwift,
} from 'react-icons/si';
import { CircularPortfolioBadge } from '@/components/ui/CircularPortfolioBadge';

interface HeroSkillPill {
  label: string;
  Icon: IconType;
  color: string;
  rotate: string;
}

const FLOATING_SKILL_ROWS: HeroSkillPill[][] = [
  [
    { label: 'Next JS', Icon: SiNextdotjs, color: '#111318', rotate: '-rotate-2' },
    { label: 'Flutter', Icon: SiFlutter, color: '#02569B', rotate: 'rotate-2' },
    { label: 'Laravel', Icon: SiLaravel, color: '#FF2D20', rotate: '-rotate-2' },
  ],
  [
    { label: 'React Native', Icon: SiReact, color: '#0EA5E9', rotate: 'rotate-1' },
    { label: 'React Js', Icon: SiReact, color: '#0EA5E9', rotate: '-rotate-2' },
  ],
  [
    { label: 'Swift', Icon: SiSwift, color: '#F05138', rotate: '-rotate-2' },
    { label: 'Kotlin', Icon: SiKotlin, color: '#7F52FF', rotate: 'rotate-2' },
    { label: 'Shopify', Icon: SiShopify, color: '#65A30D', rotate: '-rotate-1' },
  ],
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

              {/* Balanced 3-Row Tech Pill Cluster with Brand Icons */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="mt-8 flex flex-col gap-2.5 sm:mt-9"
              >
                {FLOATING_SKILL_ROWS.map((row, rowIdx) => (
                  <div
                    key={rowIdx}
                    className={`flex flex-wrap items-center gap-2 ${rowIdx === 1 ? 'pl-3' : ''}`}
                  >
                    {row.map(({ label, Icon, color, rotate }) => (
                      <span
                        key={label}
                        className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#ECEEF2] bg-[#F6F7F9] px-3.5 py-1.5 text-[12.5px] font-medium text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.04)] transition-transform duration-300 hover:rotate-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 ${rotate}`}
                      >
                        <Icon
                          className="h-3.5 w-3.5 shrink-0"
                          style={{
                            color: color === '#111318' ? 'currentColor' : color,
                          }}
                        />
                        <span>{label}</span>
                      </span>
                    ))}
                  </div>
                ))}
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
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              aria-hidden="true"
              className="mt-8 hidden whitespace-nowrap font-serif text-[76px] font-medium uppercase leading-[0.9] tracking-[-0.025em] text-[#111318] lg:block xl:text-[104px] dark:text-white"
            >
              I AM
              <br />
              HUSNI
            </motion.p>
          </div>

          {/* CENTER COLUMN: Dead-Center Cropped Portrait Cutout with Smooth Bottom Fade */}
          <div className="relative z-10 flex items-end justify-center overflow-hidden">
            <div className="relative flex w-full items-end justify-center">
              <Image
                src="/husni-hero-cutout.png"
                alt="Husni Zayyin Ansori — Senior Full-Stack Software Engineer"
                width={1200}
                height={1484}
                priority
                fetchPriority="high"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 440px, 460px"
                className="h-[460px] w-full max-w-[440px] object-cover object-top sm:h-[560px] lg:h-[650px] lg:max-w-none xl:h-[700px]"
              />
              {/* Soft bottom fade melting portrait cleanly into canvas */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/90 to-transparent sm:h-40 dark:from-[#0B0C0F] dark:via-[#0B0C0F]/90"
              />
            </div>
          </div>

          {/* Mobile/Tablet Title & Badge Row (below portrait on < lg) */}
          <div className="relative z-20 -mt-14 flex items-end justify-between lg:hidden">
            <p
              aria-hidden="true"
              className="font-serif text-[58px] font-medium uppercase leading-[0.92] tracking-[-0.02em] text-[#111318] sm:text-[74px] dark:text-white"
            >
              I AM
              <br />
              HUSNI
            </p>
            <CircularPortfolioBadge href="#work" className="mb-1" />
          </div>

          {/* RIGHT COLUMN: Role Title, Sparkle + Readable Bio, Bold Statement */}
          <div className="relative z-20 flex flex-col justify-between py-2 lg:items-end lg:py-4">
            {/* Top-Right Role Lockup — Single Line, Shifted Slightly Left */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="flex items-center gap-3 lg:self-start lg:-ml-6 xl:-ml-8"
            >
              <GeometricBrandMark className="h-6 w-6 shrink-0 text-[#111318] xl:h-7 xl:w-7 dark:text-white" />
              <div className="whitespace-nowrap font-serif text-[34px] font-medium leading-none tracking-[-0.015em] text-[#111318] sm:text-[40px] lg:text-[38px] xl:text-[44px] dark:text-white">
                Software Engineer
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

        {/* Authoritative SEO H1 & GEO Answer-First Positioning Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22 }}
          className="mt-8 border-t border-[#ECEEF2] pt-8 sm:mt-10 sm:pt-10 dark:border-zinc-800/80"
        >
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <h1 className="font-serif text-[34px] font-medium leading-[1.08] tracking-[-0.02em] text-[#111318] sm:text-[42px] lg:text-[46px] dark:text-white">
                Senior Full-Stack Software Engineer — Next.js, Payload CMS &amp; Enterprise Systems
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[14.5px] leading-[1.7] text-[#454A54] sm:text-[15px] dark:text-zinc-300">
                Husni Zayyin Ansori is a Senior Full-Stack Software Engineer with 5+ years of experience shipping 15+ production web, mobile, and commerce systems—specializing in Next.js, TypeScript, Payload CMS v3, Flutter, PostgreSQL, and custom Shopify apps for global and Singapore teams.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href="#work"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
                >
                  <span>Selected Case Studies</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/articles"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-xs font-medium text-[#111318] transition-colors hover:border-[#111318] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600"
                >
                  <span>Engineering Articles</span>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
