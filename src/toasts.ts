/**
 * The storefront's toaster and the helper that shows a server toast on it.
 *
 * Toasts arrive in `ecommerceStorefront.toasts` (the layout shows each
 * once) or in a throttled JSON answer's `toasts` key (the page that called
 * the route shows them). Either way they go through {@link showStorefrontToast},
 * which applies the `ap.ecommerceStorefront.toast` filter first.
 *
 * @since 1.0.0
 */

import { applyFilters } from '@artisanpack-ui/hooks-js';
import { HOOKS, type StorefrontToast } from '@artisanpack-ui/ecommerce-storefront-core';
import { createToaster } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';

import { hasUnsafeCharacters, isSameOrigin } from './internal/sameOrigin';

/**
 * The design-system toaster the storefront shows its toasts on.
 *
 * @since 1.0.0
 */
export type StorefrontToaster = ReturnType<typeof createToaster>;

let toaster: StorefrontToaster | null = null;

/** The toast duration, as the Livewire toaster's default. */
export const TOAST_DURATION = 5000;

/**
 * The storefront's toaster, created on first use.
 *
 * @since 1.0.0
 *
 * @returns The toaster.
 */
export function getStorefrontToaster(): StorefrontToaster {
  toaster ??= createToaster({ max: 5, gap: 8, duration: TOAST_DURATION });

  return toaster;
}

const ROOT_RELATIVE = /^\/(?!\/)/;
const HTTP = /^https?:\/\//i;

/**
 * Runs a toast's action: a `post` action sends an Inertia POST visit to a
 * root-relative URL on this site; any other opens an http(s) or
 * root-relative URL.
 *
 * A URL with a backslash or a control character is refused: browsers read
 * `/\evil.test` as `//evil.test`, another site.
 *
 * @since 1.0.0
 *
 * @param action - The toast's action.
 */
export function runToastAction(action: NonNullable<StorefrontToast['action']>): void {
  const url = action.url;

  if (hasUnsafeCharacters(url)) {
    return;
  }

  if ('post' === action.method) {
    if (ROOT_RELATIVE.test(url) && isSameOrigin(url)) {
      router.post(url, {}, { preserveScroll: true });
    }

    return;
  }

  if ((ROOT_RELATIVE.test(url) && isSameOrigin(url)) || HTTP.test(url)) {
    window.location.assign(url);
  }
}

/**
 * Shows a storefront toast, after the `ap.ecommerceStorefront.toast` filter.
 *
 * A toast with an action stays until the shopper dismisses it; a toast with
 * the id of one still showing replaces it.
 *
 * @since 1.0.0
 *
 * @param toast - The toast.
 * @returns The toast's id, or null when the filter dropped it.
 */
export function showStorefrontToast(toast: StorefrontToast): string | null {
  const filtered: unknown = applyFilters(HOOKS.toast, toast);

  if (null === filtered || 'object' !== typeof filtered) {
    return null;
  }

  const shown = filtered as StorefrontToast;
  const action = shown.action;

  return getStorefrontToaster().create({
    id: shown.id,
    title: shown.title,
    description: shown.description ?? undefined,
    color: shown.color,
    variant: shown.variant,
    icon: shown.icon,
    duration: undefined === action ? TOAST_DURATION : Number.POSITIVE_INFINITY,
    action:
      undefined === action
        ? undefined
        : { label: action.label, onClick: () => runToastAction(action) },
  });
}

/**
 * Shows the toasts a JSON answer carried (a throttled `429`'s `toasts` key).
 *
 * @since 1.0.0
 *
 * @param body - The parsed JSON body.
 */
export function showResponseToasts(body: unknown): void {
  const list =
    null !== body && 'object' === typeof body ? (body as { toasts?: unknown }).toasts : null;

  if (!Array.isArray(list)) {
    return;
  }

  for (const toast of list) {
    if (
      null !== toast &&
      'object' === typeof toast &&
      'string' === typeof (toast as StorefrontToast).title
    ) {
      showStorefrontToast(toast as StorefrontToast);
    }
  }
}

/**
 * Forgets the toaster. For tests.
 *
 * @since 1.0.0
 */
export function resetStorefrontToaster(): void {
  toaster = null;
}
