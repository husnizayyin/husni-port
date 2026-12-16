'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Loader2, MessageCircle, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '@/context/ThemeProvider';
import { PROFILE } from '@/data/profile';
import { ChatMessageContent } from '@/components/shell/ChatMessageContent';
import { cn } from '@/lib/utils';

const SPY_SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Works' },
  { id: 'experiments', label: 'Experiments' },
  { id: 'about', label: 'Ask & About' },
  { id: 'stack', label: 'My Stack' },
  { id: 'articles', label: 'Articles' },
] as const;

const SUGGESTED_PROMPTS = [
  'Tell me about Cartivern',
  'What is Husni’s main tech stack?',
  'Summarize his 5+ years of experience',
  'Is Husni open to remote roles?',
] as const;

export function generateHusniAiAnswer(question: string): string {
  const q = question.toLowerCase();
  if (q.includes('cartivern') || q.includes('shopify')) {
    return 'Cartivern is Husni’s Shopify app for local delivery and store pickup management, built with Remix, TypeScript, Online Store 2.0 Theme App Extensions, Shopify Functions, and Prisma. Built for any business on Shopify, it handles date and time slots, lead times, cutoff hours, postal-code delivery zones, slot capacity limits, order tagging, and printable packing lists.';
  }
  if (q.includes('stack') || q.includes('tech') || q.includes('tool')) {
    return 'Husni ships daily with Next.js 15, React, TypeScript, Payload CMS v3, Flutter, React Native, Laravel, PostgreSQL, MS SQL Server, Shopify Liquid/Remix, Docker, and Cloudflare (R2, Tunnels, Zero Trust).';
  }
  if (q.includes('experience') || q.includes('career') || q.includes('year') || q.includes('work')) {
    return 'Husni has 5+ years of production experience across Singapore & Indonesia: currently Remote Software Engineer at Archangel Digital Studios (SG, 6 live products), previously Full Stack Developer at PT Stars Global Resources / Sinar Terang Mandiri Tbk (Mining HRIS & Payroll, +30% efficiency), and 3+ years as Mobile Developer at PT Anyar Retail Indonesia (Anyar Group, 4 retail ERP & loyalty apps).';
  }
  if (q.includes('remote') || q.includes('hire') || q.includes('open') || q.includes('contact')) {
    return `Yes! Husni is ${PROFILE.availability}, based in ${PROFILE.location} (${PROFILE.timezone}) with seamless APAC & EU overlap. Reach him directly at ${PROFILE.email} or download his CV from the navbar/footer.`;
  }
  return `Husni Zayyin Ansori is a Senior Full-Stack Software Engineer (5+ yrs) who has shipped 15+ production systems across web (Next.js, Payload CMS v3, Shopify), mobile (Flutter, React Native), and enterprise ERP/HRIS (Laravel, PostgreSQL). Ask about Cartivern, his experience in Singapore/Indonesia, or his tech stack!`;
}

export function SectionDividerTicks() {
  return (
    <div className="relative h-px w-full bg-[var(--p-border)]" aria-hidden="true">
      <span className="absolute -left-[1.5px] -top-[1.5px] h-[4px] w-[4px] rounded-full bg-black/40 dark:bg-white/60" />
      <span className="absolute -right-[1.5px] -top-[1.5px] h-[4px] w-[4px] rounded-full bg-black/40 dark:bg-white/60" />
    </div>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const [activeSpy, setActiveSpy] = useState<string>('home');
  const [hoveredSpyIdx, setHoveredSpyIdx] = useState<number | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    {
      role: 'ai',
      text: 'Hey! Ask me anything about Husni’s work, Cartivern, articles, or how to get in touch.',
    },
  ]);

  useEffect(() => {
    const els = SPY_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSpy(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0 }
    );

    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || chatLoading) return;

    const history = messages.slice(-6).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      text: m.text,
    }));

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, history }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: data.answer || data.error || generateHusniAiAnswer(trimmed),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: generateHusniAiAnswer(trimmed) },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleThemeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: Math.round(rect.left + rect.width / 2),
      y: Math.round(rect.top + rect.height / 2),
    });
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--p-bg)] text-[var(--p-fg)]">
      {/* Top & Bottom 6-Layer Progressive Frosted-Glass Edge Blurs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-24"
      >
        {[
          { blur: '0.5px', stop1: '50%', stop2: '100%' },
          { blur: '1px', stop1: '41.67%', stop2: '83.33%' },
          { blur: '2px', stop1: '33.33%', stop2: '66.67%' },
          { blur: '4px', stop1: '25%', stop2: '50%' },
          { blur: '7px', stop1: '16.67%', stop2: '33.33%' },
          { blur: '11px', stop1: '8.33%', stop2: '16.67%' },
        ].map((layer) => (
          <div
            key={`top-${layer.blur}`}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${layer.blur})`,
              WebkitBackdropFilter: `blur(${layer.blur})`,
              maskImage: `linear-gradient(to bottom, #000 0%, #000 ${layer.stop1}, transparent ${layer.stop2})`,
              WebkitMaskImage: `linear-gradient(to bottom, #000 0%, #000 ${layer.stop1}, transparent ${layer.stop2})`,
            }}
          />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-16"
      >
        {[
          { blur: '0.5px', stop1: '50%', stop2: '100%' },
          { blur: '1px', stop1: '41.67%', stop2: '83.33%' },
          { blur: '2px', stop1: '33.33%', stop2: '66.67%' },
          { blur: '4px', stop1: '25%', stop2: '50%' },
          { blur: '7px', stop1: '16.67%', stop2: '33.33%' },
          { blur: '11px', stop1: '8.33%', stop2: '16.67%' },
        ].map((layer) => (
          <div
            key={`bot-${layer.blur}`}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${layer.blur})`,
              WebkitBackdropFilter: `blur(${layer.blur})`,
              maskImage: `linear-gradient(to top, #000 0%, #000 ${layer.stop1}, transparent ${layer.stop2})`,
              WebkitMaskImage: `linear-gradient(to top, #000 0%, #000 ${layer.stop1}, transparent ${layer.stop2})`,
            }}
          />
        ))}
      </div>

      {/* Top-Right Circular Radial Theme Toggle (52x52px) */}
      <button
        type="button"
        onClick={handleThemeClick}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="ui-glass fixed right-5 top-6 z-50 flex h-[52px] w-[52px] items-center justify-center rounded-full text-[var(--p-fg)] transition-transform duration-300 hover:scale-105 active:scale-95 sm:right-6"
      >
        {theme === 'dark' ? (
          <Sun className="h-[18px] w-[18px]" />
        ) : (
          <Moon className="h-[18px] w-[18px]" />
        )}
      </button>

      {/* Left Scroll Spy Rail — Tight Tapered Fisheye Wave Ticks */}
      <nav
        aria-label="Section scroll spy"
        onMouseLeave={() => setHoveredSpyIdx(null)}
        className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col py-2 lg:flex"
      >
        {SPY_SECTIONS.map((sec, idx) => {
          const activeIndex = Math.max(
            0,
            SPY_SECTIONS.findIndex((s) => s.id === activeSpy)
          );
          const focalIndex = hoveredSpyIdx !== null ? hoveredSpyIdx : activeIndex;
          const dist = Math.abs(idx - focalIndex);

          const isHovered = hoveredSpyIdx === idx;
          const widthPx =
            dist === 0 ? (isHovered ? 44 : 36) : dist === 1 ? 24 : dist === 2 ? 15 : 9;
          const opacity =
            dist === 0 ? 1 : dist === 1 ? 0.65 : dist === 2 ? 0.45 : 0.28;

          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              aria-label={sec.label}
              onMouseEnter={() => setHoveredSpyIdx(idx)}
              onClick={() => setActiveSpy(sec.id)}
              className="group relative flex h-[13px] w-16 items-center"
            >
              <motion.span
                animate={{ width: widthPx, opacity }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                className="block h-[1.5px] rounded-full bg-[var(--p-fg)]"
              />
              <span
                className={cn(
                  'pointer-events-none absolute left-14 whitespace-nowrap rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-2 py-0.5 font-mono text-[10px] tracking-normal text-[var(--p-fg)] shadow-sm transition-all duration-200',
                  isHovered
                    ? 'translate-x-0 opacity-100'
                    : '-translate-x-1 opacity-0'
                )}
              >
                {sec.label}
              </span>
            </a>
          );
        })}
      </nav>

      {/* Main Content */}
      {children}

      {/* Bottom-Right Floating AI Chat Button (52x52px glass circle) */}
      <div className="fixed bottom-6 right-5 z-50 sm:right-6">
        <AnimatePresence>
          {chatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mb-3 w-[340px] max-w-[calc(100vw-40px)] overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] shadow-2xl"
              role="dialog"
              aria-label="Ask about Husni"
            >
              <div className="flex items-center justify-between border-b border-[var(--p-border)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-surface)] text-[11px] font-semibold text-[var(--p-fg)]">
                    H
                  </span>
                  <span className="text-[14px] font-medium text-[var(--p-fg)]">
                    Ask about Husni
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Close assistant"
                  className="rounded-full p-1 text-[var(--p-muted)] transition-colors hover:bg-[var(--p-surface)] hover:text-[var(--p-fg)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="ui-scroll max-h-[260px] space-y-3 overflow-y-auto p-4 text-[13.5px] leading-[1.55]">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'rounded-2xl px-3.5 py-2.5',
                      m.role === 'user'
                        ? 'ml-8 rounded-br-sm bg-[var(--p-fg)] text-[var(--p-bg)]'
                        : 'mr-4 rounded-tl-sm border border-[var(--p-border)] bg-[var(--p-surface)] text-[var(--p-fg)]'
                    )}
                  >
                    {m.role === 'user' ? m.text : <ChatMessageContent text={m.text} />}
                  </div>
                ))}
              </div>

              {/* 4 Suggested Prompt Pills */}
              <div className="flex flex-wrap gap-1.5 border-t border-[var(--p-border)] px-3.5 py-2.5">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] px-2.5 py-1 text-[11.5px] text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)]/40 hover:text-[var(--p-fg)]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Orbit-Glow Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(chatInput);
                }}
                className="p-3 pt-1"
              >
                <div className="ui-orbit-glow">
                  <div className="relative z-10 flex items-center gap-2 rounded-[18.5px] bg-[var(--p-card)] px-3 py-1.5">
                    <input
                      id="floating-ai-chat-input"
                      name="chatQuestion"
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask about projects or articles..."
                      className="w-full bg-transparent text-[13px] text-[var(--p-fg)] placeholder:text-[var(--p-muted)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={chatLoading || !chatInput.trim()}
                      aria-label="Send message"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--p-fg)] text-[var(--p-bg)] disabled:opacity-40"
                    >
                      {chatLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ArrowUp className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          aria-label="Toggle AI assistant"
          className="ui-glass ml-auto flex h-[52px] w-[52px] items-center justify-center rounded-full text-[var(--p-fg)] transition-transform duration-300 hover:scale-105 active:scale-95"
        >
          {chatOpen ? (
            <X className="h-[18px] w-[18px]" />
          ) : (
            <MessageCircle className="h-[18px] w-[18px]" />
          )}
        </button>
      </div>
    </div>
  );
}
