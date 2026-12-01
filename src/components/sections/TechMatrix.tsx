'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TECH_CATEGORIES, TECH_STACK, type TechCategory } from '@/data/techStack';
import {
  setBenchCategory,
  triggerBenchTech,
  useWorkstationState,
} from '@/components/figures/workstation-bench/store';
import { cn } from '@/lib/utils';

const GROUPED_CATEGORIES = TECH_CATEGORIES.filter((c) => c.id !== 'all');

export function TechMatrix({ benchFigure }: { benchFigure?: React.ReactNode }) {
  const [activeCategory, setActiveCategory] = useState<TechCategory>('all');
  const { techName: selectedTech } = useWorkstationState();

  const handleSelectCategory = (catId: TechCategory) => {
    setActiveCategory(catId);
    setBenchCategory(catId);
  };

  const visibleGroups =
    activeCategory === 'all'
      ? GROUPED_CATEGORIES
      : GROUPED_CATEGORIES.filter((c) => c.id === activeCategory);

  return (
    <section
      id="stack"
      aria-label="Technology Stack"
      className="border-b border-zinc-200/80 py-16 sm:py-24 dark:border-zinc-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-[#7B6CF6]" />
              <span>04 / Stack &amp; Bench</span>
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl dark:text-white">
              Core stack &amp; daily bench.
            </h2>
          </div>

          {/* Filter Pills synced to Fig 01 */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter technologies">
            {TECH_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectCategory(cat.id)}
                  className={cn(
                    'relative rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors',
                    active
                      ? 'text-white dark:text-zinc-950'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="tech-category-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-zinc-950 dark:bg-white"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Isometric Developer Workstation */}
        {benchFigure ? <div className="mt-10">{benchFigure}</div> : null}

        {/* Clean Technical Spec Ledger (Replaces cluttered 33-card grid) */}
        <div className="mt-8 divide-y divide-zinc-200/80 overflow-hidden rounded-3xl border border-zinc-200/90 bg-white dark:divide-zinc-800/80 dark:border-zinc-800/90 dark:bg-zinc-900/50">
          {visibleGroups.map((group) => {
            const items = TECH_STACK.filter((item) => item.category === group.id);
            return (
              <div
                key={group.id}
                className="grid grid-cols-1 gap-3 px-5 py-4 sm:px-6 sm:py-5 lg:grid-cols-12 lg:items-center"
              >
                <div className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-500 lg:col-span-3 dark:text-zinc-400">
                  {group.label}
                </div>
                <div className="flex flex-wrap gap-2 lg:col-span-9">
                  {items.map((tech) => {
                    const Icon = tech.Icon;
                    const isSelected = selectedTech === tech.name;
                    return (
                      <button
                        key={tech.name}
                        type="button"
                        onClick={() => triggerBenchTech(tech.name, tech.category)}
                        title={tech.role}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                          isSelected
                            ? 'border-[#FF5C1A] bg-orange-50 text-zinc-950 dark:border-[#FF5C1A] dark:bg-orange-950/30 dark:text-white'
                            : 'border-zinc-200/90 bg-zinc-50/80 text-zinc-800 hover:border-zinc-400 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-200 dark:hover:border-zinc-600'
                        )}
                      >
                        <Icon
                          className="h-3.5 w-3.5 shrink-0"
                          style={{
                            color:
                              tech.color === '#18181B' ? 'currentColor' : tech.color,
                          }}
                        />
                        <span>{tech.name}</span>
                      </button>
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
