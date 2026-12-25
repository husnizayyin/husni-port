'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import type { CmsArticle, CmsCategory } from '@/lib/cms-types';
import {
  EditorialImageReveal,
  LiquidCategoryTabs,
} from '@/components/ui/LibrariesFx';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 10;

interface ArticlesIndexClientProps {
  articles: CmsArticle[];
  categories: CmsCategory[];
}

export function ArticlesIndexClient({
  articles,
  categories,
}: ArticlesIndexClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.name === selectedCategory),
    [categories, selectedCategory]
  );

  const categoryTabs = useMemo(
    () => ['All', ...categories.map((c) => c.name)],
    [categories]
  );

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const catMatch = selectedCategory === 'All' || a.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const searchMatch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        (a.liveDomain?.toLowerCase().includes(q) ?? false) ||
        (a.repoName?.toLowerCase().includes(q) ?? false) ||
        a.tags.some((t) => t.toLowerCase().includes(q));
      return catMatch && searchMatch;
    });
  }, [articles, selectedCategory, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageArticles = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const showLeadFeature =
    safePage === 1 &&
    selectedCategory === 'All' &&
    query.trim() === '' &&
    pageArticles.length > 0;
  const leadArticle = showLeadFeature ? pageArticles[0] : null;
  const listArticles = showLeadFeature ? pageArticles.slice(1) : pageArticles;

  const rangeStart = filtered.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, filtered.length);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setCurrentPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === safePage) return;
    setCurrentPage(clamped);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <main
      id="main-content"
      className="bg-[var(--p-bg)] pb-20 pt-28 text-[var(--p-fg)] sm:pb-28 sm:pt-32"
    >
      <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)] px-6 sm:px-10">
        {/* Minimal Editorial Back Link */}
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[12px] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Portfolio</span>
        </Link>

        {/* Editorial Masthead */}
        <header className="mt-4 border-b border-[var(--p-border)] pb-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
                Writing
              </p>
              <h1 className="mt-2 text-[clamp(36px,4.5vw,56px)] font-medium leading-[1.06] tracking-[-0.04em] text-[var(--p-fg)]">
                Engineering Journal
              </h1>
            </div>
            <div className="lg:col-span-5 lg:pb-1">
              <p className="text-[15px] leading-[1.68] text-[var(--p-muted)]">
                Architecture breakdowns, production trade-offs, and technical notes from live web platforms, mobile apps, and Shopify engines across Singapore and Indonesia.
              </p>
            </div>
          </div>

          {/* Category Tabs + Quiet Search Input */}
          <div className="mt-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <LiquidCategoryTabs
              tabs={categoryTabs}
              selected={selectedCategory}
              onSelect={handleSelectCategory}
            />

            <div className="relative w-full shrink-0 lg:w-64">
              <label
                htmlFor="articles-search-input"
                className="mb-1 block font-mono text-[10.5px] uppercase tracking-normal text-[var(--p-muted)]"
              >
                Search articles
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--p-muted)]" />
                <input
                  id="articles-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Search articles or stack..."
                  className="min-h-[44px] w-full border-b border-[var(--p-border)] bg-transparent py-2 pl-6 pr-10 text-[13.5px] text-[var(--p-fg)] placeholder:text-[var(--p-muted)] focus:border-[var(--p-fg)] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => handleQueryChange('')}
                    className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[var(--p-muted)] hover:text-[var(--p-fg)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Lead Featured Essay (Shown on default "All" view) */}
        {leadArticle && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            aria-label="Featured Article"
            className="mt-10 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-6 sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] text-[var(--p-muted)]">
                    {leadArticle.categoryObj ? (
                      <Link
                        href={`/articles/category/${leadArticle.categoryObj.slug}`}
                        className="font-medium text-[var(--p-fg)] underline-offset-4 hover:underline"
                      >
                        Latest · {leadArticle.categoryObj.name}
                      </Link>
                    ) : (
                      <span className="font-medium text-[var(--p-fg)]">
                        Latest · {leadArticle.category}
                      </span>
                    )}
                    <span>·</span>
                    <span>{leadArticle.publishedAt}</span>
                    <span>·</span>
                    <span>{leadArticle.readTime}</span>
                  </div>

                  <Link href={`/articles/${leadArticle.slug}`} className="group mt-4 block">
                    <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.03em] text-[var(--p-fg)] transition-colors group-hover:text-[var(--brand-text)] sm:text-[34px]">
                      {leadArticle.title}
                    </h2>
                  </Link>

                  <p className="mt-4 text-[14.5px] leading-[1.7] text-[var(--p-muted)]">
                    {leadArticle.subtitle}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-1.5">
                    {leadArticle.tagItems.slice(0, 5).map((tag) => (
                      <Link
                        key={tag.slug}
                        href={`/articles/tag/${tag.slug}`}
                        className="rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)]/40 hover:text-[var(--p-fg)]"
                      >
                        #{tag.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href={`/articles/${leadArticle.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--p-fg)] px-5 py-2.5 text-[13px] font-medium text-[var(--p-bg)] transition-opacity hover:opacity-90"
                  >
                    <span>Read article</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>

                  {leadArticle.liveUrl && (
                    <a
                      href={leadArticle.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1 text-[13px] font-medium text-[var(--p-muted)] underline-offset-4 transition-colors hover:text-[var(--p-fg)] hover:underline"
                    >
                      <span>{leadArticle.liveDomain ?? 'Live Demo'}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              {leadArticle.heroImage && (
                <Link
                  href={`/articles/${leadArticle.slug}`}
                  className="group block overflow-hidden rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] lg:col-span-6"
                >
                  <EditorialImageReveal
                    src={leadArticle.heroImage.src}
                    alt={leadArticle.heroImage.alt}
                    width={1200}
                    height={675}
                    borderRadius={12}
                    priority
                    imgClassName="transition-transform duration-500 group-hover:scale-[1.015]"
                  />
                </Link>
              )}
            </div>
          </motion.section>
        )}

        {/* Editorial Archive Rows */}
        <section aria-label="All Articles" className="mt-8 sm:mt-12">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-[var(--p-muted)]">
            <span>
              {filtered.length > PAGE_SIZE
                ? `Showing ${rangeStart}–${rangeEnd} of ${filtered.length} articles`
                : `${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'}`}
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            </span>
            {activeCategoryObj && (
              <Link
                href={`/articles/category/${activeCategoryObj.slug}`}
                className="inline-flex min-h-[44px] items-center gap-1 font-medium text-[var(--p-fg)] underline-offset-4 hover:underline"
              >
                <span>Open {activeCategoryObj.name} archive</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            )}
          </div>

          {listArticles.length === 0 && !leadArticle ? (
            <div className="border-t border-[var(--p-border)] py-16 text-center">
              <p className="text-[22px] font-medium tracking-[-0.02em] text-[var(--p-fg)]">
                No matching articles found.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setQuery('');
                }}
                className="mt-4 inline-flex min-h-[44px] items-center text-[13px] font-medium text-[var(--p-fg)] underline underline-offset-4"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--p-border)] border-t border-[var(--p-border)]">
              <AnimatePresence mode="popLayout">
                {listArticles.map((article) => (
                  <motion.article
                    layout
                    key={article.slug}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="group grid grid-cols-1 gap-5 py-8 md:grid-cols-12 md:items-center md:gap-8"
                  >
                    {/* Left Real Hero Thumbnail */}
                    <div className="md:col-span-4">
                      <Link
                        href={`/articles/${article.slug}`}
                        className="block overflow-hidden rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)]"
                      >
                        {article.heroImage && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={article.heroImage.src}
                            alt={article.heroImage.alt}
                            width={800}
                            height={500}
                            loading="lazy"
                            className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        )}
                      </Link>
                    </div>

                    {/* Center Editorial Content */}
                    <div className="md:col-span-7">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] text-[var(--p-muted)]">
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
                        <span>·</span>
                        <span>{article.publishedAt}</span>
                        <span>·</span>
                        <span>{article.readTime}</span>
                      </div>

                      <Link href={`/articles/${article.slug}`} className="mt-2.5 block">
                        <h2 className="text-[22px] font-medium leading-[1.22] tracking-[-0.025em] text-[var(--p-fg)] transition-colors group-hover:text-[var(--brand-text)] sm:text-[26px]">
                          {article.title}
                        </h2>
                      </Link>
                      <p className="mt-2.5 line-clamp-2 text-[14px] leading-[1.66] text-[var(--p-muted)]">
                        {article.subtitle}
                      </p>
                      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[var(--p-muted)]">
                        {article.liveDomain && (
                          <span className="mr-1 text-[var(--p-fg)]">
                            {article.liveDomain}
                          </span>
                        )}
                        {article.tagItems.slice(0, 4).map((tag) => (
                          <Link
                            key={tag.slug}
                            href={`/articles/tag/${tag.slug}`}
                            className="rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-2.5 py-0.5 text-[11px] text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)]/40 hover:text-[var(--p-fg)]"
                          >
                            #{tag.name}
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Right Minimal Arrow Action */}
                    <div className="flex items-center md:col-span-1 md:justify-end">
                      <Link
                        href={`/articles/${article.slug}`}
                        aria-label={`Read ${article.title}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--p-border)] text-[var(--p-fg)] transition-all group-hover:border-[var(--p-fg)] group-hover:bg-[var(--p-fg)] group-hover:text-[var(--p-bg)]"
                      >
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Accessible Pagination Controls (10 articles per page) */}
          {totalPages > 1 && (
            <nav
              aria-label="Article pagination"
              className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[var(--p-border)] pt-8 sm:flex-row"
            >
              <p className="font-mono text-xs text-[var(--p-muted)]">
                Page {safePage} of {totalPages} · {filtered.length} articles
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePageChange(safePage - 1)}
                  disabled={safePage <= 1}
                  aria-label="Previous page"
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1 rounded-full border px-4 text-xs font-medium transition-colors',
                    safePage <= 1
                      ? 'cursor-not-allowed border-[var(--p-border)] text-[var(--p-muted)] opacity-50'
                      : 'border-[var(--p-border)] text-[var(--p-fg)] hover:border-[var(--p-fg)] hover:bg-[var(--p-fg)] hover:text-[var(--p-bg)]'
                  )}
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                  const isActive = pageNum === safePage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => handlePageChange(pageNum)}
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={`Page ${pageNum}`}
                      className={cn(
                        'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border font-mono text-xs font-medium transition-colors',
                        isActive
                          ? 'border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]'
                          : 'border-[var(--p-border)] text-[var(--p-muted)] hover:border-[var(--p-fg)] hover:text-[var(--p-fg)]'
                      )}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => handlePageChange(safePage + 1)}
                  disabled={safePage >= totalPages}
                  aria-label="Next page"
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1 rounded-full border px-4 text-xs font-medium transition-colors',
                    safePage >= totalPages
                      ? 'cursor-not-allowed border-[var(--p-border)] text-[var(--p-muted)] opacity-50'
                      : 'border-[var(--p-border)] text-[var(--p-fg)] hover:border-[var(--p-fg)] hover:bg-[var(--p-fg)] hover:text-[var(--p-bg)]'
                  )}
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}
