import { withPayload } from '@payloadcms/next/withPayload';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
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
