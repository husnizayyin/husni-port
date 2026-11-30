'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { PROFILE } from '@/data/profile';
import { useAppSound } from '@/context/SoundProvider';

function ScrubWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.25, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.26em] inline-block">
      {word}
    </motion.span>
  );
}

export function AboutPillars() {
  const manifestoRef = useRef<HTMLHeadingElement>(null);
  const { playSound } = useAppSound();

  const { scrollYProgress } = useScroll({
    target: manifestoRef,
    offset: ['start 85%', 'end 50%'],
  });

  const words = PROFILE.manifesto.split(' ');

  return (
    <section
      id="about"
      aria-label="Core Capabilities"
      className="relative border-b border-zinc-200/80 py-16 sm:py-24 lg:py-28 dark:border-zinc-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Eyebrow */}
        <div className="flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          <span className="h-2 w-2 rounded-full bg-[#FF5C1A]" />
          <span>01 / Core Capabilities</span>
        </div>

        {/* Concise Scroll-Scrubbed Heading + Contextual Subheading */}
        <h2
          ref={manifestoRef}
          className="relative mt-3 max-w-3xl text-3xl font-bold leading-[1.15] tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl dark:text-white"
        >
          {words.map((word, i) => {
            const start = i / words.length;
            const end = start + 1 / words.length;
            return (
              <ScrubWord
                key={`${word}-${i}`}
                word={word}
                progress={scrollYProgress}
                range={[start, end]}
              />
            );
          })}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
          {PROFILE.manifestoSub}
        </p>

        {/* Three Clear Capability Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROFILE.pillars.map((pillar, idx) => (
            <motion.article
              key={pillar.index}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              onPointerDown={() => playSound('tick')}
              className="group relative flex flex-col justify-between rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-editorial-light transition-colors hover:border-zinc-300 sm:p-7 md:[&:nth-child(3)]:col-span-2 lg:[&:nth-child(3)]:col-span-1 dark:border-zinc-800/90 dark:bg-zinc-900/60 dark:shadow-editorial-dark dark:hover:border-zinc-700"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-zinc-400 dark:text-zinc-500">
                    0{idx + 1}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125"
                    style={{ backgroundColor: pillar.accent }}
                  />
                </div>

                <h3 className="mt-4 text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {pillar.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {pillar.summary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                {pillar.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-zinc-200/80 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
