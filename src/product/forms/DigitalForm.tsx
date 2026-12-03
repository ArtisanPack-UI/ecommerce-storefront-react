/**
 * The `digital` purchase form: the license choice and the download notes.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/forms/digital`.
 *
 * @since 1.0.0
 */

import { __, type StorefrontDigitalFormProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon, RadioGroup } from '@artisanpack-ui/react';
import { useState, type ReactElement } from 'react';

import { AddToCart } from '../AddToCart';
import { PURCHASE_ERROR_BAG, useErrorBag, useStorefrontPost } from '../support';

/**
 * The digital purchase form.
 *
 * @since 1.0.0
 *
 * @param props - The form's props.
 * @returns The form.
 */
export function DigitalForm(props: StorefrontDigitalFormProps): ReactElement {
  const formId = `ec-product-${props.productId}`;
  const [quantity, setQuantity] = useState<number | null>(props.quantity);
  const [licenseType, setLicenseType] = useState(props.licenseType);
  const errors = useErrorBag(PURCHASE_ERROR_BAG);
  const { post, processing } = useStorefrontPost(PURCHASE_ERROR_BAG);

  return (
    <div className="ec-purchase-form" data-purchase-form="digital">
      {0 < props.licenseTypes.length ? (
        <RadioGroup
          id={`${formId}-license`}
          label={__('License')}
          variant="cards"
          options={props.licenseTypes}
          value={'' === licenseType ? null : licenseType}
          required
          error={errors.license_type ?? undefined}
          onValueChange={(value) => setLicenseType(String(value))}
          data-license-types=""
        />
      ) : null}

      <div className="ec-digital-notes" data-digital-notes="">
        <Icon name="download" className="ec-digital-notes__icon" aria-hidden="true" />
        <ul role="list" className="ec-digital-notes__list">
          {props.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>

      <AddToCart
        form={props}
        formId={formId}
        quantity={quantity}
        onQuantityChange={setQuantity}
        onAdd={() =>
          post(props.addUrl, {
            quantity,
            ...(0 < props.licenseTypes.length ? { license_type: licenseType } : {}),
          })
        }
        processing={processing}
      />
    </div>
  );
}
