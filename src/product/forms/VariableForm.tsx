/**
 * The `variable` purchase form: a swatch group or a select per attribute.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/forms/variable`.
 * A choice posts the selection to the form's `optionsUrl`, which answers
 * the redrawn form (availability, a cleared choice and its notice, the
 * matching variant); a new variant then reloads the page's price, stock and
 * gallery with `?variant=`, as the Livewire page follows the choice.
 *
 * @since 1.0.0
 */

import type {
  StorefrontPurchaseFormRedraw,
  StorefrontSwatchOption,
  StorefrontVariableFormProps,
  StorefrontVariationOption,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon, Select } from '@artisanpack-ui/react';
import { useRef, useState, type ReactElement } from 'react';

import { useStorefrontRouter } from '../../internal/storefrontRouter';
import { Swatches } from '../../components/Swatches';
import { cx } from '../../internal/classes';
import { AddToCart } from '../AddToCart';
import { usePurchaseFormContext } from '../PurchaseFormContext';
import { PURCHASE_ERROR_BAG, requestJson, useErrorBag, useStorefrontPost } from '../support';

/**
 * The page props a variant change reloads.
 *
 * Not the form itself: the redraw already holds it, and the page presents
 * the form from the URL's `?variant=` alone, so a choice that leaves no
 * full variant would come back as an empty selection and lose the choice
 * and its notice.
 *
 * @since 1.0.0
 */
export const VARIANT_RELOAD = ['variantId', 'product', 'gallery', 'price', 'stock', 'soldOut'];

/**
 * A variation choice as a swatch: a hex `swatch` is the color, anything
 * else an image URL.
 *
 * @param option - The choice.
 * @returns The swatch option.
 */
function swatchOption(option: StorefrontVariationOption): StorefrontSwatchOption {
  const swatch = option.swatch;
  const color = null !== swatch && /^#[0-9a-f]{3,8}$/i.test(swatch) ? swatch : null;

  return {
    value: option.value,
    label: option.label,
    color,
    image: null === color ? swatch : null,
    count: null,
    meta: null,
    selected: option.selected,
    disabled: option.disabled,
    soldOut: option.soldOut,
    reason: option.reason,
  };
}

/**
 * The variable purchase form.
 *
 * @since 1.0.0
 *
 * @param props - The form's props.
 * @returns The form.
 */
export function VariableForm(props: StorefrontVariableFormProps): ReactElement {
  const formId = `ec-product-${props.productId}`;
  const [form, setForm] = useState(props);
  const [source, setSource] = useState(props);
  const [quantity, setQuantity] = useState<number | null>(props.quantity);
  const { productUrl, variantId } = usePurchaseFormContext();
  const errors = useErrorBag(PURCHASE_ERROR_BAG);
  const { post, processing } = useStorefrontPost(PURCHASE_ERROR_BAG);
  const visits = useStorefrontRouter();
  const variantError = errors.variant;

  // The selection the latest choice asked for, and that request: a second
  // choice before the first redraw answers builds on the first, and only
  // the latest answer is drawn.
  const pendingSelection = useRef<Record<string, number> | null>(null);
  const pendingRequest = useRef<AbortController | null>(null);

  // New props from the page (a reload after an add) replace a redraw.
  if (source !== props) {
    setSource(props);
    setForm(props);
  }

  const choose = async (groupId: number, value: string): Promise<void> => {
    const selected: Record<string, number> = { ...(pendingSelection.current ?? form.selected) };

    if ('' === value) {
      delete selected[String(groupId)];
    } else {
      selected[String(groupId)] = Number(value);
    }

    pendingSelection.current = selected;
    pendingRequest.current?.abort();

    const controller = new AbortController();

    pendingRequest.current = controller;

    const redraw = await requestJson<StorefrontPurchaseFormRedraw>(
      form.optionsUrl,
      { selected, changed: groupId },
      controller.signal,
    );

    if (pendingRequest.current !== controller) {
      return;
    }

    pendingRequest.current = null;
    pendingSelection.current = null;

    if (null === redraw) {
      return;
    }

    const next = redraw.props as StorefrontVariableFormProps;

    // A redraw never brings back a stepper the form was given without (an
    // Add to Cart block that hides it).
    setForm({ ...next, showQuantity: props.showQuantity && next.showQuantity });

    if (null !== productUrl && next.variantId !== variantId) {
      visits.get(productUrl, null === next.variantId ? {} : { variant: next.variantId }, {
        only: VARIANT_RELOAD,
        preserveScroll: true,
        preserveState: true,
        replace: true,
      });
    }
  };

  return (
    <div className="ec-purchase-form" data-purchase-form="variable">
      {form.groups.map((group) => {
        const groupId = `${formId}-attribute-${group.id}`;
        const groupError = errors[`selected.${group.id}`] ?? null;
        const describedBy = undefined !== variantError ? `${formId}-variant-error` : undefined;

        if ('select' === group.control) {
          const chosen = group.options.find((option) => option.selected);

          return (
            <div
              key={group.id}
              className="ec-purchase-form__select"
              data-variation-group={group.id}
            >
              <Select
                id={groupId}
                label={group.label}
                options={group.options.map((option) => ({
                  value: option.value,
                  label:
                    null === option.reason
                      ? option.label
                      : __(':value (:reason)', { value: option.label, reason: option.reason }),
                  disabled: option.disabled,
                }))}
                value={chosen?.value ?? ''}
                placeholder={group.placeholder}
                error={null === groupError ? undefined : groupError}
                required
                aria-describedby={describedBy}
                onValueChange={(value) => void choose(group.id, String(value))}
              />
            </div>
          );
        }

        return (
          <Swatches
            key={group.id}
            name={groupId}
            legend={group.label}
            options={group.options.map(swatchOption)}
            idPrefix={groupId}
            error={groupError}
            required
            describedBy={describedBy}
            onValueChange={(value) => void choose(group.id, value)}
          />
        );
      })}

      <p
        className={cx(
          'ec-purchase-form__notice',
          null === form.selectionNotice || '' === form.selectionNotice ? 'apui-sr-only' : null,
        )}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-selection-notice=""
      >
        {form.selectionNotice}
      </p>

      {undefined !== variantError ? (
        <p id={`${formId}-variant-error`} className="ec-purchase-form__error" data-variant-error="">
          <Icon name="circle-alert" aria-hidden="true" />
          {variantError}
        </p>
      ) : null}

      <AddToCart
        form={form}
        formId={formId}
        quantity={quantity}
        onQuantityChange={setQuantity}
        onAdd={() =>
          post(form.addUrl, { quantity, selected: form.selected, variant_id: form.variantId })
        }
        processing={processing}
        notifyData={{ selected: form.selected }}
      />
    </div>
  );
}
