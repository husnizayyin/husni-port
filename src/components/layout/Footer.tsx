'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUp, ArrowUpRight, Check, Copy, FileText } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import type { CmsProfile } from '@/lib/cms-types';
import { trackEvent } from '@/lib/analytics';

const SOCIAL_ICONS: Record<
  CmsProfile['socials'][number]['id'],
  React.ComponentType<{ className?: string }>
> = {
  linkedin: FaLinkedinIn,
  github: SiGithub,
  x: FaXTwitter,
};

const FOOTER_LINKS = [
  { label: 'About Me', href: '/#about' },
  { label: 'Services', href: '/services/shopify-nextjs-developer' },
  { label: 'Projects', href: '/#work' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Articles', href: '/articles' },
  { label: 'Stack', href: '/#stack' },
] as const;

export function Footer({ profile }: { profile: CmsProfile }) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(profile.email).catch(() => {});
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
    trackEvent('contact_click', {
      channel: 'copy_email',
      location: 'footer',
    });
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="contact"
      aria-label="Contact and Footer"
      className="bg-white pt-10 pb-12 sm:pt-16 sm:pb-16 dark:bg-[#0B0C0F]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Signature Dark Obsidian Editorial CTA Card */}
        <div className="relative overflow-hidden rounded-[32px] bg-[#111318] px-6 py-12 text-center text-white sm:px-12 sm:py-16 lg:px-20 lg:py-20 dark:bg-zinc-900">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>{profile.availability} · {profile.location} ({profile.timezone})</span>
          </div>

          <h2 className="mx-auto mt-6 max-w-2xl font-serif text-[38px] font-normal leading-[1.08] tracking-[-0.02em] text-white sm:text-[50px] lg:text-[58px]">
            Let&apos;s Build Something
            <br />
            Remarkable Together.
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
            Open to full-time software engineering roles and select technical engagements across web platforms, iOS/Android apps, and enterprise systems.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`mailto:${profile.email}`}
              onClick={() =>
                trackEvent('contact_click', {
                  channel: 'email',
                  location: 'footer',
                })
              }
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#111318] transition-colors hover:bg-zinc-200"
            >
              <span>{profile.email}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-medium text-white transition-colors hover:bg-white/10"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Email Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Email</span>
                </>
              )}
            </button>

            <a
              href={profile.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent('cv_download', {
                  location: 'footer',
                  cv_url: profile.cvUrl,
                });
                trackEvent('click_resume', {
                  location: 'footer',
                  cv_url: profile.cvUrl,
                });
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-medium text-white transition-colors hover:bg-white/10"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Download CV</span>
            </a>
          </div>

          <div className="mt-9 flex items-center justify-center gap-3">
            {profile.socials.map((s) => {
              const Icon = SOCIAL_ICONS[s.id];
              return (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  onClick={() =>
                    trackEvent('contact_click', {
                      channel: s.id,
                      location: 'footer',
                      destination: s.href,
                    })
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-300 transition-all hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#111318]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Minimal Editorial Colophon */}
        <div className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-[#ECEEF2] pt-8 sm:flex-row dark:border-zinc-900">
          <div className="flex items-center gap-3">
            <span className="font-serif text-[22px] font-medium text-[#111318] dark:text-white">
              Husni
            </span>
            <span className="text-xs text-[#8B919E]">·</span>
            <span className="text-xs text-[#646973] dark:text-zinc-400">
              © {new Date().getFullYear()} {profile.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#646973] dark:text-zinc-400">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="transition-colors hover:text-[#111318] dark:hover:text-white"
              >
                {item.label}
              </Link>
            ))}

            <button
              type="button"
              onClick={handleBackToTop}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#111318] transition-opacity hover:opacity-70 dark:text-white"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
