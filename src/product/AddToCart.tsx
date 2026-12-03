/**
 * The add-to-cart row every purchase form ends with.
 *
 * Mirrors ecommerce-storefront-livewire's
 * `livewire/product/forms/partials/add-to-cart`: the quantity stepper and
 * the "Add to cart" button (with the line price), the buttons satellites add
 * beside it (`addToCartActions`), why the button is disabled, and the live
 * regions that say what the last add did. On a sold-out product whose form
 * offers it (`backInStock`), the "Notify me" signup replaces the row.
 *
 * @since 1.0.0
 */

import { __, type StorefrontPurchaseFormBase } from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, Input } from '@artisanpack-ui/react';
import { useState, type FormEvent, type ReactElement } from 'react';

import { Quantity } from '../components/Quantity';
import { getRegistries } from '../registries';
import { useStorefront } from '../useStorefront';
import { usePurchaseFormContext } from './PurchaseFormContext';
import { PURCHASE_ERROR_BAG, linePrice, useErrorBag, useStorefrontPost } from './support';

/**
 * Props for {@link AddToCart}.
 *
 * @since 1.0.0
 */
export interface AddToCartProps {
  /** The form's props. */
  form: StorefrontPurchaseFormBase;
  /** The form's id prefix, `ec-product-{id}`. */
  formId: string;
  /** The chosen quantity. */
  quantity: number | null;
  /** Called with a new quantity. */
  onQuantityChange: (quantity: number | null) => void;
  /** Adds to the cart. */
  onAdd: () => void;
  /** An add is running. */
  processing: boolean;
  /** Shows the quantity stepper (and `form.showQuantity` must allow it). */
  showQuantity?: boolean;
  /** The button's text; "Add to cart" by default. */
  buttonLabel?: string;
  /** Adds the line price to the button. */
  priceOnButton?: boolean;
  /** Replaces `form.blockedReason`. */
  blockedReason?: string | null;
  /** Extra fields the "Notify me" signup posts (the variable form's `selected`). */
  notifyData?: Record<string, unknown>;
}

/**
 * The add-to-cart row.
 *
 * @since 1.0.0
 *
 * @param props - The row's props.
 * @returns The row.
 */
export function AddToCart({
  form,
  formId,
  quantity,
  onQuantityChange,
  onAdd,
  processing,
  showQuantity = true,
  buttonLabel,
  priceOnButton = true,
  blockedReason,
  notifyData = {},
}: AddToCartProps): ReactElement {
  const { locale } = useStorefront();
  const { announcement, notifySubscribed, buttonText = null } = usePurchaseFormContext();
  const errors = useErrorBag(PURCHASE_ERROR_BAG);
  const notify = form.backInStock;
  const offersNotify = null !== notify;
  const withQuantity = showQuantity && form.showQuantity && !offersNotify;
  const reason = undefined === blockedReason ? form.blockedReason : blockedReason;
  const price =
    form.canAdd && priceOnButton
      ? linePrice(form.unitPrice, withQuantity ? quantity : 1, locale)
      : null;
  const describedBy = [
    !form.canAdd && null !== reason && '' !== reason ? `${formId}-blocked` : null,
    ...['variant', 'quantities', 'options'].map((key) =>
      undefined !== errors[key] ? `${formId}-${key}-error` : null,
    ),
  ].filter((id): id is string => null !== id);
  const errorKeys = Object.keys(errors);
  const firstError = 0 === errorKeys.length ? null : errors[errorKeys[0]!]!;
  const actions = form.actions
    .map((key) => getRegistries().addToCartActions.get(key))
    .filter((entry) => undefined !== entry);

  return (
    <div className="ec-add-to-cart" data-add-to-cart-row="">
      {offersNotify ? (
        <NotifyMe
          formId={formId}
          notify={notify}
          subscribed={notifySubscribed}
          error={errors.email ?? null}
          data={notifyData}
        />
      ) : (
        <div className="ec-add-to-cart__row">
          {withQuantity ? (
            <div className="ec-add-to-cart__quantity">
              <Quantity
                id={`${formId}-quantity`}
                label={__('Quantity')}
                size="lg"
                max={form.maxQuantity}
                value={quantity}
                onValueChange={onQuantityChange}
                error={errors.quantity ?? null}
                disabled={!form.canAdd}
              />
            </div>
          ) : null}

          <Button
            leadingIcon="shopping-bag"
            color="primary"
            size="lg"
            className="ec-add-to-cart__button"
            onClick={onAdd}
            disabled={!form.canAdd || processing}
            aria-describedby={0 === describedBy.length ? undefined : describedBy.join(' ')}
            data-add-to-cart=""
          >
            {buttonLabel ?? buttonText ?? __('Add to cart')}
            {null !== price ? (
              <span className="ec-add-to-cart__price" data-add-to-cart-price="">
                {' '}
                <span aria-hidden="true">·</span> <bdi>{price}</bdi>
              </span>
            ) : null}
          </Button>

          {0 < actions.length ? (
            <div className="ec-add-to-cart__actions" data-add-to-cart-actions="">
              {actions.map(({ key, component: Action }) => (
                <Action key={key} {...form} formId={formId} />
              ))}
            </div>
          ) : null}
        </div>
      )}

      {!withQuantity && undefined !== errors.quantity ? (
        <p className="ec-add-to-cart__error" data-form-error="">
          {errors.quantity}
        </p>
      ) : null}

      {!form.canAdd && null !== reason && '' !== reason && !offersNotify ? (
        <p id={`${formId}-blocked`} className="ec-add-to-cart__blocked" data-add-blocked="">
          {reason}
        </p>
      ) : null}

      <p
        className="apui-sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-cart-announcement=""
      >
        {announcement}
      </p>

      {offersNotify && undefined !== errors.email ? (
        <p className="apui-sr-only" role="alert" data-notify-me-error-announcement="">
          {__('Not signed up: :reason', { reason: errors.email })}
        </p>
      ) : null !== firstError && !offersNotify ? (
        <p className="apui-sr-only" role="alert" data-cart-error-announcement="">
          {__('Not added to your cart: :reason', { reason: firstError })}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The "Notify me" signup a sold-out product offers in place of the button.
 *
 * @param props - The signup, its state and the extra fields it posts.
 * @returns The signup.
 */
function NotifyMe({
  formId,
  notify,
  subscribed,
  error,
  data,
}: {
  formId: string;
  notify: NonNullable<StorefrontPurchaseFormBase['backInStock']>;
  subscribed: boolean;
  error: string | null;
  data: Record<string, unknown>;
}): ReactElement {
  const [email, setEmail] = useState(notify.email);
  const { post, processing } = useStorefrontPost(PURCHASE_ERROR_BAG);

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    post(notify.url, { ...data, email, variant_id: notify.variantId }, [
      'ecommerceStorefront',
      'feedback',
      'form',
    ]);
  };

  return (
    <Alert
      color="neutral"
      variant="outline"
      icon={subscribed ? 'circle-check' : 'mail'}
      title={notify.title}
      className="ec-notify-me"
      data-notify-me=""
      description={
        subscribed ? (
          <p className="ec-notify-me__help" data-notify-me-done="">
            {__("We'll email you when it's back.")}
          </p>
        ) : (
          <>
            <p id={`${formId}-notify-help`} className="ec-notify-me__help">
              {__("Leave your email and we'll tell you as soon as it's back in stock.")}
            </p>

            <form
              className="ec-notify-me__form"
              onSubmit={submit}
              noValidate
              data-notify-me-form=""
            >
              <Input
                id={`${formId}-notify-email`}
                type="email"
                aria-label={__('Email address')}
                placeholder={__('you@example.com')}
                autoComplete="email"
                className="ec-notify-me__email"
                value={email}
                onValueChange={setEmail}
                readonly={notify.emailLocked}
                required
                aria-describedby={`${formId}-notify-help`}
                error={null === error ? undefined : error}
              />

              <Button
                type="submit"
                color="neutral"
                variant="solid"
                className="ec-notify-me__button"
                disabled={processing}
                data-notify-me-submit=""
              >
                {__('Notify me')}
              </Button>
            </form>
          </>
        )
      }
    />
  );
}
