// The security headers the site sends on every response. Shared between
// next.config.ts (which installs them) and the Stack page (which shows the
// real values that ship), so the two can never drift apart.

// Google Tag Manager and Google Analytics 4 are the only third parties.
const google = {
  script: 'https://www.googletagmanager.com',
  connect:
    'https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com',
  img: 'https://*.google-analytics.com https://www.googletagmanager.com',
};

// Static prerendering rules out nonces, so inline scripts and styles are
// allowed. Everything else is locked to this origin.
export const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${google.script}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: ${google.img}`,
  "font-src 'self'",
  `connect-src 'self' ${google.connect}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

export type SecurityHeader = { key: string; value: string };

export const securityHeaders: SecurityHeader[] = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];
