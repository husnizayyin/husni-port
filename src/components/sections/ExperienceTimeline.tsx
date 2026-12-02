'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, GraduationCap, MapPin } from 'lucide-react';
import type { CmsCareerEntry, CmsProfile } from '@/lib/cms-types';
import { cn } from '@/lib/utils';

interface ExperienceTimelineProps {
  experiences: CmsCareerEntry[];
  profile: CmsProfile;
}

export function ExperienceTimeline({ experiences, profile }: ExperienceTimelineProps) {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const activeRole = experiences[activeIdx];
  if (!activeRole) return null;

  return (
    <section
      id="experience"
      aria-label="Work Experience and Education"
      className="bg-white py-12 sm:py-20 dark:bg-[#0B0C0F]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="rounded-[32px] bg-[#F4F5F7] p-6 sm:p-10 lg:p-12 dark:bg-zinc-900/65">
          {/* Header */}
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-[42px] font-normal leading-[1.06] tracking-[-0.02em] text-[#111318] sm:text-[52px] dark:text-white">
              Work Experience
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#646973] sm:text-[15px] dark:text-zinc-400">
              5+ years of full-time remote, hybrid, and on-site software engineering across Singapore and Indonesia.
            </p>
          </div>

          {/* 2-Column Editorial Role Selector + Dossier */}
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left Role Tabs */}
            <div
              className="flex flex-col gap-2.5 lg:col-span-4"
              role="tablist"
              aria-label="Career roles"
            >
              {experiences.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={item.company}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIdx(idx)}
                    className={cn(
                      'group relative flex flex-col rounded-[20px] px-5 py-4 text-left transition-all',
                      isActive
                        ? 'bg-white text-[#111318] shadow-[0_4px_16px_-6px_rgba(17,19,24,0.08)] dark:bg-zinc-950 dark:text-white'
                        : 'bg-transparent text-[#646973] hover:bg-white/60 hover:text-[#111318] dark:text-zinc-400 dark:hover:bg-zinc-900/60 dark:hover:text-zinc-200'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-[#8B919E]">
                      <span>{item.period}</span>
                      <span>0{idx + 1}</span>
                    </div>
                    <div className="mt-1 text-sm font-semibold tracking-tight text-current">
                      {item.company}
                    </div>
                    <div className="mt-0.5 text-xs text-[#646973] dark:text-zinc-400">
                      {item.role}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Editorial Role Dossier */}
            <div className="lg:col-span-8">
              <div className="flex h-full flex-col justify-between rounded-[24px] bg-white p-6 shadow-[0_2px_10px_rgba(17,19,24,0.03)] sm:p-8 dark:bg-zinc-950/90">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeRole.company}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECEEF2] pb-4 dark:border-zinc-800">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#646973] dark:text-zinc-400">
                          <span className="font-semibold text-[#111318] dark:text-white">
                            {activeRole.period}
                          </span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {activeRole.location}
                          </span>
                          <span className="rounded-full bg-[#F4F5F7] px-2.5 py-0.5 text-[11px] font-medium text-[#111318] dark:bg-zinc-800 dark:text-zinc-200">
                            {activeRole.workMode}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {activeRole.metrics.map((m) => (
                            <div
                              key={m.label}
                              className="rounded-xl bg-[#F4F5F7] px-3 py-1.5 text-right dark:bg-zinc-900"
                            >
                              <div className="text-xs font-semibold text-[#111318] dark:text-white">
                                {m.value}
                              </div>
                              <div className="text-[10px] text-[#646973] dark:text-zinc-400">
                                {m.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5">
                        <h3 className="font-serif text-[28px] font-normal leading-tight text-[#111318] sm:text-[32px] dark:text-white">
                          {activeRole.role}{' '}
                          <span className="text-[#646973] dark:text-zinc-400">
                            · {activeRole.company}
                          </span>
                        </h3>
                        <p className="mt-2 text-sm font-medium text-[#111318] dark:text-zinc-200">
                          {activeRole.headline}
                        </p>
                        <p className="mt-2.5 text-[13.5px] leading-[1.7] text-[#525660] dark:text-zinc-400">
                          {activeRole.description}
                        </p>
                      </div>

                      <ul className="mt-5 space-y-2.5">
                        {activeRole.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2.5 text-[13px] leading-[1.65] text-[#525660] dark:text-zinc-300"
                          >
                            <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#111318] text-white dark:bg-white dark:text-[#111318]">
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[#ECEEF2] pt-5 dark:border-zinc-800">
                      {activeRole.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-[#F4F5F7] px-3 py-1 text-[11px] font-medium text-[#111318] dark:bg-zinc-900 dark:text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Education Foundation White Card */}
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-[24px] bg-white p-6 shadow-[0_1px_3px_rgba(17,19,24,0.03)] sm:flex-row sm:items-center sm:p-7 dark:bg-zinc-950/90">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111318] text-white dark:bg-white dark:text-[#111318]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#8B919E]">
                  Education
                </div>
                <h3 className="mt-1 font-serif text-[22px] font-normal leading-snug text-[#111318] sm:text-[24px] dark:text-white">
                  {profile.education.degree} · {profile.education.university}
                </h3>
                <p className="mt-1 text-[13px] text-[#525660] dark:text-zinc-400">
                  {profile.education.thesis}
                </p>
              </div>
            </div>
            <div className="shrink-0 rounded-[18px] bg-[#F4F5F7] px-5 py-3 text-left sm:text-right dark:bg-zinc-900">
              <div className="text-lg font-semibold text-[#111318] dark:text-white">
                GPA {profile.education.gpa}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#646973] dark:text-zinc-400">
                Informatics Engineering
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
