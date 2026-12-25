'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUp, ArrowUpRight, Check, Globe, Mail } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { PROFILE } from '@/data/profile';
import type { CmsArticle } from '@/lib/cms-types';
import { extractTocHeadings } from '@/lib/lexical-utils';
import { trackEvent } from '@/lib/analytics';
import {
  EditorialImageReveal,
  LiquidMetalCircle,
} from '@/components/ui/LibrariesFx';
import { cn } from '@/lib/utils';
import { ShareArticleBar } from './ShareArticleBar';
import { LexicalArticleRenderer } from './LexicalArticleRenderer';

interface ArticleDetailClientProps {
  article: CmsArticle;
  relatedArticles: CmsArticle[];
  authorName: string;
}

export function ArticleDetailClient({
  article,
  relatedArticles,
  authorName,
}: ArticleDetailClientProps) {
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [readProgress, setReadProgress] = useState<number>(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');
  const hasTrackedRead75 = useRef(false);
  const tocHeadings = useMemo(() => extractTocHeadings(article.content), [article.content]);

  useEffect(() => {
    hasTrackedRead75.current = false;

    trackEvent('article_view', {
      article_slug: article.slug,
      article_title: article.title,
      article_category: article.category,
      article_read_time: article.readTime,
      article_published_at: article.publishedIso,
    });

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable > 0) {
        const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
        setReadProgress(ratio);

        if (!hasTrackedRead75.current && ratio >= 0.75) {
          hasTrackedRead75.current = true;
          trackEvent('article_read_75', {
            article_slug: article.slug,
            article_title: article.title,
            article_category: article.category,
          });
        }
      }

      if (tocHeadings.length > 0) {
        const offset = 160;
        let currentId = tocHeadings[0]?.id ?? '';
        for (const sec of tocHeadings) {
          const el = document.getElementById(sec.id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= offset) {
            currentId = sec.id;
          }
        }
        setActiveHeadingId(currentId);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article.slug, article.title, article.category, article.readTime, article.publishedIso, tocHeadings]);

  const handleCopySnippet = async (filename: string, code: string) => {
    trackEvent('article_code_copy', {
      article_slug: article.slug,
      code_filename: filename,
    });
    try {
      await navigator.clipboard.writeText(code);
      setCopiedFile(filename);
      setTimeout(() => setCopiedFile(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <main id="main-content" className="relative bg-[var(--p-bg)] pb-20 pt-28 text-[var(--p-fg)] sm:pb-28 sm:pt-32">
      {/* Subtle 2px Reading Progress Line pinned at top edge */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-[var(--brand)] transition-[width] duration-75"
          style={{ width: `${(readProgress * 100).toFixed(1)}%` }}
        />
      </div>

      <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)] px-6 sm:px-10">
        {/* Unified 12-Column Editorial Grid: Header, Hero Image & Body Share Exact Same Left & Right Edges */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Sidebar: Back Link, Metadata, TOC & Topics */}
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-28 lg:space-y-8">
              <div>
                <Link
                  href="/articles"
                  className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[12px] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Articles</span>
                </Link>

                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-[var(--p-muted)] lg:flex-col lg:items-start lg:gap-1.5">
                  {article.categoryObj ? (
                    <Link
                      href={`/articles/category/${article.categoryObj.slug}`}
                      className="font-medium text-[var(--p-fg)] underline-offset-4 hover:underline"
                    >
                      {article.categoryObj.name}
                    </Link>
                  ) : (
                    <span className="font-medium text-[var(--p-fg)]">
                      {article.category}
                    </span>
                  )}
                  <span className="lg:hidden">·</span>
                  <span>{article.publishedAt}</span>
                  <span className="lg:hidden">·</span>
                  <span className="text-[11px]">{article.readTime}</span>
                </div>
              </div>

              {tocHeadings.length > 0 && (
                <div className="hidden border-t border-[var(--p-border)] pt-6 lg:block">
                  <div className="font-mono text-[11px] font-medium uppercase tracking-normal text-[var(--p-muted)]">
                    Contents
                  </div>
                  <nav
                    aria-label="Table of contents"
                    className="mt-3.5 space-y-2.5 border-l border-[var(--p-border)] pl-4"
                  >
                    {tocHeadings.map((sec) => {
                      const isActive = activeHeadingId === sec.id;
                      return (
                        <a
                          key={sec.id}
                          href={`#${sec.id}`}
                          aria-current={isActive ? 'location' : undefined}
                          onClick={(e) => {
                            e.preventDefault();
                            const target = document.getElementById(sec.id);
                            if (target) {
                              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              window.history.replaceState(null, '', `#${sec.id}`);
                              setActiveHeadingId(sec.id);
                            }
                          }}
                          className={cn(
                            'block text-[12.5px] leading-snug transition-colors',
                            isActive
                              ? '-ml-[17px] border-l-2 border-[var(--brand-text)] pl-4 font-medium text-[var(--p-fg)]'
                              : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                          )}
                        >
                          {sec.heading}
                        </a>
                      );
                    })}
                  </nav>
                </div>
              )}

              <div className="hidden border-t border-[var(--p-border)] pt-6 lg:block">
                <div className="font-mono text-[11px] font-medium uppercase tracking-normal text-[var(--p-muted)]">
                  Topics
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {article.tagItems.map((tag) => (
                    <Link
                      key={tag.slug}
                      href={`/articles/tag/${tag.slug}`}
                      className="rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-2.5 py-1 font-mono text-[11px] text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)]/40 hover:text-[var(--p-fg)]"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="hidden items-center gap-3 border-t border-[var(--p-border)] pt-6 lg:flex">
                <LiquidMetalCircle strength={0.85}>
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    aria-label="Back to top"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)] hover:text-[var(--p-fg)]"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                </LiquidMetalCircle>
                <div className="font-mono text-[11px] text-[var(--p-muted)]">
                  <div>{Math.round(readProgress * 100)}% read</div>
                  <div className="text-[10px] opacity-75">Back to top</div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Reading Column: Flush Alignment from Title through Hero Image to Content */}
          <div className="lg:col-span-9">
            {/* Editorial Article Header */}
            <motion.header
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="border-b border-[var(--p-border)] pb-8"
            >
              <h1 className="text-[clamp(30px,4vw,46px)] font-medium leading-[1.1] tracking-[-0.04em] text-[var(--p-fg)]">
                {article.title}
              </h1>

              <p className="mt-4 text-[16px] leading-[1.68] text-[var(--p-muted)] sm:text-[17.5px]">
                {article.subtitle}
              </p>

              {/* Clickable Mobile Tags */}
              {article.tagItems.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 lg:hidden">
                  {article.tagItems.map((tag) => (
                    <Link
                      key={tag.slug}
                      href={`/articles/tag/${tag.slug}`}
                      className="rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-2.5 py-1 font-mono text-[11px] text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)]/40 hover:text-[var(--p-fg)]"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Actions + Inline Share */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  {article.liveUrl && (
                    <a
                      href={article.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent('article_outbound_click', {
                          article_slug: article.slug,
                          destination_type: 'live_website_top',
                          destination_url: article.liveUrl,
                        })
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--p-fg)] px-5 py-2.5 text-[13px] font-medium text-[var(--p-bg)] transition-opacity hover:opacity-90"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>{article.liveCtaLabel ?? `Visit ${article.liveDomain ?? 'Live Website'}`}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}

                  {article.repoUrl && article.repoName && (
                    <a
                      href={article.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent('article_outbound_click', {
                          article_slug: article.slug,
                          destination_type: 'github_repo',
                          destination_url: article.repoUrl,
                        })
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2.5 text-[13px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40"
                    >
                      <SiGithub className="h-3.5 w-3.5" />
                      <span>{article.repoName}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <ShareArticleBar article={article} authorName={authorName} variant="compact" />
              </div>
            </motion.header>

            {/* Flush-Aligned Real Hero Figure */}
            {article.heroImage && (
              <motion.figure
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
                className="mt-8"
              >
                <div className="overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card-deep)]">
                  <EditorialImageReveal
                    src={article.heroImage.src}
                    alt={article.heroImage.alt}
                    width={1200}
                    height={675}
                    borderRadius={16}
                    priority
                  />
                </div>
                {article.heroImage.caption && (
                  <figcaption className="mt-3 text-xs leading-relaxed text-[var(--p-muted)]">
                    {article.heroImage.caption}
                  </figcaption>
                )}
              </motion.figure>
            )}

            {/* Full Article Body: Readers enter prose immediately after the hero visual */}
            <LexicalArticleRenderer
              content={article.content}
              copiedFile={copiedFile}
              onCopySnippet={handleCopySnippet}
            />

            {/* Key Takeaways Wrap-Up */}
            {article.keyTakeaways.length > 0 && (
              <section
                aria-label="Key Takeaways"
                className="mt-12 rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-6 sm:p-7"
              >
                <p className="font-mono text-[11.5px] uppercase tracking-normal text-[var(--p-muted)]">
                  Recap
                </p>
                <h2 className="mt-1.5 text-[20px] font-medium tracking-[-0.025em] text-[var(--p-fg)]">
                  Key Engineering Takeaways
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {article.keyTakeaways.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-[14.5px] leading-[1.68] text-[var(--p-fg)]/85"
                    >
                      <span className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--p-fg)] text-[var(--p-bg)]">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Unified Author Closing, Discussion Prompt & Share */}
            <section
              aria-label="Discuss this article"
              className="mt-10 rounded-2xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-6 sm:p-8"
            >
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-xl">
                  <p className="font-mono text-[11.5px] uppercase tracking-normal text-[var(--brand-text)]">
                    Written by {authorName}
                  </p>
                  <h2 className="mt-1.5 text-[22px] font-medium leading-[1.25] tracking-[-0.03em] text-[var(--p-fg)]">
                    Have a question or working on something similar?
                  </h2>
                  <p className="mt-2 text-[14.5px] leading-[1.65] text-[var(--p-muted)]">
                    If you want to compare trade-offs on this architecture or need a senior engineer for a custom Shopify, Next.js, or Flutter build, send me a note directly.
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  <a
                    href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(`Re: ${article.title}`)}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--p-fg)] px-5 py-2.5 text-[13px] font-medium text-[var(--p-bg)] transition-opacity hover:opacity-90"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Discuss this note</span>
                  </a>
                  <Link
                    href="/services/shopify-nextjs-developer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2.5 text-[13px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40"
                  >
                    <span>Services &amp; scope</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="mt-6 border-t border-[var(--p-border)] pt-5">
                <ShareArticleBar article={article} authorName={authorName} variant="compact" />
              </div>
            </section>

            {/* Continue Reading: Clean Hairline Editorial Links */}
            <section
              aria-label="More Articles"
              className="mt-14 border-t border-[var(--p-border)] pt-10"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-[24px] font-medium tracking-[-0.03em] text-[var(--p-fg)] sm:text-[28px]">
                  Continue Reading
                </h2>
                <Link
                  href="/articles"
                  className="inline-flex min-h-[44px] items-center font-mono text-[12px] text-[var(--p-muted)] underline-offset-4 transition-colors hover:text-[var(--p-fg)] hover:underline"
                >
                  All articles →
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/articles/${rel.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-6 transition-colors hover:border-[var(--p-fg)]/35"
                  >
                    <div>
                      <div className="font-mono text-[11.5px] text-[var(--p-muted)]">
                        {rel.category} · {rel.readTime}
                      </div>
                      <h3 className="mt-2.5 text-[19px] font-medium leading-[1.28] tracking-[-0.02em] text-[var(--p-fg)] transition-colors group-hover:text-[var(--brand-text)]">
                        {rel.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-[var(--p-muted)]">
                        {rel.excerpt}
                      </p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1 font-mono text-[12px] font-medium text-[var(--p-fg)]">
                      <span>Read note</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
