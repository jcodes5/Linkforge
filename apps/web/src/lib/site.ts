export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.linkforge-shortner.website'
).replace(/\/+$/, '');

export const SITE_NAME = 'LinkForge';

export const SITE_DESCRIPTION =
  'Create, govern, and measure short links for your team with workspace roles, scoped API keys, and privacy-conscious analytics.';

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? 'support@linkforge.example';

export const LEGAL_LAST_UPDATED = 'December 15, 2026';
