'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Loader2, Plus } from 'lucide-react';
import type { ChatArticlePreview, CmsProfile } from '@/lib/cms-types';
import { SectionDividerTicks } from '@/components/shell/SiteShell';
import { ThreeLiquidMetalRim } from '@/components/three/ThreeLiquidMetalRim';
import {
  ChatArticleCards,
  ChatMessageContent,
} from '@/components/shell/ChatMessageContent';

const QUICK_QUESTIONS = [
  'Tell me about Cartivern',
  'What articles has Husni written?',
  'How can I contact or hire Husni?',
  'Summarize his experience in Singapore & Indonesia',
] as const;

interface ChatItem {
  role: 'user' | 'assistant';
  text: string;
  sources?: { title: string; url: string }[];
  articles?: ChatArticlePreview[];
}

export function AboutSection({ profile }: { profile: CmsProfile }) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [hoveredPhoto, setHoveredPhoto] = useState<number | null>(null);

  const handleAsk = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || loading) return;

    const nextHistory = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setQuestion('');
    setShowPresets(false);
    setLoading(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, history: nextHistory }),
      });
      const data = (await res.json()) as {
        answer?: string;
        sources?: { title: string; url: string }[];
        articles?: ChatArticlePreview[];
        error?: string;
      };

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            data.answer ||
            data.error ||
            `Sorry, the assistant is taking a quick breather. You can reach Husni directly at ${profile.email}.`,
          sources: data.sources || [],
          articles: data.articles || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Sorry, the assistant is temporarily unavailable. You can explore projects at /#work or reach out at ${profile.email}.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      {/* SECTION 6A: ASK ME ANYTHING (Multi-Turn Thread + Orbit Border-Glow Input) */}
      <section
        id="about"
        aria-label="Ask me anything and About Husni"
        className="scroll-mt-24 px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="mx-auto max-w-[720px]">
          <h2 className="text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
            Ask me anything...
          </h2>

          {/* Multi-turn Chat Thread with Proper Bubbles & Clickable Links */}
          {messages.length > 0 && (
            <div className="mt-8 space-y-4">
              {messages.map((msg, idx) =>
                msg.role === 'user' ? (
                  <div key={idx} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-[var(--p-fg)] px-4 py-2.5 text-[14.5px] font-medium text-[var(--p-bg)] shadow-sm">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={idx} className="flex items-start gap-3">
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-[11px] font-semibold text-[var(--p-fg)]">
                      H
                    </span>
                    <div className="min-w-0 max-w-[88%] rounded-2xl rounded-tl-sm border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-3.5 text-[14.5px] text-[var(--p-fg)] shadow-sm">
                      <ChatMessageContent text={msg.text} />
                      <ChatArticleCards articles={msg.articles} />

                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--p-border)] pt-3">
                          {msg.sources.map((src) => (
                            <Link
                              key={`${src.url}-${src.title}`}
                              href={src.url}
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] px-2.5 py-1 font-mono text-[11px] tracking-normal text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)]/40 hover:text-[var(--p-fg)]"
                            >
                              <span className="max-w-[210px] truncate">{src.title}</span>
                              <ArrowUpRight className="h-3 w-3 shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}

              {loading && (
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-[11px] font-semibold text-[var(--p-fg)]">
                    H
                  </span>
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2.5 text-[13.5px] text-[var(--p-muted)]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Looking through the site...</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Three.js Liquid Metal Shader Rim Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(question);
            }}
            className="mt-8"
          >
            <ThreeLiquidMetalRim>
              <div className="flex flex-col gap-3 rounded-[18.2px] bg-[var(--p-card)] px-4 py-3.5 focus-within:ring-2 focus-within:ring-[var(--brand-text)]">
                <label
                  htmlFor="ask-husni-input"
                  className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]"
                >
                  Ask about Husni&apos;s work
                </label>
                <input
                  id="ask-husni-input"
                  name="question"
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about my work, articles, Cartivern, or contact..."
                  className="w-full bg-transparent text-[15px] text-[var(--p-fg)] placeholder:text-[var(--p-muted)] focus:outline-none"
                />

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowPresets((p) => !p)}
                    aria-label="Toggle suggested prompts"
                    aria-expanded={showPresets}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>

                  <button
                    type="submit"
                    disabled={loading || !question.trim()}
                    aria-label="Submit question"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-fg)] text-[var(--p-bg)] transition-transform hover:scale-105 disabled:opacity-40"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowUp className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </ThreeLiquidMetalRim>
          </form>

          {showPresets && (
            <div className="mt-3 flex flex-wrap gap-2">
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

          <p className="mt-3 text-center font-mono text-[11.5px] tracking-normal text-[var(--p-muted)]">
            Replies are based on the work and writing published on this site.
          </p>
        </div>

        {/* SECTION 6B: ABOUT ME + ASYMMETRIC 3-PHOTO BENTO COLLAGE */}
        <div className="mt-24">
          <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
            About me
          </p>
          <h3 className="mt-4 max-w-3xl text-[26px] font-medium leading-[1.35] tracking-[-0.04em] text-[var(--p-fg)] sm:text-[32px]">
            I’m {profile.name}, a {profile.role} crafting production web, mobile, and enterprise systems across Singapore and Indonesia.
          </h3>

          <div className="mt-6 grid max-w-3xl grid-cols-1 gap-4 text-[15px] leading-[1.65] text-[var(--p-muted)] sm:grid-cols-2">
            <p>
              Full-stack engineer with a product designer&apos;s eye. Over 5+ years, I&apos;ve shipped 15+ production systems, from custom Shopify apps and Payload CMS portals to retail POS and HRIS.
            </p>
            <p>
              Currently building digital platforms remotely at Archangel Digital Studios in Singapore. Outside of client work, I write engineering notes on what I build and learn in production.
            </p>
          </div>

          {/* Asymmetric 4-Photo Bento Collage with Blur-to-Sharp Reveal & Sibling Dim */}
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, filter: 'blur(10px)', scale: 1.03 }}
              whileInView={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setHoveredPhoto(0)}
              onMouseLeave={() => setHoveredPhoto(null)}
              className={`col-span-2 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] transition-opacity duration-300 md:col-span-4 ${
                hoveredPhoto !== null && hoveredPhoto !== 0 ? 'opacity-50' : 'opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/husni-portrait-hd.webp"
                alt="Husni Zayyin Ansori"
                width={900}
                height={1125}
                loading="lazy"
                decoding="async"
                className="h-[280px] w-full object-cover object-top sm:h-[340px]"
              />
            </motion.div>

            {/* Center Candid Coding Photo */}
            <motion.div
              initial={{ opacity: 0, filter: 'blur(10px)', scale: 1.03 }}
              whileInView={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setHoveredPhoto(3)}
              onMouseLeave={() => setHoveredPhoto(null)}
              className={`col-span-1 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] transition-opacity duration-300 md:col-span-3 ${
                hoveredPhoto !== null && hoveredPhoto !== 3 ? 'opacity-50' : 'opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/studio/husni-coding-desk.jpg"
                alt="Husni Zayyin Ansori coding at desk"
                width={800}
                height={1000}
                loading="lazy"
                decoding="async"
                className="h-[240px] w-full object-cover object-center sm:h-[340px]"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, filter: 'blur(10px)', scale: 1.03 }}
              whileInView={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setHoveredPhoto(1)}
              onMouseLeave={() => setHoveredPhoto(null)}
              className={`col-span-1 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] transition-opacity duration-300 md:col-span-5 ${
                hoveredPhoto !== null && hoveredPhoto !== 1 ? 'opacity-50' : 'opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/articles/career-journey/anyar-retail-photo.jpg"
                alt="Anyar Retail Indonesia engineering journey"
                width={1000}
                height={750}
                loading="lazy"
                decoding="async"
                className="h-[240px] w-full object-cover sm:h-[340px]"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, filter: 'blur(10px)', scale: 1.03 }}
              whileInView={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setHoveredPhoto(2)}
              onMouseLeave={() => setHoveredPhoto(null)}
              className={`col-span-1 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] transition-opacity duration-300 md:col-span-7 ${
                hoveredPhoto !== null && hoveredPhoto !== 2 ? 'opacity-50' : 'opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/articles/career-journey/stars-global-photo.jpg"
                alt="Mining HRIS & Enterprise Engineering"
                width={1200}
                height={750}
                loading="lazy"
                decoding="async"
                className="h-[240px] w-full object-cover sm:h-[280px]"
              />
            </motion.div>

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
