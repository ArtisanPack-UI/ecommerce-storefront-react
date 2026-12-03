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

/**
 * The props a drawer change reloads: the header count, the toasts and the
 * drawer's own contents.
 *
 * @since 1.0.0
 */
export const CART_DRAWER_ONLY = ['ecommerceStorefront', 'ecommerceStorefrontCart'];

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
 * The headers Laravel's CSRF check reads: the root view's `csrf-token`
 * meta tag, else the `XSRF-TOKEN` cookie.
 *
 * @returns The header.
 */
function csrfHeaders(): Record<string, string> {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;

  if (undefined !== meta && '' !== meta) {
    return { 'X-CSRF-TOKEN': meta };
  }

  const cookie = document.cookie
    .split('; ')
    .find((part) => part.startsWith('XSRF-TOKEN='))
    ?.slice('XSRF-TOKEN='.length);

  return undefined === cookie ? {} : { 'X-XSRF-TOKEN': decodeURIComponent(cookie) };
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
        ...csrfHeaders(),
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
