'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Clock } from 'lucide-react';
import type { CmsArticle } from '@/lib/cms-types';
import { SectionDividerTicks } from '@/components/shell/SiteShell';

export function FeaturedArticles({ articles }: { articles: CmsArticle[] }) {
  const latestFour = articles.slice(0, 4);

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />

      <section
        id="articles"
        aria-label="Engineering Notes and Articles"
        className="scroll-mt-24 px-6 py-12 sm:px-10 sm:py-20 lg:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
              Writing
            </p>
            <h2 className="mt-2 text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
              Engineering notes
            </h2>
          </div>

          <Link
            href="/articles"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2 text-[13.5px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40"
          >
            <span>All articles ({articles.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {latestFour.map((article) => (
            <Link
              key={article.slug}
              href={`/articles/${article.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] transition-colors hover:border-[var(--p-fg)]/30"
            >
              <div>
                {article.heroImage && (
                  <div className="overflow-hidden border-b border-[var(--p-border)] bg-[var(--p-card-deep)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={article.heroImage.src}
                      alt={article.heroImage.alt}
                      width={1200}
                      height={675}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                )}

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-normal text-[var(--p-muted)]">
                    <span>{article.publishedAt}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {article.readTime}
                    </span>
                  </div>

                  <h3 className="mt-3 text-[20px] font-medium leading-[1.3] text-[var(--p-fg)] transition-colors group-hover:text-[var(--brand-text)]">
                    {article.title}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-[14px] leading-[1.6] text-[var(--p-muted)]">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--p-border)] px-5 py-3.5 font-mono text-[11.5px] tracking-normal text-[var(--p-muted)]">
                <span>{article.category}</span>
                <span className="inline-flex items-center gap-1 text-[var(--p-fg)]">
                  Read <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
