/**
 * The `bundled` purchase form: the set's contents, its total and saving.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/forms/bundled`.
 *
 * @since 1.0.0
 */

import { __, type StorefrontBundledFormProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge, Checkbox } from '@artisanpack-ui/react';
import { useState, type ReactElement } from 'react';

import { useStorefront } from '../../useStorefront';
import { AddToCart } from '../AddToCart';
import { usePurchaseFormContext } from '../PurchaseFormContext';
import { PURCHASE_ERROR_BAG, linePrice, useStorefrontPost } from '../support';

/**
 * The bundled purchase form.
 *
 * @since 1.0.0
 *
 * @param props - The form's props.
 * @returns The form.
 */
export function BundledForm(props: StorefrontBundledFormProps): ReactElement {
  const formId = `ec-product-${props.productId}`;
  const { locale } = useStorefront();
  const { buttonText = null } = usePurchaseFormContext();
  const [quantity, setQuantity] = useState<number | null>(props.quantity);
  const { post, processing } = useStorefrontPost(PURCHASE_ERROR_BAG);
  const sets = null === quantity || quantity < 1 ? 1 : quantity;
  const total = linePrice(props.total, sets, locale);
  const saving = linePrice(props.saving, sets, locale);

  return (
    <div className="ec-purchase-form" data-purchase-form="bundled">
      {0 < props.items.length ? (
        <fieldset className="ec-bundle-items" data-bundle-items="">
          <legend className="ec-bundle-items__legend">{__('In this set')}</legend>

          <div className="ec-bundle-items__list">
            {props.items.map((item) => (
              <Checkbox
                key={item.id}
                id={`${formId}-bundle-item-${item.id}`}
                label={
                  1 === item.quantity
                    ? item.name
                    : __(':quantity × :name', { quantity: item.quantity, name: item.name })
                }
                description={__('Included')}
                checked
                disabled
                readOnly
                data-bundle-item={item.id}
              />
            ))}
          </div>
        </fieldset>
      ) : null}

      {null !== total ? (
        <p className="ec-bundle-total" aria-live="polite" aria-atomic="true" data-bundle-total="">
          <span className="apui-sr-only">{__('Total')}</span>
          <bdi className="ec-bundle-total__price">{total}</bdi>
          {null !== saving ? (
            <Badge variant="soft" color="success" data-bundle-saving="">
              {__('You save :amount', { amount: saving })}
            </Badge>
          ) : null}
        </p>
      ) : null}

      <AddToCart
        form={props}
        formId={formId}
        quantity={quantity}
        onQuantityChange={setQuantity}
        onAdd={() => post(props.addUrl, { quantity })}
        processing={processing}
        buttonLabel={buttonText ?? __('Add set to cart')}
        priceOnButton={false}
      />
    </div>
  );
}
