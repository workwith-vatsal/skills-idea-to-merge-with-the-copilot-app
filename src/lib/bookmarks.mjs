export const BOOKMARK_SEPARATOR = ' :: ';
const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const VALID_SLUG = /^mona-[0-9a-zA-Z]{4,16}$/;

export function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) throw new TypeError('Enter a URL to save.');

  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed);
  const isHttpUrl = /^https?:/i.test(trimmed);
  const isHostWithPort = /^[^/?#]+:\d+(?:[/?#]|$)/.test(trimmed);
  if (hasScheme && !isHttpUrl && !isHostWithPort) {
    throw new TypeError('Only http and https URLs are supported.');
  }

  const url = new URL(isHttpUrl ? trimmed : `https://${trimmed}`);
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
    throw new TypeError('Enter a valid http or https URL.');
  }

  return url.href;
}

function isValidBookmark(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.url !== 'string' || typeof value.slug !== 'string') return false;
  if (!VALID_SLUG.test(value.slug)) return false;

  try {
    normalizeUrl(value.url);
    return true;
  } catch {
    return false;
  }
}

export function parseBookmarks(rawValue) {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') return [];

  let parsed;
  try {
    parsed = JSON.parse(rawValue);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  return parsed.filter(isValidBookmark).map(({ url, slug }) => ({
    url: normalizeUrl(url),
    slug,
  }));
}

export function formatBookmark({ url, slug }) {
  return `${url}${BOOKMARK_SEPARATOR}${slug}`;
}

export function generateSlug(existingSlugs, randomBytes) {
  const existing = new Set(existingSlugs);

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const bytes = randomBytes();
    const suffix = Array.from(bytes)
      .slice(0, 4)
      .map((byte) => BASE62[Math.floor(byte) % BASE62.length])
      .join('');
    if (suffix.length !== 4) continue;

    const slug = `mona-${suffix}`;
    if (!existing.has(slug)) return slug;
  }

  throw new Error('Could not generate a unique bookmark slug.');
}
