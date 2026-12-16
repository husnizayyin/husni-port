'use client';

import React from 'react';
import type { CmsTechItem } from '@/lib/cms-types';
import { resolveTechIcon } from '@/lib/tech-icons';
import { useTheme } from '@/context/ThemeProvider';
import { SectionDividerTicks } from '@/components/shell/SiteShell';
import { ThreeSkillConstellation } from '@/components/three/ThreeSkillConstellation';

export function TechMatrix({ techStack }: { techStack: CmsTechItem[] }) {
  const { theme } = useTheme();

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 6D: MY STACK (6x5 Monochrome Brand Icon Grid + Three.js 3D Skill Constellation) */}
      <section
        id="stack"
        aria-label="My Stack and 3D Skill Constellation"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
              My Stack
            </p>
            <h2 className="mt-2 text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
              Tools &amp; 3D engineering constellation
            </h2>
          </div>
          <span className="font-mono text-[11.5px] tracking-normal text-[var(--p-muted)]">
            THREE.JS · DRAG SPHERE TO ORBIT
          </span>
        </div>

        {/* 6x5 Monochrome Brand Icon Grid */}
        <div className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">
          {techStack.slice(0, 30).map((tech) => {
            const Icon = resolveTechIcon(tech.iconKey);
            return (
              <div
                key={tech.name}
                title={tech.role}
                className="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] px-3 py-5 text-center transition-colors hover:border-[var(--p-fg)]/35"
              >
                <Icon className="h-6 w-6 text-[var(--p-muted)] transition-colors group-hover:text-[var(--p-fg)]" />
                <span className="truncate text-[12px] text-[var(--p-muted)] group-hover:text-[var(--p-fg)]">
                  {tech.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* True Three.js WebGL 3D Skill Constellation */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card-deep)]">
          <ThreeSkillConstellation theme={theme} />
        </div>
      </section>
    </div>
  );
}
