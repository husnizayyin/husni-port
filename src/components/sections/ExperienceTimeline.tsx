'use client';

import React from 'react';
import type { CmsCareerEntry } from '@/lib/cms-types';
import { SectionDividerTicks } from '@/components/shell/SiteShell';

interface ExperienceTimelineProps {
  experiences: CmsCareerEntry[];
}

function formatWorkMode(workMode: string): 'Remote' | 'On-Site' {
  return workMode.toLowerCase().includes('remote') ? 'Remote' : 'On-Site';
}

function CompanyLogo({ company }: { company: string }) {
  const key = company.toLowerCase();

  let logoSrc: string | null = null;
  if (key.includes('archangel')) {
    logoSrc = '/logos/archangel.png';
  } else if (key.includes('stars')) {
    logoSrc = '/logos/stars-global.jpg';
  } else if (key.includes('anyar')) {
    logoSrc = '/logos/anyar-retail.jpg';
  } else if (key.includes('budiman')) {
    logoSrc = '/logos/budiman.png';
  } else if (key.includes('media baru')) {
    logoSrc = '/logos/media-baru.jpg';
  }

  if (logoSrc) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--p-border)] bg-white/95 p-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          alt={`${company} logo`}
          width={32}
          height={32}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain grayscale contrast-125 transition-all duration-300 group-hover:grayscale-0"
        />
      </span>
    );
  }

  const initials = company
    .replace(/^PT\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--p-border)] bg-[var(--p-surface)] font-mono text-[11px] font-medium text-[var(--p-fg)]">
      {initials}
    </span>
  );
}

export function ExperienceTimeline({ experiences }: ExperienceTimelineProps) {
  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 6C: JOURNEY (Minimalist 4-Column Career Table) */}
      <section
        id="experience"
        aria-label="Career Journey"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
          Journey
        </p>
        <h2 className="mt-2 text-[32px] font-medium leading-[42px] tracking-[-0.03em] text-[var(--p-fg)]">
          Career track across Singapore &amp; Indonesia
        </h2>

        <div className="mt-10 divide-y divide-[var(--p-border)] border-y border-[var(--p-border)]">
          {experiences.map((item) => (
            <div
              key={`${item.company}-${item.period}`}
              className="group grid grid-cols-1 gap-3 py-5 text-[15px] lg:grid-cols-12 lg:items-center lg:gap-4"
            >
              <div className="flex items-center gap-3 font-medium text-[var(--p-fg)] lg:col-span-4">
                <CompanyLogo company={item.company} />
                <span>{item.company}</span>
              </div>
              <div className="text-[var(--p-muted)] lg:col-span-3">
                {item.role}
              </div>
              <div className="text-[var(--p-muted)] lg:col-span-3">
                {item.location} · {formatWorkMode(item.workMode)}
              </div>
              <div className="font-mono text-[13px] whitespace-nowrap tracking-normal text-[var(--p-muted)] lg:col-span-2 lg:text-right">
                {item.period}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
