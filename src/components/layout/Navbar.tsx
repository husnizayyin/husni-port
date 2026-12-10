'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { NAV_ITEMS } from '@/data/profile';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const isArticlesRoute = pathname?.startsWith('/articles');
  const isServicesRoute = pathname?.startsWith('/services');

  const [activeSection, setActiveSection] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const ids = NAV_ITEMS.filter(
      (i) => i.id !== 'articles' && i.id !== 'services'
    ).map((item) => item.id);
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
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-colors duration-300',
        scrolled
          ? 'border-b border-[#ECEEF2] bg-white/90 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-[#0B0C0F]/90'
          : 'border-b border-[#ECEEF2]/80 bg-white/95 backdrop-blur-md dark:border-zinc-900 dark:bg-[#0B0C0F]/95'
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
        {/* Editorial Serif Wordmark */}
        <Link
          href={isHome ? '#top' : '/'}
          onClick={() => setActiveSection('')}
          className="font-serif text-[26px] font-medium tracking-[-0.01em] text-[#111318] transition-opacity hover:opacity-75 dark:text-white"
        >
          Husni
        </Link>

        {/* Centered Minimal Navigation Links */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => {
            const isArticlesItem = item.id === 'articles';
            const isServicesItem = item.id === 'services';
            const isExternalRoute = isArticlesItem || isServicesItem;
            const isActive = isArticlesRoute
              ? isArticlesItem
              : isServicesRoute
                ? isServicesItem
                : activeSection === item.id;
            const href = isArticlesItem
              ? '/articles'
              : isServicesItem
                ? '/services/shopify-nextjs-developer'
                : isHome
                  ? `#${item.id}`
                  : `/#${item.id}`;

            return (
              <Link
                key={item.id}
                href={href}
                onClick={() => {
                  if (!isExternalRoute && isHome) setActiveSection(item.id);
                }}
                className={cn(
                  'relative text-[13px] font-medium transition-colors',
                  isActive
                    ? 'text-[#111318] dark:text-white'
                    : 'text-[#646973] hover:text-[#111318] dark:text-zinc-400 dark:hover:text-white'
                )}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="editorial-nav-dot"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#111318] dark:bg-white"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Theme Toggle + Obsidian Pill CTA */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          <Link
            href={isHome ? '#contact' : '/#contact'}
            className="hidden items-center gap-1.5 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white transition-all hover:bg-[#232730] sm:inline-flex dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
          >
            <span>Book A Call</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            aria-label="Toggle mobile menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111318] md:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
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
            className="border-t border-[#ECEEF2] bg-white px-5 py-4 shadow-lg md:hidden dark:border-zinc-800 dark:bg-[#0B0C0F]"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isArticlesItem = item.id === 'articles';
                const isServicesItem = item.id === 'services';
                const href = isArticlesItem
                  ? '/articles'
                  : isServicesItem
                    ? '/services/shopify-nextjs-developer'
                    : isHome
                      ? `#${item.id}`
                      : `/#${item.id}`;
                return (
                  <Link
                    key={item.id}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#525660] transition-colors hover:bg-[#F4F5F7] hover:text-[#111318] dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href={isHome ? '#contact' : '/#contact'}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white dark:bg-white dark:text-[#111318]"
              >
                <span>Book A Call</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
