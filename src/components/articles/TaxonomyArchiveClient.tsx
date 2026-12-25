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
      className="bg-[var(--p-bg)] pb-20 pt-28 text-[var(--p-fg)] sm:pb-28 sm:pt-32"
    >
      <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)] px-6 sm:px-10">
        {/* Back Breadcrumb */}
        <Link
          href="/articles"
          className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[12px] text-[var(--p-muted)] transition-colors hover:text-[var(--p-fg)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Articles</span>
        </Link>

        {/* Editorial Taxonomy Masthead */}
        <header className="mt-4 border-b border-[var(--p-border)] pb-10">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-normal text-[var(--p-muted)]">
            {isTag ? (
              <Hash className="h-3.5 w-3.5" />
            ) : (
              <Folder className="h-3.5 w-3.5" />
            )}
            <span>{isTag ? 'Topic Tag' : 'Category'}</span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 className="text-[clamp(34px,4.2vw,52px)] font-medium leading-[1.06] tracking-[-0.04em] text-[var(--p-fg)]">
                {term.name}
              </h1>
            </div>
            <div className="lg:col-span-5 lg:pb-1">
              <p className="text-[15px] leading-[1.68] text-[var(--p-muted)]">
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
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--p-border)] px-4 py-1.5 text-xs font-medium text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)] hover:text-[var(--p-fg)] sm:min-h-[36px]"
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
                      'inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-xs font-medium transition-colors sm:min-h-[36px]',
                      active
                        ? 'border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]'
                        : 'border-[var(--p-border)] text-[var(--p-muted)] hover:border-[var(--p-fg)] hover:text-[var(--p-fg)]'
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
                      'rounded-full border px-3 py-1 font-mono text-[11.5px] font-medium transition-colors',
                      active
                        ? 'border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]'
                        : 'border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] hover:border-[var(--p-fg)]/40 hover:text-[var(--p-fg)]'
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
          <div className="mb-3 flex items-center justify-between font-mono text-[12px] text-[var(--p-muted)]">
            <span>
              {articles.length} {articles.length === 1 ? 'article' : 'articles'}{' '}
              {isTag ? `tagged with "${term.name}"` : `in ${term.name}`}
            </span>
          </div>

          {articles.length === 0 ? (
            <div className="border-t border-[var(--p-border)] py-16 text-center">
              <p className="text-[22px] font-medium tracking-[-0.02em] text-[var(--p-fg)]">
                No published articles yet for {term.name}.
              </p>
              <Link
                href="/articles"
                className="mt-4 inline-flex min-h-[44px] items-center text-[13px] font-medium text-[var(--p-fg)] underline underline-offset-4"
              >
                View all articles
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[var(--p-border)] border-t border-[var(--p-border)]">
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

                  {/* Content */}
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
                                'rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors',
                                isCurrentTag
                                  ? 'border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]'
                                  : 'border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] hover:border-[var(--p-fg)]/40 hover:text-[var(--p-fg)]'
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
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--p-border)] text-[var(--p-fg)] transition-all group-hover:border-[var(--p-fg)] group-hover:bg-[var(--p-fg)] group-hover:text-[var(--p-bg)]"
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
