import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond } from 'next/font/google';
import Script from 'next/script';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/schibsted-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeProvider';
import { RouteAnalyticsTracker } from '@/components/analytics/RouteAnalyticsTracker';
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

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-cormorant',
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
    `${profile.name} — ${profile.role}`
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
      className={`relative ${cormorantGaramond.variable}`}
      suppressHydrationWarning
    >
      <head>
        <JsonLd data={personJsonLd} />
      </head>
      <body className="relative min-h-screen bg-white font-sans text-[#111318] antialiased selection:bg-[#111318] selection:text-white dark:bg-[#0B0C0F] dark:text-zinc-50 dark:selection:bg-white dark:selection:text-[#111318]">
        <Script
          id="gtm-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});`,
          }}
        />
        <Script
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          strategy="afterInteractive"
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
          <RouteAnalyticsTracker />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
