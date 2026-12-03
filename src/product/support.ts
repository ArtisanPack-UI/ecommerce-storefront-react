/**
 * Shared plumbing for the product page, its purchase forms and sections:
 * the JSON calls (purchase form redraws, recently viewed), the Inertia
 * error bags that keep the form's and the review form's errors apart, and
 * the posts that add to the cart.
 *
 * @since 1.0.0
 */

import { formatMoney, type StorefrontMoney } from '@artisanpack-ui/ecommerce-storefront-core';
import { router } from '@inertiajs/react';
import { useCallback, useState } from 'react';

import { useStorefrontRouter, type StorefrontRouter } from '../internal/storefrontRouter';

import { isSameOrigin } from '../internal/sameOrigin';
import { showResponseToasts } from '../toasts';
import { useStorefrontPage } from '../useStorefront';

/**
 * The error bag the purchase form and the "Notify me" signup post with.
 *
 * Livewire scoped each component's errors to it; Inertia shares one
 * `errors` prop per page, so the product page's forms each post with an
 * error bag (`X-Inertia-Error-Bag`) and read only their own.
 *
 * @since 1.0.0
 */
export const PURCHASE_ERROR_BAG = 'purchase';

/**
 * The error bag the review form posts with.
 *
 * @since 1.0.0
 */
export const REVIEW_ERROR_BAG = 'review';

/**
 * The props a write on the product page reloads: the shared props (the
 * header count, toasts and `cart.open`), the cart drawer, and the page's
 * own props the write can change.
 *
 * Not the purchase form (`form`): a write that fails validation redirects
 * back with these props, and a freshly presented form would replace what
 * the shopper chose and typed. {@link PURCHASE_SUCCESS_RELOAD} reloads it
 * after a write that worked.
 *
 * @since 1.0.0
 */
export const PURCHASE_RELOAD = [
  'ecommerceStorefront',
  'ecommerceStorefrontCart',
  'feedback',
  'stock',
  'soldOut',
];

/**
 * The props reloaded after a product page write that worked: the purchase
 * form, presented again for the stock and cart the add left.
 *
 * @since 1.0.0
 */
export const PURCHASE_SUCCESS_RELOAD = ['form'];

/**
 * The errors in one error bag of the page's `errors` prop.
 *
 * @since 1.0.0
 *
 * @param bag - The bag's name.
 * @returns The bag's errors, keyed by field.
 */
export function useErrorBag(bag: string): Record<string, string> {
  const errors = useStorefrontPage().props.errors as Record<string, unknown> | null | undefined;
  const bagged = null !== errors && 'object' === typeof errors ? errors[bag] : undefined;

  return null !== bagged && 'object' === typeof bagged ? (bagged as Record<string, string>) : {};
}

/**
 * The CSRF token the root view puts in `<meta name="csrf-token">`.
 *
 * @returns The token, or null outside a browser or without the tag.
 */
function csrfToken(): string | null {
  if ('undefined' === typeof document) {
    return null;
  }

  return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? null;
}

/**
 * Sends a JSON request to one of the storefront's JSON routes.
 *
 * A throttled answer (429) shows the toasts it carries and resolves null,
 * as does any other failure.
 *
 * @since 1.0.0
 *
 * @param url - The route's URL.
 * @param body - The JSON body for a POST, or undefined for a GET.
 * @param signal - Aborts the request.
 * @returns The decoded JSON, or null.
 */
export async function requestJson<T>(
  url: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T | null> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  const token = csrfToken();

  if (undefined !== body) {
    headers['Content-Type'] = 'application/json';
  }

  // The token only goes to this site, never to a URL a prop or a satellite
  // pointed elsewhere.
  if (null !== token && isSameOrigin(url)) {
    headers['X-CSRF-TOKEN'] = token;
  }

  try {
    const response = await fetch(url, {
      method: undefined === body ? 'GET' : 'POST',
      headers,
      body: undefined === body ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      signal,
    });

    if (429 === response.status) {
      showResponseToasts(await response.json().catch(() => null));

      return null;
    }

    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

/**
 * A unit price times a quantity, formatted in the shopper's locale.
 *
 * @since 1.0.0
 *
 * @param unit - One unit's price.
 * @param quantity - How many.
 * @param locale - The locale.
 * @returns The line price, or null without a price or a quantity.
 */
export function linePrice(
  unit: StorefrontMoney | null,
  quantity: number | null,
  locale: string,
): string | null {
  if (null === unit || null === unit.amount || null === quantity || quantity < 1) {
    return null;
  }

  return formatMoney(unit.amount * quantity, unit.currency, locale);
}

/**
 * Posts a write from the product page with Inertia, in an error bag,
 * keeping the page's state and scroll.
 *
 * @since 1.0.0
 *
 * @param bag - The error bag.
 * @returns `post(url, data, only?, onSuccess?)` and whether a post is running.
 */
export function useStorefrontPost(bag: string): {
  post: (
    url: string,
    data: Record<string, unknown>,
    only?: string[],
    onSuccess?: () => void,
  ) => void;
  processing: boolean;
} {
  const [processing, setProcessing] = useState(false);
  const visits = useStorefrontRouter();

  const post = useCallback(
    (
      url: string,
      data: Record<string, unknown>,
      only: string[] = PURCHASE_RELOAD,
      onSuccess?: () => void,
    ): void => {
      visits.post(url, data, {
        errorBag: bag,
        only,
        preserveScroll: true,
        preserveState: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => {
          // A write that worked presents the purchase form again (see
          // PURCHASE_RELOAD); a failed one keeps the shopper's input.
          if (only === PURCHASE_RELOAD) {
            visits.reload({ only: PURCHASE_SUCCESS_RELOAD });
          }

          onSuccess?.();
        },
      });
    },
    [bag, visits],
  );

  return { post, processing };
}

/**
 * Visits the current page again with changed query parameters, reloading
 * only some props (the reviews filter and page).
 *
 * @since 1.0.0
 *
 * @param currentUrl - The page's URL, as Inertia has it.
 * @param query - Parameters to set; null removes one.
 * @param only - The props to reload.
 * @param visits - The router to visit with (a block's, from `useStorefrontRouter()`); Inertia's by default.
 */
export function visitWithQuery(
  currentUrl: string,
  query: Record<string, string | number | null>,
  only: string[],
  visits: StorefrontRouter = router as unknown as StorefrontRouter,
): void {
  const base = 'undefined' !== typeof window ? window.location.origin : 'http://localhost';
  const url = new URL(currentUrl, base);

  for (const [key, value] of Object.entries(query)) {
    if (null === value) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, String(value));
    }
  }

  visits.get(
    url.pathname + url.search + url.hash,
    {},
    {
      only,
      preserveScroll: true,
      preserveState: true,
      replace: true,
    },
  );
}
