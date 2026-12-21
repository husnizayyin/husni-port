'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import {
  markAnalyticsPageReady,
  resolveContentGroup,
  trackEvent,
} from '@/lib/analytics';

const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000;

export function RouteAnalyticsTracker() {
  const pathname = usePathname();
  const isInitialLoad = useRef(true);
  const lastActiveAt = useRef<number>(Date.now());

  useEffect(() => {
    if (!pathname) return;

    // Initial hard page load is tracked by gtm.js; wait a tick so gtm.start precedes custom events
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      const timer = window.setTimeout(() => {
        markAnalyticsPageReady();
      }, 250);
      return () => window.clearTimeout(timer);
    }

    lastActiveAt.current = Date.now();
    trackEvent('virtual_pageview', {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
      content_group: resolveContentGroup(pathname),
    });
  }, [pathname]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        lastActiveAt.current = Date.now();
        return;
      }

      // If user returns to a background tab after GA4's 30-min session timeout,
      // emit a fresh virtual_pageview so subsequent scroll/click events do not create "(not set)" landing pages.
      if (Date.now() - lastActiveAt.current >= SESSION_IDLE_TIMEOUT_MS) {
        const currentPath = window.location.pathname;
        lastActiveAt.current = Date.now();
        trackEvent('virtual_pageview', {
          page_path: currentPath,
          page_location: window.location.href,
          page_title: document.title,
          content_group: resolveContentGroup(currentPath),
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return null;
}
