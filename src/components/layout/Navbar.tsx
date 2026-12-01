'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '@/data/profile';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const isArticlesRoute = pathname?.startsWith('/articles');

  const [activeSection, setActiveSection] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const ids = NAV_ITEMS.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  return (
    <>
      {/* Desktop Soft Top Fade Curtain behind floating bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 hidden h-20 bg-gradient-to-b from-white via-white/80 to-transparent lg:block dark:from-[#09090B] dark:via-[#09090B]/80 dark:to-transparent"
      />

      <header className="fixed inset-x-0 top-0 z-40 lg:top-4 lg:mx-auto lg:max-w-7xl lg:px-8">
        <div
          className={cn(
            'flex items-center justify-between border-b px-4 py-2.5 transition-all duration-300 sm:px-6 lg:rounded-full lg:border lg:px-5',
            scrolled
              ? 'border-zinc-200/90 bg-white/95 shadow-sm backdrop-blur-xl lg:bg-white/90 lg:shadow-editorial-light dark:border-zinc-800/90 dark:bg-[#09090B]/95 lg:dark:bg-zinc-950/90 lg:dark:shadow-editorial-dark'
              : 'border-zinc-200/70 bg-white/90 backdrop-blur-md lg:border-zinc-200/60 lg:bg-white/80 dark:border-zinc-800/70 dark:bg-[#09090B]/90 lg:dark:border-zinc-800/60 lg:dark:bg-zinc-950/80'
          )}
        >
          {/* Brand Signature */}
          <Link
            href={isHome ? '#top' : '/'}
            onClick={() => setActiveSection('')}
            className="group flex items-center gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 font-display text-sm font-semibold text-white transition-transform group-hover:scale-105 dark:bg-white dark:text-zinc-950">
              HZ
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-white">
                {PROFILE.shortName}
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-wider text-zinc-500 sm:block dark:text-zinc-400">
                Software Engineer
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const isArticlesItem = item.id === 'articles';
              const isActive = isArticlesRoute
                ? isArticlesItem
                : activeSection === item.id;
              const href = isArticlesItem
                ? '/articles'
                : isHome
                  ? `#${item.id}`
                  : `/#${item.id}`;

              return (
                <Link
                  key={item.id}
                  href={href}
                  onClick={() => {
                    if (!isArticlesItem && isHome) setActiveSection(item.id);
                  }}
                  className={cn(
                    'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'text-zinc-950 dark:text-white'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-zinc-100 dark:bg-zinc-800/90"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Controls: Theme Switch + Contact CTA */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            <Link
              href={isHome ? '#contact' : '/#contact'}
              className="hidden items-center gap-1 rounded-full bg-zinc-950 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 sm:inline-flex dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              aria-label="Toggle mobile menu"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-900 lg:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="border-b border-zinc-200 bg-white/95 px-4 py-4 shadow-lg backdrop-blur-xl lg:hidden dark:border-zinc-800 dark:bg-[#09090B]/95"
            >
              <nav aria-label="Mobile" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isArticlesItem = item.id === 'articles';
                  const href = isArticlesItem
                    ? '/articles'
                    : isHome
                      ? `#${item.id}`
                      : `/#${item.id}`;
                  return (
                    <Link
                      key={item.id}
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  href={isHome ? '#contact' : '/#contact'}
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
                >
                  <span>Let&apos;s Talk</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
