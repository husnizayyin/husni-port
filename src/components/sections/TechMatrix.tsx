'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CMS_TECH_CATEGORIES,
  type CmsTechCategory,
  type CmsTechItem,
} from '@/lib/cms-types';
import { resolveTechIcon } from '@/lib/tech-icons';
import { cn } from '@/lib/utils';

const GROUPED_CATEGORIES = CMS_TECH_CATEGORIES.filter((c) => c.id !== 'all');

export function TechMatrix({ techStack }: { techStack: CmsTechItem[] }) {
  const [activeCategory, setActiveCategory] = useState<CmsTechCategory>('all');

  const visibleGroups =
    activeCategory === 'all'
      ? GROUPED_CATEGORIES
      : GROUPED_CATEGORIES.filter((c) => c.id === activeCategory);

  return (
    <section
      id="stack"
      aria-label="Technology Stack"
      className="bg-white py-16 sm:py-24 dark:bg-[#0B0C0F]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-[42px] font-normal leading-[1.06] tracking-[-0.02em] text-[#111318] sm:text-[52px] dark:text-white">
            Tools &amp; Technologies
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#646973] sm:text-[15px] dark:text-zinc-400">
            The production frameworks, mobile SDKs, databases, and commerce ecosystems I ship with daily.
          </p>
        </div>

        {/* Monochrome Category Filter Pills */}
        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
          role="tablist"
          aria-label="Filter technologies"
        >
          {CMS_TECH_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  'relative rounded-full px-4 py-2 text-xs font-medium transition-colors',
                  active
                    ? 'text-white dark:text-[#111318]'
                    : 'bg-[#F4F5F7] text-[#525660] hover:text-[#111318] dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="editorial-tech-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#111318] dark:bg-white"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Grouped Editorial Stack Ledger */}
        <div className="mt-10 divide-y divide-[#ECEEF2] overflow-hidden rounded-[28px] border border-[#ECEEF2] bg-[#F8F9FA] dark:divide-zinc-800/80 dark:border-zinc-800/80 dark:bg-zinc-900/50">
          {visibleGroups.map((group) => {
            const items = techStack.filter((item) => item.category === group.id);
            return (
              <div
                key={group.id}
                className="grid grid-cols-1 gap-4 px-6 py-5 sm:px-8 sm:py-6 lg:grid-cols-12 lg:items-center"
              >
                <div className="font-serif text-[20px] font-normal text-[#111318] lg:col-span-3 dark:text-white">
                  {group.label}
                </div>
                <div className="flex flex-wrap gap-2 lg:col-span-9">
                  {items.map((tech) => {
                    const Icon = resolveTechIcon(tech.iconKey);
                    return (
                      <div
                        key={tech.name}
                        title={tech.role}
                        className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.04)] transition-transform hover:-translate-y-0.5 dark:bg-zinc-950 dark:text-zinc-200"
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#111318] opacity-80 dark:text-zinc-300" />
                        <span>{tech.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
