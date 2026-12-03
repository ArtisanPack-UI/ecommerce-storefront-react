/**
 * "Ordered as a guest? Find your order", for the host's sign-in screen,
 * which the storefront doesn't own.
 *
 * Mirrors ecommerce-storefront-livewire's `partials/order-lookup-link`:
 * muted body-small text with the design-system Link in its muted tone, a
 * full page load (the lookup page uses the storefront layout, not the
 * host's).
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Link } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

/**
 * Props for {@link OrderLookupLink}.
 *
 * @since 1.0.0
 */
export interface OrderLookupLinkProps {
  /** The lookup page's URL; null draws nothing. */
  href: string | null;
}

/**
 * The link.
 *
 * @since 1.0.0
 *
 * @param props - The lookup page's URL.
 * @returns The link, or nothing without a URL.
 */
export function OrderLookupLink({ href }: OrderLookupLinkProps): ReactElement | null {
  if (null === href || '' === href) {
    return null;
  }

  return (
    <p className="ec-order-lookup-link" data-order-lookup-link="">
      {__('Ordered as a guest?')}{' '}
      <Link href={href} tone="muted">
        {__('Find your order')}
      </Link>
    </p>
  );
}
