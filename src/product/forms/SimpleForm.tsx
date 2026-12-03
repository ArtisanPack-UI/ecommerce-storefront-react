/**
 * The `simple` purchase form: a quantity and "Add to cart".
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/forms/simple`.
 *
 * @since 1.0.0
 */

import type { StorefrontSimpleFormProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { useState, type ReactElement } from 'react';

import { AddToCart } from '../AddToCart';
import { PURCHASE_ERROR_BAG, useStorefrontPost } from '../support';

/**
 * The simple purchase form.
 *
 * @since 1.0.0
 *
 * @param props - The form's props.
 * @returns The form.
 */
export function SimpleForm(props: StorefrontSimpleFormProps): ReactElement {
  const formId = `ec-product-${props.productId}`;
  const [quantity, setQuantity] = useState<number | null>(props.quantity);
  const { post, processing } = useStorefrontPost(PURCHASE_ERROR_BAG);

  return (
    <div className="ec-purchase-form" data-purchase-form="simple">
      <AddToCart
        form={props}
        formId={formId}
        quantity={quantity}
        onQuantityChange={setQuantity}
        onAdd={() => post(props.addUrl, { quantity })}
        processing={processing}
      />
    </div>
  );
}
