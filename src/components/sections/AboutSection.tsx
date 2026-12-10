'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Check, Globe } from 'lucide-react';
import type { CmsProfile } from '@/lib/cms-types';
import { CircularPortfolioBadge } from '@/components/ui/CircularPortfolioBadge';
import { trackEvent } from '@/lib/analytics';

const ABOUT_STATS = [
  { value: '15+', label: 'Production Launches' },
  { value: '5+ Yrs', label: 'Shipping Live Apps' },
  { value: '4+', label: 'Industries Served' },
  { value: 'SG & ID', label: 'Cross-Border Teams' },
] as const;

const ABOUT_USPS = [
  'End-to-End Ownership — Web, Mobile & Backend',
  'Fast Time-to-Market Without Agency Bloat',
  'Proven Across Retail, F&B, Mining & Logistics',
  'Seamless Remote Delivery (APAC & EU Overlap)',
] as const;

export function AboutSection({ profile }: { profile: CmsProfile }) {
  return (
    <section
      id="about"
      aria-label="About Me"
      className="bg-white py-8 sm:py-12 lg:py-14 dark:bg-[#0B0C0F]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55 }}
          className="rounded-[32px] bg-[#F4F5F7] p-6 sm:p-10 lg:p-12 dark:bg-zinc-900/65"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* LEFT COLUMN: Outcome-Driven Positioning + Buyer-Focused 2x2 Stats */}
            <div className="flex flex-col justify-between lg:col-span-4">
              <div>
                <h2 className="font-serif text-[38px] font-medium leading-none tracking-[-0.015em] text-[#111318] sm:text-[44px] dark:text-white">
                  About Me
                </h2>
                <p className="mt-5 text-[14px] leading-[1.7] text-[#454A54] dark:text-zinc-300">
                  Most teams lose months to slow handoffs between web, mobile, and backend developers. Over the past 5+ years, I&apos;ve helped founders and enterprises across Singapore and Indonesia ship 15+ production platforms—turning complex operations into fast, revenue-ready software.
                </p>
              </div>

              {/* 2x2 White Stat Grid */}
              <div className="mt-8 grid grid-cols-2 gap-3.5">
                {ABOUT_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-[20px] bg-white p-5 shadow-[0_1px_3px_rgba(17,19,24,0.03)] dark:bg-zinc-950/90"
                  >
                    <div className="text-[26px] font-bold leading-none tracking-[-0.03em] text-[#111318] sm:text-[30px] dark:text-white">
                      {stat.value}
                    </div>
                    <div className="mt-2 text-[12px] font-medium text-[#646973] dark:text-zinc-400">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MIDDLE COLUMN: White Business Impact Card + Closer Portrait Framing */}
            <div className="lg:col-span-4">
              <div className="flex h-full flex-col justify-between rounded-[24px] bg-white p-5 shadow-[0_2px_10px_rgba(17,19,24,0.03)] dark:bg-zinc-950/90">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111318] text-white dark:bg-white dark:text-[#111318]">
                    <Globe className="h-5 w-5" />
                  </div>

                  <div className="mt-4 flex items-center gap-3.5">
                    <div className="shrink-0 text-[38px] font-bold leading-none tracking-[-0.03em] text-[#111318] dark:text-white">
                      2x
                    </div>
                    <p className="text-[12px] font-medium leading-[1.45] text-[#525660] dark:text-zinc-400">
                      Faster time-to-market by owning Web, Mobile &amp; Backend under one roof
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-end justify-center overflow-hidden rounded-[18px] bg-[#ECEEF2] pt-4 dark:bg-zinc-900">
                  <Image
                    src="/husni-hero-cutout.png"
                    alt="Husni Zayyin Ansori Portrait"
                    width={1200}
                    height={1484}
                    loading="lazy"
                    sizes="(max-width: 1024px) 100vw, 380px"
                    className="h-[275px] w-full object-cover object-top sm:h-[295px]"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Spinning CTA Badge + Strong Hire-Me USP + Buyer Checklist */}
            <div className="flex flex-col justify-between lg:col-span-4 lg:py-2">
              <div>
                <CircularPortfolioBadge
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  label="DOWNLOAD CV • HIRE ME • "
                  onClick={() =>
                    trackEvent('cv_download', {
                      location: 'about',
                      cv_url: profile.cvUrl,
                    })
                  }
                />

                <div className="mt-8 flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111318] text-white dark:bg-white dark:text-[#111318]"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
                      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                    </svg>
                  </span>
                  <p className="text-[13.5px] leading-[1.68] text-[#454A54] dark:text-zinc-300">
                    <strong className="font-semibold text-[#111318] dark:text-white">
                      Hire one senior engineer instead of a fragmented team.
                    </strong>{' '}
                    I take products from architecture to live launch across Next.js, Flutter, Laravel, and Shopify—built to scale from day one.
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-[#E2E5EB] pt-6 dark:border-zinc-800">
                <ul className="space-y-3">
                  {ABOUT_USPS.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-[13px] font-medium text-[#111318] dark:text-zinc-200"
                    >
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#111318] text-white dark:bg-white dark:text-[#111318]">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
