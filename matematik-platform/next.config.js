/* eslint-disable @typescript-eslint/no-require-imports -- Next config CJS bundle analyzer */
/** @type {import('next').NextConfig} */
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
  openAnalyzer: process.env.ANALYZE_OPEN === 'true',
});

const isProd = process.env.NODE_ENV === 'production';
// CSP ZORLAMADA (Content-Security-Policy): ihlaller /api/csp-report'a raporlanır.
// 'unsafe-eval' kaldırıldı, frame-src daraltıldı. Gevşetme gerekiyorsa önce
// report-uri loglarını incele, sonra bu listeyi genişlet.
const buildCsp = (frameAncestors) =>
  [
    "base-uri 'self'",
    "default-src 'self'",
    "font-src 'self' data:",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`,
    "frame-src 'self' https://www.youtube.com https://drive.google.com https://*.supabase.co",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    "object-src 'none'",
    `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"} https://va.vercel-scripts.com`,
    "style-src 'self' 'unsafe-inline'",
    "worker-src 'self' blob:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.livekit.cloud wss://*.livekit.cloud https://vitals.vercel-insights.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io",
    'report-uri /api/csp-report',
    'report-to csp-endpoint',
  ].join('; ');

const cspEnforced = buildCsp("'none'");
const pdfCsp = buildCsp("'self'");

const globalSecurityHeaders = [
  { key: 'Content-Security-Policy', value: cspEnforced },
  { key: 'Reporting-Endpoints', value: 'csp-endpoint="/api/csp-report"' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Cross-Origin-Opener-Policy',
    value: 'same-origin',
  },
  // Not: SharedArrayBuffer kullanılmadığından COEP gönderilmez;
  // COEP (credentialless) Google Drive / YouTube iframe önizlemelerini
  // CORP politikası nedeniyle tarayıcıda engelliyordu.
  {
    key: 'Permissions-Policy',
    value:
      'camera=(self), microphone=(self), display-capture=(self), geolocation=()',
  },
];

if (isProd) {
  globalSecurityHeaders.push({
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains; preload',
  });
}

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  serverExternalPackages: ['exceljs'],
  experimental: {
    // Next 15+ varsayilani `dynamic: 0`: cerez okuyan (dinamik) her rota icin
    // istemci router onbellegi aninda bayatliyor. Bu yuzden az once ayrildigin
    // sekmeye geri donmek bile tam bir RSC istegi + tum Supabase sorgulari
    // demekti. 30 sn'lik pencere, sekmeler arasi gidis-gelisi sunucuya hic
    // ugramadan aninda yapar; router.refresh() ve server action'lar onbellegi
    // yine gecersiz kilar.
    staleTimes: {
      dynamic: 30,
      static: 300,
    },
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      '@supabase/supabase-js',
      'recharts',
      'katex',
      'dompurify',
      'clsx',
      'tailwind-merge',
      'zod',
      'canvas-confetti',
    ],
  },
  async redirects() {
    return [
      {
        source: '/opengraph-image',
        destination: '/opengraph-image.png',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: globalSecurityHeaders,
      },
      {
        // Yerel PDF föyleri platform içi <iframe> önizlemelerinde yüklenebilsin.
        source: '/:path*.pdf',
        headers: [
          { key: 'Content-Security-Policy', value: pdfCsp },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
      {
        // Statik medya ve yazı tipleri (Fonts / Icons / WebP / AVIF / MP4)
        source: '/:path*.(png|jpg|jpeg|webp|avif|svg|ico|woff|woff2|mp4|webm)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, stale-while-revalidate=86400',
          },
        ],
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [54, 75],
    localPatterns: [
      { pathname: '/**', search: '' },
      { pathname: '/api/image-proxy' },
    ],
    remotePatterns: [
      { protocol: 'https', hostname: 'drive.google.com' },
      { protocol: 'https', hostname: '**.googleusercontent.com' },
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'i.ibb.co' },
      { protocol: 'https', hostname: 'ibb.co' },
      { protocol: 'https', hostname: 'imgur.com' },
      { protocol: 'https', hostname: 'i.imgur.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
};

const { withSentryConfig } = require('@sentry/nextjs/config');

module.exports = withSentryConfig(withBundleAnalyzer(nextConfig), {
  silent: true,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  tunnelRoute: '/monitoring',
  hideSourceMaps: true,
  bundleSizeOptimizations: {
    excludeDebugStatements: true,
  },
});
