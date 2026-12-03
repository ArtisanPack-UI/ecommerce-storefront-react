/**
 * The cart's write routes and its one JSON request.
 *
 * The cart props carry the cart page's URL but not the URLs of the changes
 * made from it, which sit under it on the server (`cart/lines/{line}`,
 * `cart/undo`, `cart/coupon`, `cart/shipping-rates`, `cart/shipping`, see
 * ecommerce-storefront-inertia's routes/storefront.php), so they are built
 * from the cart page's URL here.
 *
 * @since 1.0.0
 */

import { isSameOrigin } from '../internal/sameOrigin';

/**
 * The props a drawer change reloads: the header count, the toasts and the
 * drawer's own contents.
 *
 * @since 1.0.0
 */
export const CART_DRAWER_ONLY = ['ecommerceStorefront', 'ecommerceStorefrontCart'];

/**
 * The cart page's name.
 *
 * @since 1.0.0
 */
export const CART_PAGE = 'EcommerceStorefront/Cart/Index';

/**
 * The cart page's own props a cart write changes (CartPagePresenter): a
 * write from the drawer or a cross-sell on the cart page reloads them too,
 * or the page would keep showing the cart as it was.
 *
 * @since 1.0.0
 */
export const CART_PAGE_RELOAD = ['cart', 'estimate', 'feedback', 'sections', 'relatedProducts'];

/**
 * The props a cart write from the drawer or a cross-sell reloads on a page.
 *
 * @since 1.0.0
 *
 * @param component - The current page's name.
 * @returns {@link CART_DRAWER_ONLY}, plus {@link CART_PAGE_RELOAD} on the cart page.
 */
export function cartWriteOnly(component: string): string[] {
  return CART_PAGE === component ? [...CART_DRAWER_ONLY, ...CART_PAGE_RELOAD] : CART_DRAWER_ONLY;
}

/**
 * A cart write route's URL, root-relative so it stays on this site.
 *
 * @since 1.0.0
 *
 * @param cartUrl - The cart page's URL (`ecommerceStorefront.cart.url`).
 * @param path - The route under it, such as `lines/4` or `undo`.
 * @returns The URL.
 */
export function cartActionUrl(cartUrl: string, path: string): string {
  let base = cartUrl;

  try {
    const parsed = new URL(cartUrl, 'http://localhost');

    base = parsed.pathname;
  } catch {
    // Keep the URL as given.
  }

  return `${base.replace(/\/+$/, '')}/${path}`;
}

/**
 * The headers Laravel's CSRF check reads: the `XSRF-TOKEN` cookie, else
 * the root view's `csrf-token` meta tag. The cookie comes first because
 * Laravel refreshes it on every response, while Inertia visits never
 * replace the meta tag, so after the session's token changes (signing
 * out, then shopping on as a guest) the tag is out of date.
 *
 * @returns The header.
 */
export function csrfHeaders(): Record<string, string> {
  const cookie = document.cookie
    .split('; ')
    .find((part) => part.startsWith('XSRF-TOKEN='))
    ?.slice('XSRF-TOKEN='.length);

  if (undefined !== cookie && '' !== cookie) {
    try {
      return { 'X-XSRF-TOKEN': decodeURIComponent(cookie) };
    } catch {
      // A malformed cookie: fall back to the meta tag.
    }
  }

  const meta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;

  return undefined === meta || '' === meta ? {} : { 'X-CSRF-TOKEN': meta };
}

/**
 * A JSON answer: its status and body (null when it wasn't JSON or the
 * request failed).
 *
 * @since 1.0.0
 */
export interface JsonAnswer<TBody> {
  status: number;
  body: TBody | null;
}

/**
 * Posts JSON and reads the JSON answer, for routes that change nothing and
 * answer JSON instead of redirecting (the shipping quote).
 *
 * @since 1.0.0
 *
 * @param url - The route.
 * @param data - The body.
 * @returns The status (0 when the request failed) and body.
 */
export async function postJson<TBody>(
  url: string,
  data: Record<string, unknown>,
): Promise<JsonAnswer<TBody>> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        // The token only goes to this site.
        ...(isSameOrigin(url) ? csrfHeaders() : {}),
      },
      body: JSON.stringify(data),
    });
    let body: TBody | null = null;

    try {
      body = (await response.json()) as TBody;
    } catch {
      body = null;
    }

    return { status: response.status, body };
  } catch {
    return { status: 0, body: null };
  }
}
