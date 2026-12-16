'use client';

import React, { useState } from 'react';
import { ArrowUp, Plus, Sparkles } from 'lucide-react';
import type { CmsProfile } from '@/lib/cms-types';
import {
  SectionDividerTicks,
  generateHusniAiAnswer,
} from '@/components/poulo/PouloShell';

const QUICK_QUESTIONS = [
  'Tell me about Cartivern',
  'What is Husni’s main tech stack?',
  'Summarize his 5+ years of experience',
  'Is Husni open to remote roles?',
] as const;

export function AboutSection({ profile }: { profile: CmsProfile }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [showPresets, setShowPresets] = useState(false);

  const handleAsk = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setQuestion(trimmed);
    setAnswer(generateHusniAiAnswer(trimmed));
    setShowPresets(false);
  };

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 6A: ASK ME ANYTHING (Iridescent Orbit Border-Glow AI Input) */}
      <section
        id="about"
        aria-label="Ask me anything and About Husni"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="mx-auto max-w-[680px] text-center">
          <h2 className="text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
            Ask me anything about my work
          </h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(question);
            }}
            className="mt-7"
          >
            <div className="poulo-orbit-glow shadow-xl">
              <div className="relative z-10 flex items-center gap-2 rounded-[18.5px] bg-[var(--p-card)] px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => setShowPresets((p) => !p)}
                  aria-label="Toggle suggested prompts"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
                >
                  <Plus className="h-4 w-4" />
                </button>

                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about Cartivern, experience, or tech stack..."
                  className="w-full bg-transparent px-2 text-[15px] text-[var(--p-fg)] placeholder:text-[var(--p-muted)] focus:outline-none"
                />

                <button
                  type="submit"
                  aria-label="Submit question"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--p-fg)] text-[var(--p-bg)] transition-transform hover:scale-105"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </div>
          </form>

          {showPresets && (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleAsk(q)}
                  className="rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-3 py-1.5 text-[12.5px] text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)]/40 hover:text-[var(--p-fg)]"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {answer && (
            <div className="mt-5 rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5 text-left text-[14.5px] leading-[1.65] text-[var(--p-fg)]">
              <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-normal text-[#adfa1d]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Site Assistant</span>
              </div>
              {answer}
            </div>
          )}

          <p className="mt-3 font-mono text-[11.5px] tracking-normal text-[var(--p-muted)]">
            Answers are generated from Husni&apos;s verified projects, articles, and experience on this site.
          </p>
        </div>

        {/* SECTION 6B: ABOUT ME + ASYMMETRIC 3-PHOTO BENTO COLLAGE */}
        <div className="mt-24">
          <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
            About me
          </p>
          <h3 className="mt-4 max-w-3xl text-[26px] font-medium leading-[1.35] tracking-[-0.04em] text-[var(--p-fg)] sm:text-[32px]">
            I’m {profile.name}—a {profile.role} crafting production web, mobile, and enterprise systems across Singapore and Indonesia.
          </h3>

          <div className="mt-6 grid max-w-3xl grid-cols-1 gap-4 text-[15px] leading-[1.65] text-[var(--p-muted)] sm:grid-cols-2">
            <p>
              Over the past 5+ years, I&apos;ve bridged product design sensibilities with full-stack engineering rigor—shipping 15+ live systems from custom Shopify apps (Cartivern) and Payload CMS v3 portals to retail POS and mining HRIS.
            </p>
            <p>
              Currently building remote platforms at Archangel Digital Studios (Singapore) while writing deep-dive engineering notes on Next.js scalability, Cloudflare Zero Trust, and mobile architecture.
            </p>
          </div>

          {/* Asymmetric 3-Photo Bento Collage + 2 Architectural Spacer Tiles */}
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-12">
            {/* Photo 1: Husni Portrait */}
            <div className="col-span-2 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] md:col-span-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/husni-portrait-hd.jpg"
                alt="Husni Zayyin Ansori"
                loading="lazy"
                className="h-[280px] w-full object-cover object-top sm:h-[340px]"
              />
            </div>

            {/* Decorative Dark Grey Architectural Spacer Tile 1 */}
            <div
              aria-hidden="true"
              className="hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-surface)] md:col-span-2 md:block"
            />

            {/* Photo 2: Anyar Group Retail Engineering */}
            <div className="col-span-1 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] md:col-span-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/articles/career-journey/anyar-retail-photo.jpg"
                alt="Anyar Retail Indonesia engineering journey"
                loading="lazy"
                className="h-[240px] w-full object-cover sm:h-[340px]"
              />
            </div>

            {/* Photo 3: Stars Global Mining HRIS */}
            <div className="col-span-1 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] md:col-span-7">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/articles/career-journey/stars-global-photo.jpg"
                alt="Mining HRIS & Enterprise Engineering"
                loading="lazy"
                className="h-[240px] w-full object-cover sm:h-[280px]"
              />
            </div>

            {/* Decorative Dark Grey Architectural Spacer Tile 2 */}
            <div className="col-span-2 flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-surface)] p-6 md:col-span-5">
              <span className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
                CURRENTLY
              </span>
              <div>
                <p className="text-[22px] font-medium text-[var(--p-fg)]">
                  Archangel Digital (SG)
                </p>
                <p className="mt-1 text-[14px] text-[var(--p-muted)]">
                  Remote Software Engineer · Web, Mobile &amp; Shopify · {profile.location}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
