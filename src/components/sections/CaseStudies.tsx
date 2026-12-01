'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FaGooglePlay } from 'react-icons/fa6';
import { CASE_STUDIES } from '@/data/experience';

export function CaseStudies() {
  return (
    <section
      id="work"
      aria-label="Selected Work and Production Systems"
      className="border-b border-zinc-200/80 py-16 sm:py-24 dark:border-zinc-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-[#FF5C1A]" />
              <span>01 / Selected Work</span>
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl dark:text-white">
              Production systems shipped.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            15 live web platforms, mobile apps, Shopify systems, and internal ERP/HRIS tools built for teams in Singapore and Indonesia.
          </p>
        </div>

        {/* Flagship Visual Feature: Veyronix Shopify App */}
        <article className="mt-10 overflow-hidden rounded-3xl border border-zinc-200/90 bg-white shadow-editorial-light dark:border-zinc-800/90 dark:bg-zinc-900/50 dark:shadow-editorial-dark">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#FF5C1A]">
                  <span>Flagship Build</span>
                  <span className="text-zinc-300 dark:text-zinc-700">/</span>
                  <span className="text-zinc-500 dark:text-zinc-400">Shopify App Store</span>
                </div>
                <h3 className="mt-3 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
                  Veyronix — Local Delivery &amp; Store Pickup Engine
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  End-to-end Shopify app combining Theme App Extensions, Checkout UI validation, slot-capacity throttling, postal-code rate zones, and kitchen prep sheets for F&amp;B merchants.
                </p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {['Remix', 'TypeScript', 'Shopify Functions', 'Prisma', 'Polaris'].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-zinc-200/80 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                <Link
                  href="/articles/building-veyronix-shopify-pickup-and-local-delivery-app"
                  className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <span>Read Architecture Breakdown</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="relative border-t border-zinc-200/80 bg-zinc-50 p-4 sm:p-6 lg:col-span-7 lg:border-l lg:border-t-0 dark:border-zinc-800/80 dark:bg-zinc-950/60">
              <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center justify-between border-b border-zinc-200/80 bg-zinc-50/90 px-3.5 py-2 font-mono text-[10px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-400">
                  <span>admin.shopify.com / apps / veyronix</span>
                  <span>PRODUCTION UI</span>
                </div>
                <img
                  src="/articles/veyronix/screen-dashboard.png"
                  alt="Veyronix Shopify Admin Dashboard"
                  loading="lazy"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </article>

        {/* Compact 2x2 Production Systems Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {CASE_STUDIES.map((cs) => (
            <article
              key={cs.id}
              className="flex flex-col justify-between rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-editorial-light transition-colors hover:border-zinc-400 sm:p-7 dark:border-zinc-800/90 dark:bg-zinc-900/50 dark:shadow-editorial-dark dark:hover:border-zinc-600"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: cs.accent }}
                    />
                    {cs.client}
                  </span>
                  <span>{cs.period}</span>
                </div>

                <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight text-zinc-950 dark:text-white">
                  {cs.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {cs.summary}
                </p>

                {/* Deliverables List */}
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {cs.deliverables.map((item) => {
                    const inner = (
                      <>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {item.name}
                          </div>
                          <div className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                            {item.stack}
                          </div>
                        </div>
                        {item.url && (
                          <span className="shrink-0 text-zinc-400 transition-colors group-hover/link:text-[#FF5C1A]">
                            {item.linkType === 'play' ? (
                              <FaGooglePlay className="h-3 w-3" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            )}
                          </span>
                        )}
                      </>
                    );

                    if (item.url) {
                      return (
                        <a
                          key={item.name}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/link flex items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3 py-2.5 transition-colors hover:border-zinc-400 hover:bg-white dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
                        >
                          {inner}
                        </a>
                      );
                    }

                    return (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/60 bg-zinc-50/40 px-3 py-2.5 dark:border-zinc-800/60 dark:bg-zinc-950/30"
                      >
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4 font-mono text-[11px] text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
                <span>
                  <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {cs.heroMetric}
                  </strong>{' '}
                  · {cs.location}
                </span>
                <a
                  href="#experience"
                  className="inline-flex items-center gap-1 font-medium text-zinc-700 transition-colors hover:text-[#FF5C1A] dark:text-zinc-300 dark:hover:text-[#FF7844]"
                >
                  <span>Role details</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
