/**
 * Same-origin checks for URLs the storefront sends requests or visits to.
 *
 * @since 1.0.0
 */

/** A backslash or a control character, which browsers rewrite or strip (`/\evil.test`). */
// eslint-disable-next-line no-control-regex -- matching control characters is the point.
const UNSAFE = /[\\\u0000-\u001f\u007f]/;

/**
 * Whether a URL has a backslash or a control character in it.
 *
 * @since 1.0.0
 *
 * @param url - The URL.
 * @returns True for a URL to refuse.
 */
export function hasUnsafeCharacters(url: string): boolean {
  return UNSAFE.test(url);
}

/**
 * Whether a URL resolves to this page's origin.
 *
 * False outside a browser, and for a URL with a backslash or a control
 * character, however the browser would resolve it.
 *
 * @since 1.0.0
 *
 * @param url - An absolute or relative URL.
 * @returns True when it stays on this site.
 */
export function isSameOrigin(url: string): boolean {
  if ('undefined' === typeof window || hasUnsafeCharacters(url)) {
    return false;
  }

  try {
    return new URL(url, window.location.href).origin === window.location.origin;
  } catch {
    return false;
  }
}
