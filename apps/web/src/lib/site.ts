export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.linkforge-shortner.website'
).replace(/\/+$/, '');

export const SITE_NAME = 'LinkForge';

export const SITE_DESCRIPTION =
  'Turn long web addresses into short links you can share anywhere. See how many people click them and manage who on your team can help.';

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? 'support@linkforge.example';

export const LEGAL_LAST_UPDATED = 'December 15, 2026';
