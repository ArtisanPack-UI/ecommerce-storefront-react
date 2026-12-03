/**
 * The `sold-out` notice a sold-out product shows under its purchase form.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/partials/sold-out`.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

/**
 * The sold-out notice.
 *
 * @since 1.0.0
 *
 * @returns The notice.
 */
export function SoldOutNotice(): ReactElement {
  return (
    <Alert
      color="neutral"
      icon="mail"
      title={__('This item is sold out')}
      className="ec-product__sold-out"
      data-product-sold-out=""
    >
      {__('Check back soon. It may be restocked, and similar pieces are below.')}
    </Alert>
  );
}
