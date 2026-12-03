'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Folder, Hash } from 'lucide-react';
import type { CmsArticle, CmsCategory, CmsTag } from '@/lib/cms-types';
import { cn } from '@/lib/utils';

interface TaxonomyArchiveClientProps {
  kind: 'tag' | 'category';
  term: CmsTag | CmsCategory;
  articles: CmsArticle[];
  allCategories?: CmsCategory[];
  relatedTags?: CmsTag[];
}

export function TaxonomyArchiveClient({
  kind,
  term,
  articles,
  allCategories = [],
  relatedTags = [],
}: TaxonomyArchiveClientProps) {
  const isTag = kind === 'tag';

  return (
    <main
      id="main-content"
      className="bg-white pb-20 pt-10 sm:pb-28 sm:pt-14 dark:bg-[#0B0C0F]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Back Breadcrumb */}
        <Link
          href="/articles"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#646973] transition-colors hover:text-[#111318] dark:text-zinc-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Articles</span>
        </Link>

        {/* Editorial Taxonomy Masthead */}
        <header className="mt-8 border-b border-[#ECEEF2] pb-10 dark:border-zinc-800/80">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5F7] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#525660] dark:bg-zinc-900 dark:text-zinc-300">
            {isTag ? (
              <Hash className="h-3 w-3" />
            ) : (
              <Folder className="h-3 w-3" />
            )}
            <span>{isTag ? 'Topic Tag' : 'Category'}</span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 className="font-serif text-[40px] font-medium leading-[1.05] tracking-[-0.02em] text-[#111318] sm:text-[52px] lg:text-[60px] dark:text-white">
                {term.name}
              </h1>
            </div>
            <div className="lg:col-span-5 lg:pb-1">
              <p className="text-[14.5px] leading-[1.7] text-[#525660] dark:text-zinc-400">
                {term.description ||
                  `Production engineering articles, architecture trade-offs, and technical notes ${
                    isTag ? `tagged with ${term.name}` : `in ${term.name}`
                  }.`}
              </p>
            </div>
          </div>

          {/* Dynamic Category Switcher (when viewing a Category) */}
          {!isTag && allCategories.length > 0 && (
            <nav
              aria-label="Browse categories"
              className="mt-8 flex flex-wrap items-center gap-2"
            >
              <Link
                href="/articles"
                className="rounded-full border border-[#E2E5EB] px-3.5 py-1.5 text-xs font-medium text-[#646973] transition-colors hover:border-[#111318] hover:text-[#111318] dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-white dark:hover:text-white"
              >
                All
              </Link>
              {allCategories.map((cat) => {
                const active = cat.slug === term.slug;
                return (
                  <Link
                    key={cat.slug}
                    href={`/articles/category/${cat.slug}`}
                    className={cn(
                      'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                      active
                        ? 'border-[#111318] bg-[#111318] text-white dark:border-white dark:bg-white dark:text-[#111318]'
                        : 'border-[#E2E5EB] text-[#646973] hover:border-[#111318] hover:text-[#111318] dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-white dark:hover:text-white'
                    )}
                  >
                    {cat.name}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Related Tags Strip (when viewing a Tag) */}
          {isTag && relatedTags.length > 0 && (
            <nav
              aria-label="Related tags"
              className="mt-8 flex flex-wrap items-center gap-1.5"
            >
              {relatedTags.slice(0, 14).map((t) => {
                const active = t.slug === term.slug;
                return (
                  <Link
                    key={t.slug}
                    href={`/articles/tag/${t.slug}`}
                    className={cn(
                      'rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors',
                      active
                        ? 'bg-[#111318] text-white dark:bg-white dark:text-[#111318]'
                        : 'bg-[#F4F5F7] text-[#525660] hover:bg-[#111318] hover:text-white dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-white dark:hover:text-[#111318]'
                    )}
                  >
                    #{t.name}
                  </Link>
                );
              })}
            </nav>
          )}
        </header>

        {/* Matching Articles List */}
        <section aria-label="Matching Articles" className="mt-8 sm:mt-12">
          <div className="mb-3 flex items-center justify-between text-xs text-[#8B919E]">
            <span>
              {articles.length} {articles.length === 1 ? 'article' : 'articles'}{' '}
              {isTag ? `tagged with "${term.name}"` : `in ${term.name}`}
            </span>
          </div>

          {articles.length === 0 ? (
            <div className="border-t border-[#ECEEF2] py-16 text-center dark:border-zinc-800">
              <p className="font-serif text-2xl text-[#111318] dark:text-white">
                No published articles yet for {term.name}.
              </p>
              <Link
                href="/articles"
                className="mt-4 inline-block text-xs font-medium text-[#111318] underline underline-offset-4 dark:text-white"
              >
                Explore all articles
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#ECEEF2] border-t border-[#ECEEF2] dark:divide-zinc-800/80 dark:border-zinc-800/80">
              {articles.map((article, idx) => (
                <motion.article
                  key={article.slug}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  className="group grid grid-cols-1 gap-5 py-8 md:grid-cols-12 md:items-center md:gap-8"
                >
                  {/* Thumbnail */}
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

                  {/* Content */}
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

                    {/* Clickable Multi-Tag Pills */}
                    {article.tagItems.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                        {article.tagItems.map((tag) => {
                          const isCurrentTag = isTag && tag.slug === term.slug;
                          return (
                            <Link
                              key={tag.slug}
                              href={`/articles/tag/${tag.slug}`}
                              className={cn(
                                'rounded-full px-2.5 py-0.5 font-mono text-[11px] transition-colors',
                                isCurrentTag
                                  ? 'bg-[#111318] text-white dark:bg-white dark:text-[#111318]'
                                  : 'bg-[#F4F5F7] text-[#525660] hover:bg-[#111318] hover:text-white dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-white dark:hover:text-[#111318]'
                              )}
                            >
                              #{tag.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Action Arrow */}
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
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
