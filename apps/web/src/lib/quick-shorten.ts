const SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const MAX_URL_LENGTH = 2048;

/**
 * Turns a loosely typed web address into the HTTP(S) URL the API accepts.
 * Adds https:// when the scheme is missing, and rejects anything that is not a web address.
 */
export function normalizeDestinationUrl(input: string): string | null {
  const trimmed = input.trim();

  if (!trimmed || trimmed.length > MAX_URL_LENGTH || /\s/.test(trimmed)) {
    return null;
  }

  const candidate = SCHEME_PATTERN.test(trimmed) ? trimmed : `https://${trimmed}`;

  let url: URL;

  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return null;
  }

  if (!url.hostname || url.username !== '' || url.password !== '') {
    return null;
  }

  const host = url.hostname;
  const looksLikeWebHost = host.includes('.') || host === 'localhost' || host.startsWith('[');

  if (!looksLikeWebHost) {
    return null;
  }

  const normalized = url.toString();

  return normalized.length <= MAX_URL_LENGTH ? normalized : null;
}

export function newLinkPath(destinationUrl?: string | null): string {
  if (!destinationUrl) {
    return '/dashboard/links/new';
  }

  return `/dashboard/links/new?destinationUrl=${encodeURIComponent(destinationUrl)}`;
}

export function authPathForNewLink(path: '/sign-in' | '/sign-up', destinationUrl: string): string {
  return `${path}?redirect=${encodeURIComponent(newLinkPath(destinationUrl))}`;
}

export function destinationUrlFromPath(path: string | undefined | null): string | null {
  if (!path) {
    return null;
  }

  const queryIndex = path.indexOf('?');

  if (queryIndex === -1) {
    return null;
  }

  const params = new URLSearchParams(path.slice(queryIndex + 1));

  return params.get('destinationUrl');
}
