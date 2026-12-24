import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Inter, Reenie_Beanie } from 'next/font/google';
import localFont from 'next/font/local';
import Script from 'next/script';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeProvider';
import { RouteAnalyticsTracker } from '@/components/analytics/RouteAnalyticsTracker';
import { RouteLoadingIndicator } from '@/components/shell/RouteLoadingIndicator';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  getPortfolioExperiences,
  getPortfolioTechStack,
  getSiteProfile,
} from '@/lib/cms';
import {
  SITE_URL,
  buildOgImageFromCms,
  buildPersonAndWebsiteJsonLd,
} from '@/lib/seo';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || 'GTM-PR75M5X4';

const saans = localFont({
  src: [
    { path: './fonts/saans/Saans-TRIAL-Regular.otf', weight: '400', style: 'normal' },
    { path: './fonts/saans/Saans-TRIAL-Medium.otf', weight: '500', style: 'normal' },
    { path: './fonts/saans/Saans-TRIAL-SemiBold.otf', weight: '600', style: 'normal' },
    { path: './fonts/saans/Saans-TRIAL-Bold.otf', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-saans',
});

const saansMono = localFont({
  src: [
    { path: './fonts/saans/SaansMono-TRIAL-Regular.otf', weight: '400', style: 'normal' },
    { path: './fonts/saans/SaansMono-TRIAL-Medium.otf', weight: '500', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-saans-mono',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-inter',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-ibm-mono',
});

const reenieBeanie = Reenie_Beanie({
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
  variable: '--font-reenie',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#09090B' },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const [profile, techStack] = await Promise.all([
    getSiteProfile(),
    getPortfolioTechStack(),
  ]);

  const cleanHandle = profile.handle.replace(/^@/, '').trim();
  const defaultTitle =
    'Husni Zayyin Ansori | Senior Full-Stack Software Engineer';
  const defaultDescription =
    'Senior Full-Stack Software Engineer (5+ yrs) architecting scalable Next.js, Payload CMS v3, Flutter & custom Shopify systems for global remote product teams.';
  const ogImage = buildOgImageFromCms(
    profile.meta?.image,
    '/og-image.jpg',
    `${profile.name}: ${profile.role}`
  );

  const dynamicKeywords = Array.from(
    new Set([
      profile.name,
      profile.shortName,
      cleanHandle,
      profile.handle,
      'Husni Zayyin',
      'Software Engineer Jakarta',
      'Software Engineer Indonesia',
      'Full Stack Developer Jakarta',
      profile.githubHandle,
      ...techStack.slice(0, 12).map((t) => `${t.name} Developer`),
    ].filter(Boolean))
  );

  return {
    metadataBase: new URL('https://husnizayn.com'),
    title: {
      default: defaultTitle,
      template: `%s | ${profile.name}`,
    },
    description: defaultDescription,
    keywords: dynamicKeywords,
    authors: [{ name: profile.name, url: SITE_URL }],
    creator: profile.name,
    publisher: profile.name,
    alternates: {
      canonical: '/',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      google: [
        '7WCxRQWaoo0AJFZkHLpXeXgv6sUe-IgIDU3h',
        'eTOVOz4ygN2R6mxmfWGxnUQZcXwYSZ9aeMupYFeeXxU',
      ],
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      alternateLocale: ['id_ID'],
      url: SITE_URL,
      siteName: profile.name,
      title: defaultTitle,
      description: defaultDescription,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      site: profile.handle,
      creator: profile.handle,
      title: defaultTitle,
      description: defaultDescription,
      images: [ogImage.url],
    },
    manifest: '/site.webmanifest',
    icons: {
      icon: [
        { url: '/favicon.ico' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon.png', sizes: '48x48', type: 'image/png' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, techStack, experiences] = await Promise.all([
    getSiteProfile(),
    getPortfolioTechStack(),
    getPortfolioExperiences(),
  ]);

  const personJsonLd = buildPersonAndWebsiteJsonLd(profile, techStack, experiences);

  return (
    <html
      lang="en"
      className={`relative dark ${inter.variable} ${saans.variable} ${saansMono.variable} ${ibmPlexMono.variable} ${reenieBeanie.variable}`}
      suppressHydrationWarning
    >
      <body className="relative min-h-screen bg-[#ffffff] font-sans text-[#0a0a0a] antialiased selection:bg-[#adfa1d] selection:text-[#0a0a0a] dark:bg-[#0a0a0a] dark:text-[#fafafa]">
        <JsonLd data={personJsonLd} />
        <Script
          id="gtm-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){
  window.dataLayer = window.dataLayer || [];
  function gtag(){window.dataLayer.push(arguments);}
  window.gtag = gtag;
  var isInternal = false;
  try {
    var sp = new URLSearchParams(window.location.search);
    var t = sp.get('internal_traffic');
    if (t === '1' || t === 'true') { localStorage.setItem('hz_internal_traffic', '1'); }
    else if (t === '0' || t === 'false') { localStorage.removeItem('hz_internal_traffic'); }
    var host = window.location.hostname.toLowerCase();
    isInternal =
      localStorage.getItem('hz_internal_traffic') === '1' ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '[::1]' ||
      host.endsWith('.local') ||
      host.endsWith('.vercel.app') ||
      window.location.pathname.indexOf('/admin') === 0;
  } catch (e) {}
  window.__HZ_INTERNAL_TRAFFIC__ = isInternal;
  if (isInternal) {
    gtag('set', { traffic_type: 'internal' });
  }
  window.dataLayer.push({
    page_path: window.location.pathname,
    page_location: window.location.href,
    page_title: document.title,
    traffic_type: isInternal ? 'internal' : 'external'
  });
  gtag('js', new Date());
  if (!isInternal) {
    window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
  }
})();`,
          }}
        />
        <Script
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          strategy="lazyOnload"
        />
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            title="Google Tag Manager"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-zinc-950 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white dark:focus:bg-white dark:focus:text-zinc-950"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <RouteLoadingIndicator />
          <RouteAnalyticsTracker />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
