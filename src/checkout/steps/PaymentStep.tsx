/**
 * Checkout step: payment, the last step.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, Icon } from '@artisanpack-ui/react';
import { useState, type ReactElement } from 'react';

import { useCheckout } from '../checkoutState';
import { PaymentDriverHost } from '../payment/PaymentDriverHost';

/**
 * "Payment method": the gateways as radio cards, each with its name, an
 * optional description and icon. Choosing one posts `{ gateway }` to
 * `urls.gateway`, and the chosen card opens to hold the gateway's payment
 * driver; confirming the payment places the order, as the line under the
 * cards says. With one gateway it is chosen for the shopper, and its card
 * has no radio.
 *
 * The cards follow the design-system RadioGroup's markup contract
 * (`fieldset.apui-radio-group[data-variant="cards"]` and its parts) rather
 * than the component, because a card holds the driver's own form, which
 * can't sit inside the radio's label.
 *
 * While a payment is stranded, no payment method is offered. A free order
 * is placed with "Place order", and one whose payment is already confirmed
 * with "Place order · {total}" (POST `urls.place` with the token). A guest
 * who needs an account is asked to sign in or register; with no gateway, a
 * warning says to contact the store.
 *
 * @since 1.0.0
 *
 * @returns The step.
 */
export function PaymentStep(): ReactElement {
  const { props, errors, post, processing, clearPaymentFailure } = useCheckout();
  const { payment, status, urls, summary } = props;
  const [gateway, setGateway] = useState(props.forms?.gateway ?? '');
  const total = summary?.totals?.total ?? null;
  const placeOrder =
    null === total || (total.amount ?? 0) <= 0
      ? __('Place order')
      : __('Place order · :total', { total: total.formatted ?? '' });
  const single = 1 === payment.methods.length;
  const settingUp = null !== processing && urls.gateway === processing;
  const gatewayError = errors.gateway ?? null;

  const choose = (key: string): void => {
    if (key !== gateway) {
      clearPaymentFailure();
    }

    setGateway(key);
    post(urls.gateway, { gateway: key }, 'keep');
  };

  let body: ReactElement;

  if (null !== payment.stranded) {
    // The warning above the steps says what happened; nothing here takes another payment.
    body = (
      <p className="ec-checkout-form__note" data-checkout-payment-stranded-note="">
        {__("Don't pay again. Contact us about your payment.")}
      </p>
    );
  } else if (!payment.required || payment.confirmed) {
    body = (
      <>
        {payment.required ? (
          <Alert
            color="success"
            icon="circle-check"
            title={__('Your payment is confirmed. Place your order to finish.')}
            data-checkout-payment-confirmed=""
          />
        ) : (
          <p className="ec-checkout-form__note" data-checkout-payment-free="">
            {__("Your order is free, so there's nothing to pay.")}
          </p>
        )}

        <div className="ec-checkout-form__actions">
          <Button
            color="primary"
            className="ec-checkout-form__submit"
            disabled={urls.place === processing}
            onClick={() => post(urls.place, { token: payment.token ?? '' })}
            data-checkout-place-order=""
          >
            {placeOrder}
          </Button>
        </div>
      </>
    );
  } else if (status.needsAccount) {
    body = (
      <Alert
        color="info"
        icon="lock"
        title={__('Sign in or create an account to pay')}
        description={__(
          "This store needs an account to place an order. You'll come back here afterwards.",
        )}
        actions={
          <>
            {null !== urls.login ? (
              <Button size="sm" href={urls.login} color="primary">
                {__('Sign in')}
              </Button>
            ) : null}
            {null !== urls.register ? (
              <Button variant="outline" color="neutral" size="sm" href={urls.register}>
                {__('Create an account')}
              </Button>
            ) : null}
          </>
        }
        data-checkout-payment-account-needed=""
      />
    );
  } else if (0 === payment.methods.length) {
    body = (
      <Alert
        color="warning"
        icon="triangle-alert"
        title={__('No payment methods are available')}
        description={__('Please contact the store to complete your order.')}
        data-checkout-no-gateways=""
      />
    );
  } else {
    body = (
      <>
        <div data-field="gateway">
          <fieldset
            className="apui-radio-group ec-payment-methods"
            id="ec-checkout-gateway"
            data-orientation="vertical"
            data-variant="cards"
            data-invalid={null !== gatewayError ? '' : undefined}
            aria-describedby={null !== gatewayError ? 'ec-checkout-gateway-error' : undefined}
            data-checkout-gateways={single ? undefined : ''}
          >
            <legend data-scope="radio-group" data-part="label">
              {__('Payment method')}
            </legend>

            <div data-scope="radio-group" data-part="items">
              {payment.methods.map((method, index) => {
                const methodId = `ec-checkout-gateway-${index}`;
                const selected = single || gateway === method.key;
                const showsDriver =
                  selected && null !== payment.setup && payment.setup.gateway === method.key;

                return (
                  <div
                    key={method.key}
                    className="ec-payment-method"
                    data-selected={selected ? '' : undefined}
                    data-checkout-gateway={method.key}
                  >
                    {single ? (
                      <div className="ec-payment-method__header" data-checkout-gateway-single="">
                        <span className="ec-payment-method__text">
                          {__('Pay with :gateway', { gateway: method.label })}
                        </span>
                        {null !== method.description ? (
                          <span className="ec-payment-method__description">
                            {method.description}
                          </span>
                        ) : null}
                        {null !== method.icon ? (
                          <Icon
                            name={method.icon}
                            className="ec-payment-method__icon"
                            aria-hidden="true"
                          />
                        ) : null}
                      </div>
                    ) : (
                      <label
                        data-scope="radio-group"
                        data-part="item"
                        className="ec-payment-method__header"
                        htmlFor={methodId}
                      >
                        <span data-scope="radio-group" data-part="box">
                          <input
                            type="radio"
                            data-scope="radio-group"
                            data-part="control"
                            id={methodId}
                            name="ec-checkout-gateway"
                            value={method.key}
                            checked={selected}
                            onChange={() => choose(method.key)}
                            aria-invalid={null !== gatewayError ? 'true' : undefined}
                            aria-describedby={
                              null !== method.description ? `${methodId}-description` : undefined
                            }
                          />
                          <span data-scope="radio-group" data-part="indicator" aria-hidden="true" />
                        </span>
                        <span data-scope="radio-group" data-part="item-text">
                          {method.label}
                        </span>
                        {null !== method.description ? (
                          <span
                            data-scope="radio-group"
                            data-part="item-description"
                            id={`${methodId}-description`}
                          >
                            {method.description}
                          </span>
                        ) : null}
                        {null !== method.icon ? (
                          <Icon
                            name={method.icon}
                            className="ec-payment-method__icon"
                            aria-hidden="true"
                          />
                        ) : null}
                      </label>
                    )}

                    {showsDriver && null !== payment.setup && !settingUp ? (
                      <div
                        className="ec-payment-method__panel"
                        data-checkout-payment-driver={payment.setup.driver}
                      >
                        <PaymentDriverHost
                          key={payment.setup.reference}
                          setup={payment.setup}
                          token={payment.token}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {null !== gatewayError ? (
              <p data-scope="radio-group" data-part="error" id="ec-checkout-gateway-error">
                <Icon name="circle-alert" aria-hidden="true" />
                {gatewayError}
              </p>
            ) : null}
          </fieldset>
        </div>

        {settingUp ? (
          <p className="ec-checkout-form__note" data-checkout-payment-loading="">
            {__('Setting up your payment…')}
          </p>
        ) : null !== payment.setup ? (
          <p className="ec-checkout-form__note" data-checkout-payment-places-order="">
            {__('Your order is placed as soon as your payment is confirmed.')}
          </p>
        ) : null}
      </>
    );
  }

  return (
    <div className="ec-checkout-form" data-checkout-payment="">
      {body}

      <div data-field="payment">
        {undefined !== errors.payment ? (
          <p className="ec-checkout-form__error" data-checkout-payment-error="">
            <Icon name="circle-alert" aria-hidden="true" />
            <span>{errors.payment}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
