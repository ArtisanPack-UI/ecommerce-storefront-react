/**
 * Reads the storefront's shared props from the current Inertia page.
 *
 * @since 1.0.0
 */

import type {
  EcommerceStorefrontSharedProps,
  StorefrontCartDrawer,
  StorefrontTemplate,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { usePage } from '@inertiajs/react';

/**
 * The `ecommerceStorefront` shared prop every storefront page receives.
 *
 * @since 1.0.0
 *
 * @returns The shared props.
 */
export function useStorefront(): EcommerceStorefrontSharedProps {
  return usePage().props.ecommerceStorefront as EcommerceStorefrontSharedProps;
}

/**
 * The page's validation errors (Inertia's `errors` prop), keyed by field.
 *
 * @since 1.0.0
 *
 * @returns The errors.
 */
export function usePageErrors(): Record<string, string> {
  const errors = usePage().props.errors;

  return null !== errors && 'object' === typeof errors ? (errors as Record<string, string>) : {};
}

/**
 * The optional `ecommerceStorefrontCart` shared prop (the cart drawer's
 * contents), or null until the drawer asks for it.
 *
 * @since 1.0.0
 *
 * @returns The drawer's cart, or null.
 */
export function useStorefrontCart(): StorefrontCartDrawer | null {
  const cart = usePage().props.ecommerceStorefrontCart;

  return null !== cart && 'object' === typeof cart ? (cart as StorefrontCartDrawer) : null;
}

/**
 * The `ecommerceStorefrontTemplate` shared prop, or null.
 *
 * @since 1.0.0
 *
 * @returns The visual-editor template the page renders through, or null.
 */
export function useStorefrontTemplate(): StorefrontTemplate | null {
  const template = usePage().props.ecommerceStorefrontTemplate;

  return null !== template && 'object' === typeof template
    ? (template as StorefrontTemplate)
    : null;
}
