'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { FaGooglePlay } from 'react-icons/fa6';
import type { CmsCaseStudy } from '@/lib/cms-types';

export function CaseStudies({ caseStudies }: { caseStudies: CmsCaseStudy[] }) {
  return (
    <section
      id="work"
      aria-label="Selected Projects and Production Systems"
      className="bg-white py-16 sm:py-24 dark:bg-[#0B0C0F]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Centered Editorial Serif Header (Matches "Selected Projects" in reference) */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-[44px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111318] sm:text-[54px] lg:text-[62px] dark:text-white">
            Selected Projects
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#646973] sm:text-[15px] dark:text-zinc-400">
            15+ live web platforms, mobile apps, Shopify systems, and internal ERP/HRIS tools shipped for teams across Singapore and Indonesia.
          </p>
        </div>

        {/* Flagship Feature Card: Cartivern — Easy Delivery & Pickup */}
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="mt-12 overflow-hidden rounded-[32px] bg-[#F4F5F7] p-5 sm:p-8 lg:p-10 dark:bg-zinc-900/65"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[11px] font-medium text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.04)] dark:bg-zinc-950 dark:text-zinc-200">
                  <Image
                    src="/articles/cartivern/cartivern-app-icon.png"
                    alt="Cartivern icon"
                    width={32}
                    height={32}
                    sizes="32px"
                    className="h-4 w-4 rounded-[4px] object-contain"
                  />
                  <span>Flagship Build · Shopify App Store</span>
                </div>

                <h3 className="mt-5 font-serif text-[32px] font-normal leading-[1.12] tracking-[-0.015em] text-[#111318] sm:text-[36px] dark:text-white">
                  Cartivern — Easy Delivery &amp; Pickup
                </h3>

                <p className="mt-4 text-[13.5px] leading-[1.7] text-[#525660] dark:text-zinc-400">
                  End-to-end Shopify app combining Online Store 2.0 Theme App Extensions, server-side Checkout UI validation, real-time slot-capacity throttling, postal-code rate zones, and printable kitchen prep sheets for F&amp;B merchants.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {['Remix', 'TypeScript', 'Shopify Functions', 'Prisma', 'Polaris'].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#525660] dark:bg-zinc-950 dark:text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/articles/building-cartivern-shopify-pickup-and-local-delivery-app"
                  className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
                >
                  <span>Read Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-[22px] border border-[#E5E7EB]/80 bg-white shadow-[0_12px_40px_-16px_rgba(17,19,24,0.1)] dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between border-b border-[#ECEEF2] bg-[#FAFAFB] px-4 py-2.5 font-mono text-[10px] text-[#646973] dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-400">
                  <span>admin.shopify.com / apps / cartivern</span>
                  <span>PRODUCTION UI</span>
                </div>
                <img
                  src="/articles/cartivern/screen-dashboard.png"
                  alt="Cartivern — Easy Delivery & Pickup Shopify Admin Dashboard"
                  loading="lazy"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </motion.article>

        {/* 2x2 Production Systems Editorial Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {caseStudies.map((cs, idx) => (
            <motion.article
              key={cs.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="group flex flex-col justify-between rounded-[28px] border border-[#ECEEF2] bg-[#F8F9FA] p-6 transition-colors hover:border-[#D0D4DC] hover:bg-[#F4F5F7] sm:p-8 dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#646973] dark:text-zinc-400">
                  <span className="inline-flex items-center gap-2 font-medium text-[#111318] dark:text-zinc-100">
                    <span className="font-mono text-[11px] text-[#8B919E]">{cs.index}</span>
                    <span>·</span>
                    <span>{cs.client}</span>
                  </span>
                  <span className="font-mono text-[11px]">{cs.period}</span>
                </div>

                <h3 className="mt-4 font-serif text-[26px] font-normal leading-[1.18] tracking-[-0.015em] text-[#111318] sm:text-[28px] dark:text-white">
                  {cs.title}
                </h3>

                <p className="mt-3 text-[13.5px] leading-[1.68] text-[#525660] dark:text-zinc-400">
                  {cs.summary}
                </p>

                {/* Deliverables White Cards */}
                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {cs.deliverables.map((item) => {
                    const inner = (
                      <>
                        <div className="min-w-0">
                          <div className="truncate text-[12.5px] font-semibold text-[#111318] dark:text-zinc-100">
                            {item.name}
                          </div>
                          <div className="mt-0.5 truncate font-mono text-[10px] text-[#646973] dark:text-zinc-400">
                            {item.stack}
                          </div>
                        </div>
                        {item.url && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F4F5F7] text-[#111318] transition-colors group-hover/link:bg-[#111318] group-hover/link:text-white dark:bg-zinc-800 dark:text-zinc-200 dark:group-hover/link:bg-white dark:group-hover/link:text-[#111318]">
                            {item.linkType === 'play' ? (
                              <FaGooglePlay className="h-2.5 w-2.5" />
                            ) : (
                              <ArrowUpRight className="h-3 w-3" />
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
                          className="group/link flex items-center justify-between gap-2 rounded-[16px] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(17,19,24,0.03)] transition-all hover:-translate-y-0.5 hover:shadow-sm dark:bg-zinc-950/90"
                        >
                          {inner}
                        </a>
                      );
                    }

                    return (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-2 rounded-[16px] bg-white/75 px-3.5 py-2.5 dark:bg-zinc-950/60"
                      >
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs text-[#646973] dark:border-zinc-800 dark:text-zinc-400">
                <span>
                  <strong className="font-semibold text-[#111318] dark:text-white">
                    {cs.heroMetric}
                  </strong>{' '}
                  · {cs.location}
                </span>
                <a
                  href="#experience"
                  className="inline-flex items-center gap-1 font-medium text-[#111318] transition-opacity hover:opacity-70 dark:text-zinc-200"
                >
                  <span>Role details</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Subtle Contextual Link to Specialized Architecture Pillar */}
        <div className="mt-8 flex justify-center">
          <Link
            href="/services/shopify-nextjs-developer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525660] underline-offset-4 transition-colors hover:text-[#111318] hover:underline dark:text-zinc-400 dark:hover:text-white"
          >
            <span>Explore Custom Shopify &amp; Next.js Architecture →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
