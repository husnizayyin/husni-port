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
      className="bg-white pb-20 pt-28 sm:pb-28 sm:pt-32 dark:bg-[#0A0A0A]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Minimal Editorial Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#646973] transition-colors hover:text-[#111318] dark:text-zinc-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Portfolio</span>
        </Link>

        {/* Editorial Masthead */}
        <header className="mt-8 border-b border-[#ECEEF2] pb-10 dark:border-zinc-800/80">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 className="font-serif text-[46px] font-medium leading-[1.02] tracking-[-0.02em] text-[#111318] sm:text-[60px] lg:text-[68px] dark:text-white">
                Engineering Journal
              </h1>
            </div>
            <div className="lg:col-span-5 lg:pb-1">
              <p className="text-[14.5px] leading-[1.7] text-[#525660] dark:text-zinc-400">
                Architecture breakdowns, production trade-offs, and technical notes from live web platforms, mobile apps, and Shopify engines across Singapore and Indonesia.
              </p>
            </div>
          </div>

          {/* Liquid Gooey Category Tabs + Quiet Search Input */}
          <div className="mt-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <LiquidCategoryTabs
              tabs={categoryTabs}
              selected={selectedCategory}
              onSelect={handleSelectCategory}
            />

            <div className="relative w-full lg:w-64">
              <label
                htmlFor="articles-search-input"
                className="mb-1 block font-mono text-[10.5px] uppercase tracking-normal text-[#595959] dark:text-zinc-400"
              >
                Search articles
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#595959] dark:text-zinc-400" />
                <input
                  id="articles-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Search articles or stack..."
                  className="min-h-[44px] w-full border-b border-[#E2E5EB] bg-transparent py-2 pl-6 pr-10 text-[13px] text-[#111318] placeholder:text-[#595959] focus:border-[#111318] dark:border-zinc-800 dark:text-white dark:placeholder:text-zinc-400 dark:focus:border-white"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => handleQueryChange('')}
                    className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[#595959] hover:text-[#111318] dark:text-zinc-400 dark:hover:text-white"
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
            className="mt-10 overflow-hidden rounded-[28px] bg-[#F4F5F7] p-6 sm:p-8 lg:p-10 dark:bg-zinc-900/65"
          >
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#646973] dark:text-zinc-400">
                    {leadArticle.categoryObj ? (
                      <Link
                        href={`/articles/category/${leadArticle.categoryObj.slug}`}
                        className="font-semibold text-[#111318] underline-offset-4 hover:underline dark:text-white"
                      >
                        Latest · {leadArticle.categoryObj.name}
                      </Link>
                    ) : (
                      <span className="font-semibold text-[#111318] dark:text-white">
                        Latest · {leadArticle.category}
                      </span>
                    )}
                    <span>·</span>
                    <span>{leadArticle.publishedAt}</span>
                    <span>·</span>
                    <span>{leadArticle.readTime}</span>
                  </div>

                  <Link href={`/articles/${leadArticle.slug}`} className="group mt-4 block">
                    <h2 className="font-serif text-[32px] font-medium leading-[1.12] tracking-[-0.015em] text-[#111318] transition-opacity group-hover:opacity-75 sm:text-[38px] dark:text-white">
                      {leadArticle.title}
                    </h2>
                  </Link>

                  <p className="mt-4 text-[14.5px] leading-[1.7] text-[#525660] dark:text-zinc-400">
                    {leadArticle.subtitle}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-1.5">
                    {leadArticle.tagItems.slice(0, 5).map((tag) => (
                      <Link
                        key={tag.slug}
                        href={`/articles/tag/${tag.slug}`}
                        className="rounded-full bg-white/80 px-2.5 py-0.5 font-mono text-[11px] text-[#525660] transition-colors hover:bg-[#111318] hover:text-white dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-white dark:hover:text-[#111318]"
                      >
                        #{tag.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href={`/articles/${leadArticle.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
                  >
                    <span>Read More</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>

                  {leadArticle.liveUrl && (
                    <a
                      href={leadArticle.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#525660] underline-offset-4 transition-colors hover:text-[#111318] hover:underline dark:text-zinc-400 dark:hover:text-white"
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
                  className="group block overflow-hidden rounded-[20px] border border-[#E5E7EB]/80 bg-white shadow-[0_12px_36px_-18px_rgba(17,19,24,0.12)] lg:col-span-6 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <EditorialImageReveal
                    src={leadArticle.heroImage.src}
                    alt={leadArticle.heroImage.alt}
                    width={1200}
                    height={675}
                    borderRadius={20}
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
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#646973] dark:text-zinc-400">
            <span>
              {filtered.length > PAGE_SIZE
                ? `Showing ${rangeStart}–${rangeEnd} of ${filtered.length} articles`
                : `${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'}`}
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            </span>
            {activeCategoryObj && (
              <Link
                href={`/articles/category/${activeCategoryObj.slug}`}
                className="inline-flex items-center gap-1 font-medium text-[#111318] underline-offset-4 hover:underline dark:text-zinc-200"
              >
                <span>Open {activeCategoryObj.name} archive</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            )}
          </div>

          {listArticles.length === 0 && !leadArticle ? (
            <div className="border-t border-[#ECEEF2] py-16 text-center dark:border-zinc-800">
              <p className="font-serif text-2xl text-[#111318] dark:text-white">
                No matching articles found.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setQuery('');
                }}
                className="mt-4 text-xs font-medium text-[#111318] underline underline-offset-4 dark:text-white"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#ECEEF2] border-t border-[#ECEEF2] dark:divide-zinc-800/80 dark:border-zinc-800/80">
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
                        className="block overflow-hidden rounded-[18px] border border-[#ECEEF2] bg-[#F4F5F7] dark:border-zinc-800 dark:bg-zinc-900"
                      >
                        {article.heroImage && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={article.heroImage.src}
                            alt={article.heroImage.alt}
                            loading="lazy"
                            className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        )}
                      </Link>
                    </div>

                    {/* Center Editorial Content */}
                    <div className="md:col-span-7">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#646973] dark:text-zinc-400">
                        {article.categoryObj ? (
                          <Link
                            href={`/articles/category/${article.categoryObj.slug}`}
                            className="font-medium text-[#111318] underline-offset-4 hover:underline dark:text-zinc-200"
                          >
                            {article.categoryObj.name}
                          </Link>
                        ) : (
                          <span className="font-medium text-[#111318] dark:text-zinc-200">
                            {article.category}
                          </span>
                        )}
                        <span>·</span>
                        <span>{article.publishedAt}</span>
                        <span>·</span>
                        <span className="font-mono text-[11px] text-[#8B919E]">
                          {article.readTime}
                        </span>
                      </div>

                      <Link href={`/articles/${article.slug}`} className="mt-2.5 block">
                        <h2 className="font-serif text-[25px] font-medium leading-[1.18] tracking-[-0.015em] text-[#111318] transition-opacity group-hover:opacity-70 sm:text-[29px] dark:text-white">
                          {article.title}
                        </h2>
                      </Link>
                      <p className="mt-2.5 line-clamp-2 text-[14px] leading-[1.66] text-[#525660] dark:text-zinc-400">
                        {article.subtitle}
                      </p>
                      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#8B919E]">
                        {article.liveDomain && (
                          <span className="mr-1 text-[#111318] dark:text-zinc-300">
                            {article.liveDomain}
                          </span>
                        )}
                        {article.tagItems.slice(0, 4).map((tag) => (
                          <Link
                            key={tag.slug}
                            href={`/articles/tag/${tag.slug}`}
                            className="rounded-full bg-[#F4F5F7] px-2.5 py-0.5 text-[11px] text-[#525660] transition-colors hover:bg-[#111318] hover:text-white dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-white dark:hover:text-[#111318]"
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
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E5EB] text-[#111318] transition-all group-hover:border-[#111318] group-hover:bg-[#111318] group-hover:text-white dark:border-zinc-800 dark:text-zinc-200 dark:group-hover:border-white dark:group-hover:bg-white dark:group-hover:text-[#111318]"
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
              className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#ECEEF2] pt-8 sm:flex-row dark:border-zinc-800/80"
            >
              <p className="font-mono text-xs text-[#646973] dark:text-zinc-400">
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
                      ? 'cursor-not-allowed border-[#ECEEF2] text-[#9CA3AF] opacity-50 dark:border-zinc-800 dark:text-zinc-600'
                      : 'border-[#E2E5EB] text-[#111318] hover:border-[#111318] hover:bg-[#111318] hover:text-white dark:border-zinc-800 dark:text-zinc-200 dark:hover:border-white dark:hover:bg-white dark:hover:text-[#111318]'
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
                          ? 'border-[#111318] bg-[#111318] text-white dark:border-white dark:bg-white dark:text-[#111318]'
                          : 'border-[#E2E5EB] text-[#525660] hover:border-[#111318] hover:text-[#111318] dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-white dark:hover:text-white'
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
                      ? 'cursor-not-allowed border-[#ECEEF2] text-[#9CA3AF] opacity-50 dark:border-zinc-800 dark:text-zinc-600'
                      : 'border-[#E2E5EB] text-[#111318] hover:border-[#111318] hover:bg-[#111318] hover:text-white dark:border-zinc-800 dark:text-zinc-200 dark:hover:border-white dark:hover:bg-white dark:hover:text-[#111318]'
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
