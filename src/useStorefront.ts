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
import { useContext } from 'react';

import { StorefrontPageContext, type StorefrontPageSnapshot } from './internal/pageContext';

export type { StorefrontPageSnapshot } from './internal/pageContext';

/**
 * The current page: a commerce block's own page when one is in effect (an
 * island, or a block whose props aren't the page's), else Inertia's.
 *
 * Storefront components read the page through this hook rather than
 * `usePage()`, so they also work inside a block.
 *
 * @since 1.0.0
 *
 * @returns The page's component name, props and URL.
 */
export function useStorefrontPage(): StorefrontPageSnapshot {
  const override = useContext(StorefrontPageContext);

  if (null !== override) {
    return override;
  }

  // A component is either inside a block's page or not for its whole life,
  // so this call's order is stable; `usePage()` throws outside Inertia.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return usePage() as unknown as StorefrontPageSnapshot;
}

/**
 * The `ecommerceStorefront` shared prop every storefront page receives.
 *
 * @since 1.0.0
 *
 * @returns The shared props.
 */
export function useStorefront(): EcommerceStorefrontSharedProps {
  return useStorefrontPage().props.ecommerceStorefront as EcommerceStorefrontSharedProps;
}

/**
 * The page's validation errors (Inertia's `errors` prop), keyed by field.
 *
 * @since 1.0.0
 *
 * @returns The errors.
 */
export function usePageErrors(): Record<string, string> {
  const errors = useStorefrontPage().props.errors;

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
  const cart = useStorefrontPage().props.ecommerceStorefrontCart;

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
  const template = useStorefrontPage().props.ecommerceStorefrontTemplate;

  return null !== template && 'object' === typeof template
    ? (template as StorefrontTemplate)
    : null;
}
