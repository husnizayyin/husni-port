import { withPayload } from '@payloadcms/next/withPayload';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    const cspReportOnly = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://va.vercel-scripts.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://vitals.vercel-insights.com https://api.github.com https://github-contributions-api.jogruber.de",
      "frame-src 'self' https://www.googletagmanager.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join('; ');

    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy-Report-Only',
            value: cspReportOnly,
          },
        ],
      },
      {
        source: '/api/media/file/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, s-maxage=31536000, immutable',
          },
        ],
      },
      {
        source: '/:path*.pdf',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow',
          },
        ],
      },
      {
        source: '/cv/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow',
          },
        ],
      },
      {
        source: '/articles/tag/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, follow',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.husnizayn.com' }],
        destination: 'https://husnizayn.com/:path*',
        permanent: true,
      },
      { source: '/articles/building-veyronix-shopify-pickup-and-local-delivery-app', destination: '/articles/building-cartivern-shopify-pickup-and-local-delivery-app', permanent: true },
      { source: '/articles/tag/veyronix', destination: '/articles/tag/cartivern', permanent: true },
      { source: '/articles/dari-wfo-ke-wfa-software-engineer-remote-singapura', destination: '/articles/dari-wfo-ke-wfa-software-engineer-remote-singapore', permanent: true },
      { source: '/articles/dari-kubikel-wfo-ke-wfa-software-engineer-remote-singapura', destination: '/articles/dari-wfo-ke-wfa-software-engineer-remote-singapore', permanent: true },
      { source: '/blog', destination: '/articles', permanent: true },
      { source: '/blog/:slug', destination: '/articles/:slug', permanent: true },
      { source: '/posts', destination: '/articles', permanent: true },
      { source: '/posts/:slug', destination: '/articles/:slug', permanent: true },
      { source: '/tag/:slug', destination: '/articles/tag/:slug', permanent: true },
      { source: '/tags/:slug', destination: '/articles/tag/:slug', permanent: true },
      { source: '/category/:slug', destination: '/articles/category/:slug', permanent: true },
      { source: '/categories/:slug', destination: '/articles/category/:slug', permanent: true },
      { source: '/projects', destination: '/#work', permanent: true },
      { source: '/portfolio', destination: '/#work', permanent: true },
      { source: '/about', destination: '/#about', permanent: true },
      { source: '/experience', destination: '/#experience', permanent: true },
      { source: '/contact', destination: '/#contact', permanent: true },
    ];
  },
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'react-icons/si',
      'react-icons/tb',
      'react-icons/fa6',
      'framer-motion',
    ],
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
        ignored: [
          '**/node_modules/**',
          '**/.git/**',
          '**/.next/**',
        ],
      };
    }
    return config;
  },
};

export default withPayload(nextConfig);
