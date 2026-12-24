'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUp, ArrowUpRight, Check, Globe } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import type { CmsArticle } from '@/lib/cms-types';
import { extractTocHeadings } from '@/lib/lexical-utils';
import { trackEvent } from '@/lib/analytics';
import {
  EditorialImageReveal,
  LiquidMetalCircle,
  MonochromeBorderBeam,
} from '@/components/ui/LibrariesFx';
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
      if (scrollable <= 0) return;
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
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article.slug, article.title, article.category, article.readTime, article.publishedIso]);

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
    <main id="main-content" className="relative bg-white pb-20 pt-28 sm:pb-28 sm:pt-32 dark:bg-[#0A0A0A]">
      {/* Subtle 2px Reading Progress Line pinned at top edge */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-[#adfa1d] transition-[width] duration-75"
          style={{ width: `${(readProgress * 100).toFixed(1)}%` }}
        />
      </div>

      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Unified 12-Column Editorial Grid — Header, Hero Image & Body Share Exact Same Left & Right Edges */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Sidebar: Back Link, Metadata, TOC & Topics */}
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-28 lg:space-y-8">
              <div>
                <Link
                  href="/articles"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#646973] transition-colors hover:text-[#111318] dark:text-zinc-400 dark:hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Articles</span>
                </Link>

                <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#646973] lg:flex-col lg:items-start lg:gap-1.5 dark:text-zinc-400">
                  {article.categoryObj ? (
                    <Link
                      href={`/articles/category/${article.categoryObj.slug}`}
                      className="font-semibold text-[#111318] underline-offset-4 hover:underline dark:text-zinc-200"
                    >
                      {article.categoryObj.name}
                    </Link>
                  ) : (
                    <span className="font-semibold text-[#111318] dark:text-zinc-200">
                      {article.category}
                    </span>
                  )}
                  <span className="lg:hidden">·</span>
                  <span>{article.publishedAt}</span>
                  <span className="lg:hidden">·</span>
                  <span className="font-mono text-[11px] text-[#8B919E]">
                    {article.readTime}
                  </span>
                </div>
              </div>

              <div className="hidden border-t border-[#ECEEF2] pt-6 lg:block dark:border-zinc-800">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8B919E]">
                  Contents
                </div>
                <nav
                  aria-label="Table of contents"
                  className="mt-3.5 space-y-2.5 border-l border-[#ECEEF2] pl-4 dark:border-zinc-800"
                >
                  {tocHeadings.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        const target = document.getElementById(sec.id);
                        if (target) {
                          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          window.history.replaceState(null, '', `#${sec.id}`);
                        }
                      }}
                      className="block text-[12.5px] leading-snug text-[#646973] transition-colors hover:text-[#111318] dark:text-zinc-400 dark:hover:text-white"
                    >
                      {sec.heading}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="hidden border-t border-[#ECEEF2] pt-6 lg:block dark:border-zinc-800">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8B919E]">
                  Topics
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {article.tagItems.map((tag) => (
                    <Link
                      key={tag.slug}
                      href={`/articles/tag/${tag.slug}`}
                      className="rounded-full bg-[#F4F5F7] px-2.5 py-1 text-[11px] font-medium text-[#525660] transition-colors hover:bg-[#111318] hover:text-white dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-white dark:hover:text-[#111318]"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="hidden items-center gap-3 border-t border-[#ECEEF2] pt-6 lg:flex dark:border-zinc-800">
                <LiquidMetalCircle strength={0.85}>
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    aria-label="Back to top"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2E5EB] bg-white text-[#525660] transition-colors hover:border-[#111318] hover:text-[#111318] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-white dark:hover:text-white"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                </LiquidMetalCircle>
                <div className="font-mono text-[11px] text-[#646973] dark:text-zinc-400">
                  <div>{Math.round(readProgress * 100)}% read</div>
                  <div className="text-[10px] opacity-75">Back to top</div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Reading Column — Flush Alignment from Title through Hero Image to Content */}
          <div className="lg:col-span-9">
            {/* Editorial Article Header */}
            <motion.header
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="border-b border-[#ECEEF2] pb-8 dark:border-zinc-800/80"
            >
              <h1 className="font-serif text-[36px] font-medium leading-[1.08] tracking-[-0.02em] text-[#111318] sm:text-[46px] lg:text-[52px] dark:text-white">
                {article.title}
              </h1>

              <p className="mt-4 text-[16px] leading-[1.68] text-[#525660] sm:text-[17.5px] dark:text-zinc-400">
                {article.subtitle}
              </p>

              {/* Clickable Mobile Tags */}
              {article.tagItems.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 lg:hidden">
                  {article.tagItems.map((tag) => (
                    <Link
                      key={tag.slug}
                      href={`/articles/tag/${tag.slug}`}
                      className="rounded-full bg-[#F4F5F7] px-2.5 py-1 text-[11px] font-medium text-[#525660] transition-colors hover:bg-[#111318] hover:text-white dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-white dark:hover:text-[#111318]"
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
                      className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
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
                      className="inline-flex items-center gap-2 rounded-full border border-[#E2E5EB] bg-white px-4 py-2.5 text-xs font-medium text-[#111318] transition-colors hover:border-[#111318] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-white"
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

            {/* Flush-Aligned Real Hero Figure (Zero Horizontal Padding Mismatch) */}
            {article.heroImage && (
              <motion.figure
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
                className="mt-8"
              >
                <div className="overflow-hidden rounded-[22px] border border-[#ECEEF2] bg-[#F4F5F7] dark:border-zinc-800 dark:bg-zinc-900/60">
                  <EditorialImageReveal
                    src={article.heroImage.src}
                    alt={article.heroImage.alt}
                    width={1200}
                    height={675}
                    borderRadius={22}
                    priority
                  />
                </div>
                {article.heroImage.caption && (
                  <figcaption className="mt-3 text-xs leading-relaxed text-[#646973] dark:text-zinc-400">
                    {article.heroImage.caption}
                  </figcaption>
                )}
              </motion.figure>
            )}

            {/* AEO Direct Answer / Summary Box */}
            {(article.meta?.description || article.excerpt) && (
              <section
                aria-label="Quick Summary"
                className="mt-8 rounded-[20px] border border-[#ECEEF2] bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-950/70"
              >
                <div className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#525660] dark:text-zinc-400">
                  TL;DR · Direct Summary
                </div>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-[#111318] dark:text-zinc-200">
                  {article.meta?.description?.trim() || article.excerpt}
                </p>
              </section>
            )}

            {/* Editorial Key Takeaways Summary */}
            <section
              aria-label="Key Takeaways"
              className="mt-10 rounded-[24px] bg-[#F4F5F7] p-6 sm:p-8 dark:bg-zinc-900/65"
            >
              <h2 className="font-serif text-[22px] font-medium text-[#111318] dark:text-white">
                Key Engineering Takeaways
              </h2>
              <ul className="mt-4 space-y-3">
                {article.keyTakeaways.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-[14.5px] leading-[1.68] text-[#3B3F47] dark:text-zinc-300"
                  >
                    <span className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#111318] text-white dark:bg-white dark:text-[#111318]">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Full Article Body (Lexical Rich Text + Custom Code & Figure Blocks) */}
            <LexicalArticleRenderer
              content={article.content}
              copiedFile={copiedFile}
              onCopySnippet={handleCopySnippet}
            />

            {/* Quiet Live Product Strip */}
            {article.liveUrl && (
              <section
                aria-label="Explore Live Application"
                className="mt-14 flex flex-col items-start justify-between gap-5 rounded-[24px] bg-[#F4F5F7] p-6 sm:flex-row sm:items-center sm:p-8 dark:bg-zinc-900/65"
              >
                <div>
                  <div className="font-mono text-[11px] text-[#646973] dark:text-zinc-400">
                    {article.liveDomain ?? article.liveUrl}
                  </div>
                  <h3 className="mt-1 font-serif text-[24px] font-medium leading-snug text-[#111318] dark:text-white">
                    Inspect the live production platform.
                  </h3>
                </div>

                <a
                  href={article.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('article_outbound_click', {
                      article_slug: article.slug,
                      destination_type: 'live_website_bottom',
                      destination_url: article.liveUrl,
                    })
                  }
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
                >
                  <span>{article.liveCtaLabel ?? 'Open Live Site'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </section>
            )}

            {/* Minimal Editorial Share Footer */}
            <div className="mt-12">
              <ShareArticleBar article={article} authorName={authorName} variant="footer" />
            </div>

            {/* Services Pillar Internal Link Callout */}
            <MonochromeBorderBeam borderRadius={24} strength={0.75} className="mt-10">
              <section
                aria-label="Engineering Services"
                className="flex flex-col items-start justify-between gap-5 rounded-[24px] border border-[#ECEEF2] bg-[#F8F9FA] p-6 sm:flex-row sm:items-center sm:p-7 dark:border-zinc-800/80 dark:bg-zinc-900/50"
              >
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#646973] dark:text-zinc-400">
                    Shopify Apps · Next.js &amp; Payload CMS · Flutter
                  </div>
                  <h2 className="mt-1 font-serif text-[22px] font-medium leading-snug text-[#111318] dark:text-white">
                    Building a custom Shopify app or Next.js platform?
                  </h2>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[#525660] dark:text-zinc-400">
                    Explore scope, timelines (3–6 weeks), and production architecture services.
                  </p>
                </div>
                <Link
                  href="/services/shopify-nextjs-developer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
                >
                  <span>View Services</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </section>
            </MonochromeBorderBeam>

            {/* Continue Reading — Clean Hairline Editorial Links */}
            <section
              aria-label="More Articles"
              className="mt-16 border-t border-[#ECEEF2] pt-10 dark:border-zinc-800/80"
            >
              <div className="flex items-baseline justify-between">
                <h2 className="font-serif text-[28px] font-medium text-[#111318] dark:text-white">
                  Continue Reading
                </h2>
                <Link
                  href="/articles"
                  className="text-xs font-medium text-[#525660] underline-offset-4 transition-colors hover:text-[#111318] hover:underline dark:text-zinc-400 dark:hover:text-white"
                >
                  View all essays →
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/articles/${rel.slug}`}
                    className="group flex flex-col justify-between rounded-[22px] border border-[#ECEEF2] bg-white p-6 transition-colors hover:border-[#111318]/40 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-600"
                  >
                    <div>
                      <div className="text-xs text-[#646973] dark:text-zinc-400">
                        {rel.category} · {rel.readTime}
                      </div>
                      <h3 className="mt-2.5 font-serif text-[22px] font-medium leading-[1.22] text-[#111318] transition-opacity group-hover:opacity-75 dark:text-white">
                        {rel.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#525660] dark:text-zinc-400">
                        {rel.excerpt}
                      </p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[#111318] dark:text-zinc-200">
                      <span>Read More</span>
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
