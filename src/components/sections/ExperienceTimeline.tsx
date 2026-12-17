'use client';

import React from 'react';
import type { CmsCareerEntry, CmsProfile } from '@/lib/cms-types';
import { SectionDividerTicks } from '@/components/shell/SiteShell';

interface ExperienceTimelineProps {
  experiences: CmsCareerEntry[];
  profile: CmsProfile;
}

export function ExperienceTimeline({ experiences, profile }: ExperienceTimelineProps) {
  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 6C: JOURNEY (Minimalist 4-Column Career Table) */}
      <section
        id="experience"
        aria-label="Career Journey and Education"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
          Journey
        </p>
        <h2 className="mt-2 text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
          Career track across Singapore &amp; Indonesia
        </h2>

        <div className="mt-10 divide-y divide-[var(--p-border)] border-y border-[var(--p-border)]">
          {experiences.map((item) => (
            <div
              key={`${item.company}-${item.period}`}
              className="grid grid-cols-1 gap-2 py-5 text-[15px] sm:grid-cols-12 sm:items-baseline sm:gap-4"
            >
              <div className="font-medium text-[var(--p-fg)] sm:col-span-4">
                {item.role}
              </div>
              <div className="text-[var(--p-muted)] sm:col-span-3">
                {item.company}
              </div>
              <div className="text-[var(--p-muted)] sm:col-span-3">
                {item.location} · {item.workMode}
              </div>
              <div className="font-mono text-[13px] tracking-normal text-[var(--p-muted)] sm:col-span-2 sm:text-right">
                {item.period}
              </div>
            </div>
          ))}

          {/* Education Row (only if populated) */}
          {profile.education?.degree && (
            <div className="grid grid-cols-1 gap-2 py-5 text-[15px] sm:grid-cols-12 sm:items-baseline sm:gap-4">
              <div className="font-medium text-[var(--p-fg)] sm:col-span-4">
                {profile.education.degree}
              </div>
              <div className="text-[var(--p-muted)] sm:col-span-3">
                {profile.education.university}
              </div>
              <div className="text-[var(--p-muted)] sm:col-span-3">
                Surabaya, Indonesia
              </div>
              <div className="font-mono text-[13px] tracking-normal text-[var(--p-muted)] sm:col-span-2 sm:text-right">
                GPA {profile.education.gpa}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
