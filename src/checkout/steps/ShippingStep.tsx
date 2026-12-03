/**
 * Checkout step: shipping.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, RadioGroup } from '@artisanpack-ui/react';
import { useState, type FormEvent, type ReactElement } from 'react';

import { shipToLine } from '../addressLines';
import { useCheckout } from '../checkoutState';

/**
 * "Shipping to" the cart's address on one line, with "Change address"
 * (back to the address step). Then the rates quoted for it as radio cards,
 * one per row: the name and its delivery estimate, with the price (or
 * "Free") at the end. The chosen one is applied straight away (POST
 * `urls.shippingRate`), so the order summary's totals follow it. Then
 * "Continue" (POST `urls.shipping`). With no rates for the address, a
 * warning Alert offers "Change address" instead.
 *
 * @since 1.0.0
 *
 * @returns The step's form.
 */
export function ShippingStep(): ReactElement {
  const { props, errors, post, goTo, processing } = useCheckout();
  const { shipping, urls } = props;
  const [rate, setRate] = useState(props.forms?.rate || shipping.chosen?.id || '');
  const rates = shipping.rates ?? [];
  const shipTo = shipToLine(props.forms?.shipping ?? {});
  const [before, after = ''] = __('Shipping to :address').split(':address', 2);
  const busy =
    null !== processing && (urls.shipping === processing || urls.shippingRate === processing);

  const choose = (value: string): void => {
    setRate(value);
    post(urls.shippingRate, { rate: value }, 'keep');
  };

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    post(urls.shipping, { rate });
  };

  return (
    <form noValidate className="ec-checkout-form" onSubmit={submit} data-checkout-shipping-form="">
      {'' !== shipTo ? (
        <div className="ec-checkout-ship-to" data-checkout-ship-to="">
          <p className="ec-checkout-ship-to__text">
            {before}
            <span className="ec-checkout-ship-to__address">{shipTo}</span>
            {after}
          </p>
          <Button
            variant="link"
            size="sm"
            onClick={() => goTo('address')}
            data-checkout-change-address=""
          >
            {__('Change address')}
          </Button>
        </div>
      ) : null}

      {null !== shipping.notice ? (
        <Alert
          color="warning"
          icon="triangle-alert"
          title={shipping.notice}
          data-checkout-shipping-notice=""
        />
      ) : null}

      {null !== shipping.rates && 0 === rates.length ? (
        <Alert
          color="warning"
          icon="truck"
          title={__("We can't ship to this address")}
          description={__('Check the address, or use a different one.')}
          actions={
            <Button
              variant="outline"
              color="neutral"
              size="sm"
              onClick={() => goTo('address')}
              data-checkout-change-address=""
            >
              {__('Change address')}
            </Button>
          }
          data-checkout-no-rates=""
        />
      ) : rates.length > 0 ? (
        <>
          <div data-field="rate">
            <RadioGroup
              id="ec-checkout-shipping-rate"
              name="rate"
              label={__('Shipping option')}
              variant="cards"
              className="ec-checkout-choices ec-checkout-choices--priced"
              options={rates.map((option) => ({
                value: option.id,
                label: option.label,
                ...(null !== option.estimate ? { description: option.estimate } : {}),
                meta:
                  (option.amount.amount ?? 0) > 0 ? (option.amount.formatted ?? '') : __('Free'),
              }))}
              value={'' === rate ? null : rate}
              error={errors.rate}
              onValueChange={(value) => choose(String(value))}
              data-checkout-rates=""
            />
          </div>

          <div className="ec-checkout-form__actions">
            <Button
              type="submit"
              color="primary"
              className="ec-checkout-form__submit"
              disabled={busy}
              data-checkout-shipping-submit=""
            >
              {__('Continue')}
            </Button>
          </div>
        </>
      ) : null}
    </form>
  );
}
