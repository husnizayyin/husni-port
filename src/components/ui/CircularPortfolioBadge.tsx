'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CircularPortfolioBadgeProps {
  href?: string;
  label?: string;
  target?: string;
  rel?: string;
  className?: string;
  onClick?: () => void;
}

export function CircularPortfolioBadge({
  href = '#work',
  label = 'VIEW PORTFOLIO • VIEW PORTFOLIO • ',
  target,
  rel,
  className,
  onClick,
}: CircularPortfolioBadgeProps) {
  const pathId = React.useId();

  return (
    <a
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      aria-label={label.replace(/•/g, '').trim()}
      className={cn(
        'group relative inline-flex h-[88px] w-[88px] items-center justify-center rounded-full bg-[#111318] text-white shadow-sm transition-transform duration-300 hover:scale-105 sm:h-[94px] sm:w-[94px] dark:bg-white dark:text-[#111318]',
        className
      )}
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full animate-spin-slow p-1.5"
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 50, 50 m -35, 0 a 35,35 0 1,1 70,0 a 35,35 0 1,1 -70,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="9.4"
          fontWeight="600"
          letterSpacing="1.65"
          className="font-sans uppercase"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {label}
          </textPath>
        </text>
      </svg>

      <span className="pointer-events-none absolute flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 transition-transform duration-300 group-hover:rotate-12 dark:border-[#111318]/15 dark:bg-[#111318]/5">
        <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
      </span>
    </a>
  );
}
