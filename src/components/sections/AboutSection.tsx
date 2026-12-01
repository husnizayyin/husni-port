'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check, Globe } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { CircularPortfolioBadge } from '@/components/ui/CircularPortfolioBadge';

const ABOUT_STATS = [
  { value: '15+', label: 'Live Systems' },
  { value: '5+', label: 'Years Experience' },
  { value: '3,766+', label: 'GitHub Commits' },
  { value: '27+', label: 'Public Repos' },
] as const;

const ABOUT_CHECKLIST = [
  '5+ Years of Production Engineering',
  'Focused on Web, Mobile & Enterprise Systems',
  'Next.js, Flutter, React Native, Laravel & Shopify',
  'Remote Software Engineer · Archangel Digital (SG)',
] as const;

export function AboutSection() {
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
            {/* LEFT COLUMN: Editorial Bio + 2x2 White Stat Cards */}
            <div className="flex flex-col justify-between lg:col-span-4">
              <div>
                <h2 className="font-serif text-[38px] font-normal leading-none tracking-[-0.015em] text-[#111318] sm:text-[44px] dark:text-white">
                  About Me
                </h2>
                <p className="mt-5 text-[13.5px] leading-[1.7] text-[#525660] dark:text-zinc-400">
                  I&apos;m a Software Engineer based in {PROFILE.location} with a passion for crafting reliable, scalable digital products. Over the past 5+ years, I&apos;ve helped teams across Singapore and Indonesia turn complex operations into fast web portals, cross-platform mobile apps, and internal ERP/HRIS systems.
                </p>
              </div>

              {/* 2x2 White Stat Grid */}
              <div className="mt-8 grid grid-cols-2 gap-3.5">
                {ABOUT_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-[20px] bg-white p-5 shadow-[0_1px_3px_rgba(17,19,24,0.03)] dark:bg-zinc-950/90"
                  >
                    <div className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#111318] sm:text-[32px] dark:text-white">
                      {stat.value}
                    </div>
                    <div className="mt-2 text-[12px] text-[#646973] dark:text-zinc-400">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MIDDLE COLUMN: White Impact Card + Framed Portrait */}
            <div className="lg:col-span-4">
              <div className="flex h-full flex-col justify-between rounded-[24px] bg-white p-5 shadow-[0_2px_10px_rgba(17,19,24,0.03)] dark:bg-zinc-950/90">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111318] text-white dark:bg-white dark:text-[#111318]">
                    <Globe className="h-5 w-5" />
                  </div>

                  <div className="mt-4 flex items-center gap-3.5">
                    <div className="shrink-0 text-[34px] font-semibold leading-none tracking-[-0.03em] text-[#111318] dark:text-white">
                      +30%
                    </div>
                    <p className="text-[11.5px] leading-[1.45] text-[#646973] dark:text-zinc-400">
                      Operational efficiency gained via automated mining payroll &amp; biometric HRIS
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-end justify-center overflow-hidden rounded-[18px] bg-[#ECEEF2] px-4 pt-5 dark:bg-zinc-900">
                  <img
                    src="/husni-hero-cutout.png"
                    alt="Husni Zayyin Ansori Portrait"
                    loading="lazy"
                    className="h-[250px] w-auto object-contain object-bottom sm:h-[270px]"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Spinning Badge + Journey Story + Hairline + Checklist */}
            <div className="flex flex-col justify-between lg:col-span-4 lg:py-2">
              <div>
                <CircularPortfolioBadge
                  href={PROFILE.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  label="DOWNLOAD CV • VIEW RESUME • "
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
                  <p className="text-[13px] leading-[1.68] text-[#525660] dark:text-zinc-400">
                    My journey in software engineering began at {PROFILE.education.university}, building an integrated Warehouse &amp; Courier Management System—turning curiosity for real-world operations into a full-stack craft.
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-[#E2E5EB] pt-6 dark:border-zinc-800">
                <ul className="space-y-3">
                  {ABOUT_CHECKLIST.map((item) => (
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
