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
 * Props every `productSections` component drawing a sold-out notice gets.
 *
 * @since 1.0.0
 */
export interface SoldOutNoticeProps {
  /**
   * The sold-out product's id. The built-in notice doesn't need it; a
   * notice of your own (a pre-order prompt, say) can use it.
   */
  productId: number;
}

/**
 * The sold-out notice.
 *
 * @since 1.0.0
 *
 * @param _props - The product's id, which the built-in notice doesn't use.
 * @returns The notice.
 */
export function SoldOutNotice(_props: Partial<SoldOutNoticeProps> = {}): ReactElement {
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
