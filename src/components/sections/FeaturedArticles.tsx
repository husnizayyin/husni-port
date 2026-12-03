'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Clock, Globe } from 'lucide-react';
import type { CmsArticle } from '@/lib/cms-types';

export function FeaturedArticles({ articles }: { articles: CmsArticle[] }) {
  const latestFour = articles.slice(0, 4);

  return (
    <section
      id="articles"
      aria-label="Featured Latest Articles"
      className="bg-white py-16 sm:py-24 dark:bg-[#0B0C0F]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Centered Editorial Header */}
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:items-end md:text-left">
          <div className="max-w-2xl">
            <h2 className="font-serif text-[42px] font-normal leading-[1.06] tracking-[-0.02em] text-[#111318] sm:text-[52px] dark:text-white">
              Engineering Notes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#646973] sm:text-[15px] dark:text-zinc-400">
              Architecture decisions, trade-offs, and implementation breakdowns from real production systems.
            </p>
          </div>

          <Link
            href="/articles"
            className="inline-flex items-center gap-2 rounded-full border border-[#E2E5EB] bg-white px-5 py-2.5 text-xs font-medium text-[#111318] transition-colors hover:border-[#111318] hover:bg-[#111318] hover:text-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-[#111318]"
          >
            <span>View All Articles ({articles.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* 2x2 Editorial Article Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {latestFour.map((article, idx) => (
            <motion.article
              key={article.slug}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#ECEEF2] bg-white transition-all hover:border-[#D0D4DC] hover:shadow-[0_12px_36px_-16px_rgba(17,19,24,0.08)] dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
            >
              <div>
                {article.heroImage && (
                  <Link
                    href={`/articles/${article.slug}`}
                    className="block overflow-hidden border-b border-[#ECEEF2] bg-[#F4F5F7] dark:border-zinc-800/80 dark:bg-zinc-900"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={article.heroImage.src}
                      alt={article.heroImage.alt}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </Link>
                )}

                <div className="p-6 pb-0 sm:p-8 sm:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#646973] dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                      {article.categoryObj ? (
                        <Link
                          href={`/articles/category/${article.categoryObj.slug}`}
                          className="rounded-full bg-[#F4F5F7] px-3 py-1 text-[11px] font-medium text-[#111318] transition-colors hover:bg-[#111318] hover:text-white dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-white dark:hover:text-[#111318]"
                        >
                          {article.categoryObj.name}
                        </Link>
                      ) : (
                        <span className="rounded-full bg-[#F4F5F7] px-3 py-1 text-[11px] font-medium text-[#111318] dark:bg-zinc-800 dark:text-zinc-200">
                          {article.category}
                        </span>
                      )}
                      <span className="text-[11px]">{article.publishedAt}</span>
                    </div>

                    <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                      <Clock className="h-3 w-3" />
                      {article.readTime}
                    </span>
                  </div>

                  <Link href={`/articles/${article.slug}`} className="mt-5 block">
                    <h3 className="font-serif text-[24px] font-medium leading-[1.2] tracking-[-0.01em] text-[#111318] transition-opacity group-hover:opacity-75 sm:text-[26px] dark:text-white">
                      {article.title}
                    </h3>
                  </Link>

                  <p className="mt-3 line-clamp-2 text-[13.5px] leading-[1.68] text-[#525660] dark:text-zinc-400">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEEF2] px-6 py-5 sm:px-8 dark:border-zinc-800/80">
                {article.liveUrl ? (
                  <a
                    href={article.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#646973] transition-colors hover:text-[#111318] dark:text-zinc-400 dark:hover:text-white"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>{article.liveDomain ?? 'Live Platform'}</span>
                  </a>
                ) : (
                  <span className="font-mono text-[11px] text-[#646973] dark:text-zinc-400">
                    {article.repoName}
                  </span>
                )}

                <Link
                  href={`/articles/${article.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111318] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
                >
                  <span>Read Article</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
