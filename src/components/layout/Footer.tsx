'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bot, Check, Copy } from 'lucide-react';
import type { CmsProfile } from '@/lib/cms-types';
import { SectionDividerTicks } from '@/components/shell/SiteShell';
import { trackEvent } from '@/lib/analytics';

export function Footer({ profile }: { profile: CmsProfile }) {
  const [agentMode, setAgentMode] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    trackEvent('contact_click', {
      method: 'copy_email',
      location: 'footer',
    });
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
- Cartivern: Pickup & Delivery (Shopify App, OS 2.0, Remix, TypeScript, Prisma)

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
        <div className="px-6 py-12 text-center sm:px-10 sm:py-20 lg:py-24">
          <p
            style={{ fontFamily: 'var(--font-reenie), "Reenie Beanie", cursive' }}
            className="animate-hw-wipe font-hand mx-auto max-w-2xl text-[32px] leading-[1.15] tracking-[-0.02em] text-[var(--p-fg)] sm:text-[40px]"
          >
            &ldquo;The best code quietly makes everyday operations reliable for the people who rely on it.&rdquo;
          </p>
        </div>

        <SectionDividerTicks />

        {/* Optional Raw Markdown View for AI Agents */}
        {agentMode && (
          <div className="border-b border-[var(--p-border)] bg-[var(--p-card-deep)] p-6 sm:p-10">
            <div className="mb-3 flex items-center justify-between font-mono text-[12px] tracking-normal text-[var(--brand-text)]">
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
        <div className="grid grid-cols-1 gap-10 px-6 py-12 sm:px-10 sm:py-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="#home"
              aria-label="Back to top"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--p-border)] bg-[var(--p-card)] text-[18px] font-semibold text-[var(--p-fg)]"
            >
              H.
            </Link>
            <p className="mt-4 max-w-xs text-[14px] leading-[1.6] text-[var(--p-muted)]">
              {profile.name}, {profile.role}. {profile.availability}.
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2 font-mono text-[12px] tracking-normal text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--brand-text)]" />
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
                { label: 'Sitemap', href: '/sitemap' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="flex min-h-[44px] items-center py-2 text-[14.5px] text-[var(--p-fg)]/85 transition-colors hover:text-[var(--p-fg)]"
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
                    onClick={() =>
                      trackEvent('contact_click', {
                        method: s.label.toLowerCase(),
                        location: 'footer',
                        destination_url: s.href,
                      })
                    }
                    className="flex min-h-[44px] items-center py-2 text-[14.5px] text-[var(--p-fg)]/85 transition-colors hover:text-[var(--p-fg)]"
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
                  onClick={() => {
                    trackEvent('cv_download', {
                      location: 'footer',
                      file_name: 'CV-Husni-Zayyin-Ansori.pdf',
                    });
                    trackEvent('click_resume', { location: 'footer' });
                  }}
                  className="flex min-h-[44px] items-center py-2 text-[14.5px] text-[var(--p-fg)]/85 transition-colors hover:text-[var(--p-fg)]"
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
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2 text-[11.5px] text-[var(--p-fg)] transition-colors hover:border-[var(--brand-text)]"
          >
            <Bot className="h-3.5 w-3.5 text-[var(--brand-text)]" />
            <span>{agentMode ? 'Hide AI agent view' : 'View as AI agent'}</span>
          </button>

          <span suppressHydrationWarning>© {new Date().getFullYear()} {profile.location}</span>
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
