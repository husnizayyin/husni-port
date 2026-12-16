'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bot, Check, Copy } from 'lucide-react';
import type { CmsProfile } from '@/lib/cms-types';
import { useTheme } from '@/context/ThemeProvider';
import { SectionDividerTicks } from '@/components/shell/SiteShell';
import { ThreeFooterGlyphs } from '@/components/three/ThreeFooterGlyphs';

const ASCII_ART = `
                      ....::::::::::::....
               ..::'''                    '''::..
            .::'      ___  _   _  ____  _   _  ___ '::.
          .::'       / / || | | |/ ___|| \\ | ||_ _|  '::.
         ::'        / /  || |_| |\\___ \\|  \\| | | |     '::
        ::         / /   ||  _  | ___) | |\\  | | |       ::
        ::        /_/    ||_| |_||____/|_| \\_||___|      ::
         ::.          ENGINEERED FOR REAL OPERATIONS   .::
          '::.      NEXT.JS · FLUTTER · SHOPIFY      .::'
            '::..                                ..::'
               ''::....                    ....::''
                      ''''::::::::::::''''
`;

export function Footer({ profile }: { profile: CmsProfile }) {
  const { theme } = useTheme();
  const [agentMode, setAgentMode] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(profile.email).catch(() => {});
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const agentMarkdown = `# ${profile.name} (${profile.handle})
Role: Senior Full-Stack Software Engineer (5+ years)
Location: ${profile.location} (${profile.timezone})
Availability: ${profile.availability}
Email: ${profile.email}

## Flagship Experiment
- Cartivern — Easy Delivery & Pickup (Shopify App Store, OS 2.0, Remix, TypeScript, Prisma)

## Production Track
- Archangel Digital Studios (Singapore, Remote): 6 live platforms (ParentGuide SG, SGAT Temple & Mobile, Tora Tora Tora, Delish SG, Jiang Education)
- PT Stars Global Resources / Sinar Terang Mandiri Tbk: Mining HRIS Facial Attendance & Automated Payroll (+30% efficiency)
- PT Anyar Retail Indonesia (Anyar Group): 4 production apps (Daily A Team Flutter, Triwarna & RKM React Native, Daily Enterprise ERP)

## Core Stack
Next.js 15 · React · TypeScript · Payload CMS v3 · Flutter · React Native · Laravel · PostgreSQL · Shopify Liquid/Remix · Cloudflare R2 & Zero Trust`;

  return (
    <footer
      id="contact"
      aria-label="Footer and Contact"
      className="relative overflow-hidden bg-[var(--p-bg)] text-[var(--p-fg)]"
    >
      <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
        <SectionDividerTicks />

        {/* Handwritten Quote in Reenie Beanie with Pen-Stroke Wipe Reveal */}
        <div className="px-6 pt-20 pb-10 text-center sm:px-10 sm:pt-28">
          <p
            style={{ fontFamily: 'var(--font-reenie), "Reenie Beanie", cursive' }}
            className="animate-hw-wipe font-hand mx-auto max-w-2xl text-[32px] leading-[1.15] tracking-[-0.02em] text-[var(--p-fg)] sm:text-[40px]"
          >
            &ldquo;The best code quietly makes everyday operations effortless for the people who rely on it.&rdquo;
          </p>
        </div>

        {/* Interactive Three.js WebGL Glyph Field + ASCII Art Overlay */}
        <div className="relative overflow-hidden px-4 pb-12">
          <ThreeFooterGlyphs theme={theme} />
          <pre
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-auto flex w-fit select-none items-center justify-center font-mono text-[7.5px] leading-[1.25] tracking-normal text-[var(--p-muted)]/55 sm:text-[10.5px]"
          >
            {ASCII_ART}
          </pre>
        </div>

        <SectionDividerTicks />

        {/* Optional Raw Markdown View for AI Agents */}
        {agentMode && (
          <div className="border-b border-[var(--p-border)] bg-[var(--p-card-deep)] p-6 sm:p-10">
            <div className="mb-3 flex items-center justify-between font-mono text-[12px] tracking-normal text-[#adfa1d]">
              <span>AGENT-READABLE MARKDOWN (/llms.txt)</span>
              <button
                type="button"
                onClick={() => setAgentMode(false)}
                className="text-[var(--p-muted)] hover:text-[var(--p-fg)]"
              >
                Close ×
              </button>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[12.5px] leading-[1.6] tracking-normal text-[var(--p-fg)]">
              {agentMarkdown}
            </pre>
          </div>
        )}

        {/* Footer Nav Bar: Brand Mark Left + Menu & Contact Columns Right */}
        <div className="grid grid-cols-1 gap-10 px-6 py-16 sm:px-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="#home"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--p-border)] bg-[var(--p-card)] text-[18px] font-semibold text-[var(--p-fg)]"
            >
              H.
            </Link>
            <p className="mt-4 max-w-xs text-[14px] leading-[1.6] text-[var(--p-muted)]">
              {profile.name} — {profile.role}. {profile.availability}.
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2 font-mono text-[12px] tracking-normal text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#adfa1d]" />
                  <span>Copied {profile.email}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{profile.email}</span>
                </>
              )}
            </button>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <p className="font-mono text-[11.5px] uppercase tracking-normal text-[var(--p-muted)]">
              Menu
            </p>
            <ul className="mt-4 flex flex-col divide-y divide-[var(--p-border)]">
              {[
                { label: 'Home', href: '/#home' },
                { label: 'Works', href: '/#work' },
                { label: 'Experiments', href: '/#experiments' },
                { label: 'Articles', href: '/articles' },
                { label: 'Services', href: '/services/shopify-nextjs-developer' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="block py-2.5 text-[14.5px] text-[var(--p-fg)]/85 transition-colors hover:text-[var(--p-fg)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11.5px] uppercase tracking-normal text-[var(--p-muted)]">
              Contact
            </p>
            <ul className="mt-4 flex flex-col divide-y divide-[var(--p-border)]">
              {profile.socials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block py-2.5 text-[14.5px] text-[var(--p-fg)]/85 transition-colors hover:text-[var(--p-fg)]"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block py-2.5 text-[14.5px] text-[var(--p-fg)]/85 transition-colors hover:text-[var(--p-fg)]"
                >
                  Download CV
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Center Micro-Bar + [View as AI agent] Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--p-border)] px-6 py-5 font-mono text-[12px] tracking-normal text-[var(--p-muted)] sm:px-10">
          <span>Designed &amp; built by {profile.shortName}</span>

          <button
            type="button"
            onClick={() => setAgentMode((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-3.5 py-1.5 text-[11.5px] text-[var(--p-fg)] transition-colors hover:border-[#adfa1d]"
          >
            <Bot className="h-3.5 w-3.5 text-[#adfa1d]" />
            <span>{agentMode ? 'Hide AI agent view' : 'View as AI agent'}</span>
          </button>

          <span>© {new Date().getFullYear()} {profile.location}</span>
        </div>
      </div>

      {/* Giant Edge-to-Edge Cropped Watermark ("husni") */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden pt-4 text-center"
      >
        <div className="-mb-[0.16em] text-[28vw] font-bold leading-[0.78] tracking-[-0.06em] text-[var(--p-fg)]/[0.04]">
          husni
        </div>
      </div>
    </footer>
  );
}
