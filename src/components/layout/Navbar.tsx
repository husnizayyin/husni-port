'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Briefcase,
  FlaskConical,
  Home,
  Layers,
  Menu,
  User,
  X,
} from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { cn } from '@/lib/utils';

type NavSectionId = 'home' | 'work' | 'experiments' | 'about' | 'stack' | 'articles';

const NAV_SECTION_IDS: NavSectionId[] = [
  'home',
  'work',
  'experiments',
  'about',
  'stack',
  'articles',
];

/** Circular dot-arrow badge (6-dot right chevron) */
export function DotGridBadge({
  inverted = false,
  size = 'md',
}: {
  inverted?: boolean;
  size?: 'sm' | 'md';
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full',
        size === 'md' ? 'h-9 w-9' : 'h-7 w-7',
        inverted
          ? 'bg-[var(--p-bg)] text-[var(--p-fg)]'
          : 'bg-[#171717] text-[#fafafa]'
      )}
    >
      <svg
        viewBox="0 0 18 18"
        fill="currentColor"
        className={size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'}
      >
        <circle cx="5.5" cy="4.5" r="1.3" />
        <circle cx="9" cy="6.75" r="1.3" />
        <circle cx="12.5" cy="9" r="1.3" />
        <circle cx="9" cy="11.25" r="1.3" />
        <circle cx="5.5" cy="13.5" r="1.3" />
        <circle cx="5.5" cy="9" r="1.3" opacity="0.45" />
      </svg>
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const isArticlesRoute = pathname?.startsWith('/articles');
  const [expanded, setExpanded] = useState(false);
  const [activeNav, setActiveNav] = useState<NavSectionId>('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Scroll-reactive morphing + active section pill tracking
  useEffect(() => {
    const updateOnScroll = () => {
      setExpanded(window.scrollY > 40);

      if (!isHome) return;
      const viewportTrigger = window.innerHeight * 0.38;
      let current: NavSectionId = 'home';

      for (const id of NAV_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportTrigger) {
          current = id;
        }
      }
      setActiveNav(current);
    };

    updateOnScroll();
    window.addEventListener('scroll', updateOnScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateOnScroll);
  }, [isHome]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const renderActivePill = (id: NavSectionId) =>
    (isHome && activeNav === id) || (isArticlesRoute && id === 'articles') ? (
      <motion.span
        layoutId="nav-active-pill"
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] dark:bg-white/15 dark:shadow-none"
      />
    ) : null;

  return (
    <>
      <header className="fixed left-1/2 top-6 z-50 flex -translate-x-1/2 items-center gap-2">
        {/* Main Floating Liquid-Glass Pill (h-[52px] on mobile/tablet for 44px tap targets) */}
        <nav
          aria-label="Primary"
          className="ui-glass flex h-[52px] items-center gap-0.5 rounded-full border border-[var(--p-border)] bg-white/90 px-1.5 text-[14px] font-normal text-[var(--p-fg)] shadow-sm backdrop-blur-md transition-all duration-500 dark:bg-neutral-950/90 lg:h-[48px]"
        >
          {/* Home */}
          <Link
            href={isHome ? '#home' : '/'}
            onClick={() => {
              setMobileOpen(false);
              if (isHome) setActiveNav('home');
            }}
            className={cn(
              'relative z-10 flex h-[44px] items-center justify-center rounded-full transition-all duration-300 lg:h-[38px]',
              expanded ? 'w-[44px] px-0 lg:w-auto lg:px-3' : 'w-[44px] px-0 lg:w-[38px]',
              activeNav === 'home' && isHome
                ? 'text-[var(--p-fg)] font-medium'
                : 'text-[var(--p-fg)]/75 hover:text-[var(--p-fg)]'
            )}
            aria-label="Home"
          >
            {renderActivePill('home')}
            <Home className="h-[15px] w-[15px] shrink-0" />
            <span
              className={cn(
                'hidden overflow-hidden whitespace-nowrap transition-all duration-300 lg:inline',
                expanded ? 'ml-1.5 max-w-[54px] opacity-100' : 'ml-0 max-w-0 opacity-0'
              )}
            >
              Home
            </span>
          </Link>

          {/* Mobile & Tablet Quick-Access: Works */}
          <Link
            href={isHome ? '#work' : '/#work'}
            onClick={() => {
              setMobileOpen(false);
              if (isHome) setActiveNav('work');
            }}
            aria-label="Works"
            className={cn(
              'relative z-10 flex h-[44px] w-[44px] items-center justify-center rounded-full transition-colors lg:hidden',
              activeNav === 'work' && isHome
                ? 'text-[var(--p-fg)] font-medium'
                : 'text-[var(--p-fg)]/75 hover:text-[var(--p-fg)]'
            )}
          >
            {renderActivePill('work')}
            <Briefcase className="h-[15px] w-[15px] shrink-0" />
          </Link>

          {/* Mobile & Tablet Quick-Access: Articles */}
          <Link
            href="/articles"
            onClick={() => setMobileOpen(false)}
            aria-label="Articles"
            className={cn(
              'relative z-10 flex h-[44px] w-[44px] items-center justify-center rounded-full transition-colors lg:hidden',
              (activeNav === 'articles' && isHome) || isArticlesRoute
                ? 'text-[var(--p-fg)] font-medium'
                : 'text-[var(--p-fg)]/75 hover:text-[var(--p-fg)]'
            )}
          >
            {renderActivePill('articles')}
            <BookOpen className="h-[15px] w-[15px] shrink-0" />
          </Link>

          {/* Work */}
          <Link
            href={isHome ? '#work' : '/#work'}
            onClick={() => {
              if (isHome) setActiveNav('work');
            }}
            aria-label="Work"
            className={cn(
              'relative z-10 hidden h-[38px] items-center justify-center rounded-full transition-all duration-300 lg:flex',
              expanded ? 'px-3' : 'w-[38px] px-0',
              activeNav === 'work' && isHome
                ? 'text-[var(--p-fg)] font-medium'
                : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
            )}
          >
            {renderActivePill('work')}
            <Briefcase className="h-[15px] w-[15px] shrink-0" />
            <span
              className={cn(
                'overflow-hidden whitespace-nowrap transition-all duration-300',
                expanded ? 'ml-1.5 max-w-[54px] opacity-100' : 'ml-0 max-w-0 opacity-0'
              )}
            >
              Work
            </span>
          </Link>

          {/* Experiments */}
          <Link
            href={isHome ? '#experiments' : '/#experiments'}
            onClick={() => {
              if (isHome) setActiveNav('experiments');
            }}
            aria-label="Experiments"
            className={cn(
              'relative z-10 hidden h-[38px] items-center justify-center rounded-full transition-all duration-300 lg:flex',
              expanded ? 'px-3' : 'w-[38px] px-0',
              activeNav === 'experiments' && isHome
                ? 'text-[var(--p-fg)] font-medium'
                : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
            )}
          >
            {renderActivePill('experiments')}
            <FlaskConical className="h-[15px] w-[15px] shrink-0" />
            <span
              className={cn(
                'overflow-hidden whitespace-nowrap transition-all duration-300',
                expanded ? 'ml-1.5 max-w-[92px] opacity-100' : 'ml-0 max-w-0 opacity-0'
              )}
            >
              Experiments
            </span>
          </Link>

          {/* About */}
          <Link
            href={isHome ? '#about' : '/#about'}
            onClick={() => {
              if (isHome) setActiveNav('about');
            }}
            className={cn(
              'relative z-10 hidden h-[38px] items-center justify-center rounded-full transition-all duration-300 lg:flex',
              expanded ? 'px-3' : 'w-[38px] px-0',
              activeNav === 'about' && isHome
                ? 'text-[var(--p-fg)] font-medium'
                : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
            )}
            aria-label="About"
          >
            {renderActivePill('about')}
            <User className="h-[15px] w-[15px] shrink-0" />
            <span
              className={cn(
                'overflow-hidden whitespace-nowrap transition-all duration-300',
                expanded ? 'ml-1.5 max-w-[54px] opacity-100' : 'ml-0 max-w-0 opacity-0'
              )}
            >
              About
            </span>
          </Link>

          {/* Stack */}
          <Link
            href={isHome ? '#stack' : '/#stack'}
            onClick={() => {
              if (isHome) setActiveNav('stack');
            }}
            className={cn(
              'relative z-10 hidden h-[38px] items-center justify-center rounded-full transition-all duration-300 lg:flex',
              expanded ? 'px-3' : 'w-[38px] px-0',
              activeNav === 'stack' && isHome
                ? 'text-[var(--p-fg)] font-medium'
                : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
            )}
            aria-label="Stack"
          >
            {renderActivePill('stack')}
            <Layers className="h-[15px] w-[15px] shrink-0" />
            <span
              className={cn(
                'overflow-hidden whitespace-nowrap transition-all duration-300',
                expanded ? 'ml-1.5 max-w-[54px] opacity-100' : 'ml-0 max-w-0 opacity-0'
              )}
            >
              Stack
            </span>
          </Link>

          {/* Articles (direct to /articles, also tracks #articles sliding pill on Home) */}
          <Link
            href="/articles"
            className={cn(
              'relative z-10 hidden h-[38px] items-center justify-center rounded-full transition-all duration-300 lg:flex',
              expanded || isArticlesRoute ? 'px-3' : 'w-[38px] px-0',
              (activeNav === 'articles' && isHome) || isArticlesRoute
                ? 'text-[var(--p-fg)] font-medium'
                : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
            )}
            aria-label="Articles"
          >
            {renderActivePill('articles')}
            <BookOpen className="h-[15px] w-[15px] shrink-0" />
            <span
              className={cn(
                'overflow-hidden whitespace-nowrap transition-all duration-300',
                expanded || isArticlesRoute
                  ? 'ml-1.5 max-w-[66px] opacity-100'
                  : 'ml-0 max-w-0 opacity-0'
              )}
            >
              Articles
            </span>
          </Link>

          {/* Mobile & Tablet Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-[var(--p-fg)]/80 transition-colors hover:text-[var(--p-fg)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>

        {/* Primary Inverted CTA Pill ("Services") */}
        <Link
          href="/services/shopify-nextjs-developer"
          className="hidden h-[48px] items-center gap-3 rounded-full bg-[var(--p-fg)] pl-1.5 pr-5 text-[14px] font-medium text-[var(--p-bg)] shadow-[0_8px_30px_rgba(0,0,0,0.16)] transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98] lg:inline-flex"
        >
          <DotGridBadge inverted size="md" />
          <span className="whitespace-nowrap">Services</span>
        </Link>
      </header>

      {/* Mobile & Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed inset-x-4 top-[84px] z-50 mx-auto max-w-md rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-4 shadow-2xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {[
                { label: 'Home', href: '/#home' },
                { label: 'Works', href: '/#work' },
                { label: 'Experiments', href: '/#experiments' },
                { label: 'About & Journey', href: '/#about' },
                { label: 'My Stack', href: '/#stack' },
                { label: 'Articles', href: '/articles' },
                { label: 'Services', href: '/services/shopify-nextjs-developer' },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl px-3.5 text-[16px] font-medium text-[var(--p-fg)] transition-colors hover:bg-[var(--p-surface)]"
                >
                  {item.label}
                </Link>
              ))}
              <a
                href={`mailto:${PROFILE.email}`}
                className="mt-2 flex min-h-[44px] items-center justify-center gap-2.5 rounded-full bg-[var(--p-fg)] py-2 pl-2 pr-5 text-[14px] font-medium text-[var(--p-bg)]"
              >
                <DotGridBadge inverted size="sm" />
                <span>Email Husni</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
