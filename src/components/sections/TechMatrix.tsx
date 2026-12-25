'use client';

import React, { useMemo } from 'react';
import type { CmsTechItem } from '@/lib/cms-types';
import { resolveTechIcon } from '@/lib/tech-icons';
import { SectionDividerTicks } from '@/components/shell/SiteShell';

type StackGroupId = 'web' | 'mobile' | 'cms' | 'database' | 'ai' | 'tools' | 'cloud';

const STACK_GROUPS: {
  id: StackGroupId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'web',
    title: 'Web',
    subtitle: 'Frontend frameworks, server-side APIs, and full-stack runtimes',
  },
  {
    id: 'mobile',
    title: 'Mobile',
    subtitle: 'Cross-platform Flutter and React Native apps, plus native Android and iOS',
  },
  {
    id: 'cms',
    title: 'CMS',
    subtitle: 'Commerce storefronts, content platforms, and custom site builders',
  },
  {
    id: 'database',
    title: 'Database',
    subtitle: 'Relational, document, and realtime data stores',
  },
  {
    id: 'ai',
    title: 'AI Tools',
    subtitle: 'LLM workflows, automation agents, and generative pipelines',
  },
  {
    id: 'tools',
    title: 'Tools',
    subtitle: 'Version control, containers, design, and delivery workflow',
  },
  {
    id: 'cloud',
    title: 'Cloud Computing',
    subtitle: 'Cloud platforms, edge networks, and managed infrastructure',
  },
];

const EXTRA_WEB_ITEMS: CmsTechItem[] = [
  { name: 'Golang', category: 'backend', color: '#00ADD8', role: '', iconKey: 'SiGo' },
  { name: 'Rust', category: 'backend', color: '#DEA584', role: '', iconKey: 'SiRust' },
  { name: 'Express.js', category: 'backend', color: '#FFFFFF', role: '', iconKey: 'SiExpress' },
  { name: 'Spring', category: 'backend', color: '#6DB33F', role: '', iconKey: 'SiSpring' },
];

const EXTRA_DATABASE_ITEMS: CmsTechItem[] = [
  { name: 'MySQL', category: 'database', color: '#4479A1', role: '', iconKey: 'SiMysql' },
  { name: 'SQLite', category: 'database', color: '#003B57', role: '', iconKey: 'SiSqlite' },
  { name: 'MongoDB', category: 'database', color: '#16A34A', role: '', iconKey: 'SiMongodb' },
  { name: 'Oracle', category: 'database', color: '#F80000', role: '', iconKey: 'SiOracle' },
];

const AI_TOOLS_ITEMS: CmsTechItem[] = [
  { name: 'Claude', category: 'tools', color: '#D97757', role: '', iconKey: 'SiAnthropic' },
  { name: 'Gemini', category: 'tools', color: '#4285F4', role: '', iconKey: 'SiGooglegemini' },
  { name: 'OpenAI', category: 'tools', color: '#10A37F', role: '', iconKey: 'SiOpenai' },
  { name: '9Router', category: 'tools', color: '#71717A', role: '', iconKey: 'TbRouter' },
  { name: 'n8n', category: 'tools', color: '#EA4B71', role: '', iconKey: 'SiN8n' },
  { name: 'ComfyUI', category: 'tools', color: '#A855F7', role: '', iconKey: 'TbSparkles' },
];

const EXTRA_CLOUD_ITEMS: CmsTechItem[] = [
  { name: 'AWS', category: 'tools', color: '#FF9900', role: '', iconKey: 'TbBrandAws' },
  { name: 'Cloudflare', category: 'tools', color: '#F38020', role: '', iconKey: 'SiCloudflare' },
  { name: 'Microsoft Azure', category: 'tools', color: '#0078D4', role: '', iconKey: 'TbBrandAzure' },
  { name: 'DigitalOcean', category: 'tools', color: '#0080FF', role: '', iconKey: 'SiDigitalocean' },
];

function classifyTech(item: CmsTechItem): StackGroupId {
  const name = item.name.toLowerCase();
  if (item.category === 'mobile') {
    return 'mobile';
  }
  if (
    item.category === 'platform' ||
    name.includes('shopify') ||
    name.includes('liquid') ||
    name.includes('wix') ||
    name.includes('payload')
  ) {
    return 'cms';
  }
  if (
    item.category === 'database' ||
    name.includes('postgres') ||
    name.includes('mysql') ||
    name.includes('sql') ||
    name.includes('firebase') ||
    name.includes('mongodb') ||
    name.includes('neon') ||
    name.includes('prisma')
  ) {
    return 'database';
  }
  if (
    name.includes('google cloud') ||
    name.includes('vercel') ||
    name.includes('aws') ||
    name.includes('cloudflare') ||
    name.includes('azure') ||
    name.includes('digitalocean')
  ) {
    return 'cloud';
  }
  if (item.category === 'tools') {
    return 'tools';
  }
  return 'web';
}

function formatTechName(name: string): string {
  if (name.toLowerCase().includes('wix')) {
    return 'Wix';
  }
  return name;
}

export function TechMatrix({ techStack }: { techStack: CmsTechItem[] }) {
  const grouped = useMemo(() => {
    const map: Record<StackGroupId, CmsTechItem[]> = {
      web: [],
      mobile: [],
      cms: [],
      database: [],
      ai: [...AI_TOOLS_ITEMS],
      tools: [],
      cloud: [],
    };
    const seen = new Set<string>(AI_TOOLS_ITEMS.map((t) => t.name.toLowerCase()));

    for (const item of techStack) {
      const key = formatTechName(item.name).toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      map[classifyTech(item)].push(item);
    }

    for (const webItem of EXTRA_WEB_ITEMS) {
      const key = webItem.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        map.web.push(webItem);
      }
    }

    for (const dbItem of EXTRA_DATABASE_ITEMS) {
      const key = dbItem.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        map.database.push(dbItem);
      }
    }

    for (const cloudItem of EXTRA_CLOUD_ITEMS) {
      const key = cloudItem.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        map.cloud.push(cloudItem);
      }
    }

    return map;
  }, [techStack]);

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 6D: MY STACK (7 Clear Categories) */}
      <section
        id="stack"
        aria-label="Production Tech Stack"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
            My Stack
          </p>
          <h2 className="mt-2 text-[32px] font-medium leading-[42px] tracking-[-0.03em] text-[var(--p-fg)]">
            Languages, frameworks, and tools I ship with.
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--p-muted)]">
            Grouped by layer—from web and mobile apps to CMS platforms, databases, AI tools, and cloud infrastructure.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {STACK_GROUPS.map((group) => {
            const items = grouped[group.id];
            if (items.length === 0) return null;
            return (
              <div
                key={group.id}
                className={`rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-6 ${
                  group.id === 'cloud' ? 'md:col-span-2' : ''
                }`}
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
                  <span className="shrink-0 font-mono text-[12px] tracking-normal text-[var(--p-muted)]">
                    {String(items.length).padStart(2, '0')}
                  </span>
                </div>

                <ul className="mt-4 flex flex-wrap gap-2">
                  {items.map((tech) => {
                    const Icon = resolveTechIcon(tech.iconKey);
                    const displayName = formatTechName(tech.name);
                    return (
                      <li
                        key={tech.name}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] px-3 py-2 text-[13px] text-[var(--p-fg)]"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[var(--p-muted)]" />
                        <span className="font-medium">{displayName}</span>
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
