'use client';

import React, { useMemo } from 'react';
import type { CmsTechItem } from '@/lib/cms-types';
import { resolveTechIcon } from '@/lib/tech-icons';
import { SectionDividerTicks } from '@/components/shell/SiteShell';

type StackGroupId = 'web' | 'shopify' | 'mobile' | 'backend';

const STACK_GROUPS: {
  id: StackGroupId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'web',
    title: 'Web & CMS',
    subtitle: 'Server-rendered storefronts, editorial platforms, and design systems',
  },
  {
    id: 'shopify',
    title: 'Shopify',
    subtitle: 'Online Store 2.0 apps, custom Liquid themes, and fulfillment logic',
  },
  {
    id: 'mobile',
    title: 'Mobile',
    subtitle: 'Offline-first field apps, POS clients, and native device bridges',
  },
  {
    id: 'backend',
    title: 'Backend & Infra',
    subtitle: 'APIs, relational databases, edge storage, and deployment ops',
  },
];

function classifyTech(item: CmsTechItem): StackGroupId {
  const name = item.name.toLowerCase();
  if (
    name.includes('shopify') ||
    name.includes('liquid') ||
    name.includes('remix') ||
    name.includes('polaris')
  ) {
    return 'shopify';
  }
  if (item.category === 'mobile') {
    return 'mobile';
  }
  if (
    item.category === 'frontend' ||
    name.includes('payload') ||
    name.includes('wix')
  ) {
    return 'web';
  }
  return 'backend';
}

export function TechMatrix({ techStack }: { techStack: CmsTechItem[] }) {
  const grouped = useMemo(() => {
    const map: Record<StackGroupId, CmsTechItem[]> = {
      web: [],
      shopify: [],
      mobile: [],
      backend: [],
    };
    for (const item of techStack) {
      map[classifyTech(item)].push(item);
    }
    return map;
  }, [techStack]);

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 6D: MY STACK (4 Clear Categories) */}
      <section
        id="stack"
        aria-label="Production Tech Stack"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
            My Stack
          </p>
          <h2 className="mt-2 text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
            Production tools by domain
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--p-muted)]">
            Technologies I ship and maintain in active web, Shopify, mobile, and enterprise systems.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {STACK_GROUPS.map((group) => {
            const items = grouped[group.id];
            if (items.length === 0) return null;
            return (
              <div
                key={group.id}
                className="rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-6"
              >
                <div className="flex items-baseline justify-between gap-2 border-b border-[var(--p-border)] pb-4">
                  <div>
                    <h3 className="text-[18px] font-medium text-[var(--p-fg)]">
                      {group.title}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-[1.5] text-[var(--p-muted)]">
                      {group.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tracking-normal text-[var(--p-muted)]">
                    {String(items.length).padStart(2, '0')}
                  </span>
                </div>

                <ul className="mt-4 flex flex-wrap gap-2">
                  {items.map((tech) => {
                    const Icon = resolveTechIcon(tech.iconKey);
                    return (
                      <li
                        key={tech.name}
                        title={tech.role}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] px-3 py-2 text-[13px] text-[var(--p-fg)]"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[var(--p-muted)]" />
                        <span className="font-medium">{tech.name}</span>
                        {tech.role && (
                          <span className="hidden font-mono text-[10.5px] tracking-normal text-[var(--p-muted)] sm:inline">
                            · {tech.role}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
