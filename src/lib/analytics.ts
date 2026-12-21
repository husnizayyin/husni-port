export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

const INTERNAL_TRAFFIC_KEY = 'hz_internal_traffic';
const NON_PROD_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

interface QueuedEvent {
  eventName: string;
  params: AnalyticsParams;
}

let pageViewReady = false;
const pendingEvents: QueuedEvent[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

export function isInternalTraffic(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const searchParams = new URLSearchParams(window.location.search);
    const toggle = searchParams.get('internal_traffic');
    if (toggle === '1' || toggle === 'true') {
      window.localStorage.setItem(INTERNAL_TRAFFIC_KEY, '1');
      window.__HZ_INTERNAL_TRAFFIC__ = true;
      return true;
    }
    if (toggle === '0' || toggle === 'false') {
      window.localStorage.removeItem(INTERNAL_TRAFFIC_KEY);
      window.__HZ_INTERNAL_TRAFFIC__ = false;
    }

    if (
      window.__HZ_INTERNAL_TRAFFIC__ === true ||
      window.localStorage.getItem(INTERNAL_TRAFFIC_KEY) === '1'
    ) {
      return true;
    }
  } catch {
    // Ignore storage access errors in restricted browsers
  }

  const host = window.location.hostname.toLowerCase();
  if (
    NON_PROD_HOSTS.has(host) ||
    host.endsWith('.local') ||
    host.endsWith('.vercel.app')
  ) {
    return true;
  }

  return window.location.pathname.startsWith('/admin');
}

export function resolveContentGroup(pathname: string): string {
  if (pathname.startsWith('/articles/') && pathname !== '/articles') {
    return 'article_detail';
  }
  if (pathname === '/articles') return 'articles_index';
  if (pathname.startsWith('/services/')) return 'service_page';
  if (pathname === '/sitemap') return 'html_sitemap';
  return 'portfolio_home';
}

function pushToDataLayer(eventName: string, params: AnalyticsParams): void {
  if (typeof window === 'undefined') return;
  if (isInternalTraffic()) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    page_path: params.page_path ?? window.location.pathname,
    page_location: params.page_location ?? window.location.href,
    page_title: params.page_title ?? document.title,
    ...params,
  });
}

export function markAnalyticsPageReady(): void {
  pageViewReady = true;
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  while (pendingEvents.length > 0) {
    const next = pendingEvents.shift();
    if (next) pushToDataLayer(next.eventName, next.params);
  }
}

export function trackEvent(eventName: string, params: AnalyticsParams = {}): void {
  if (typeof window === 'undefined') return;
  if (isInternalTraffic()) return;

  // Always let virtual_pageview through immediately and mark page context ready
  if (eventName === 'virtual_pageview') {
    pushToDataLayer(eventName, params);
    markAnalyticsPageReady();
    return;
  }

  // Defer early mount events (e.g. article_view, scroll) until initial gtm.js page_view settles
  // to prevent GA4 from recording "(not set)" landing page sessions.
  if (!pageViewReady) {
    pendingEvents.push({ eventName, params });
    if (!flushTimer) {
      flushTimer = setTimeout(() => {
        markAnalyticsPageReady();
      }, 600);
    }
    return;
  }

  pushToDataLayer(eventName, params);
}
