/**
 * An order that is placed but not paid yet.
 *
 * @since 1.0.0
 */

import { __, type StorefrontCheckoutPlacement } from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Card, Icon } from '@artisanpack-ui/react';
import { useEffect, useRef, type ReactElement } from 'react';

import { Money } from '../components/Money';
import { filled } from '../internal/classes';
import { CheckoutErrorSummary } from './CheckoutErrorSummary';
import { takeStepFocus, useCheckout } from './checkoutState';
import { PaymentDriverHost } from './payment/PaymentDriverHost';

/**
 * Props of {@link Placement}.
 *
 * @since 1.0.0
 */
export interface PlacementProps {
  placement: StorefrontCheckoutPlacement;
}

/**
 * One centered Card: a warning clock icon tile, "Finish paying for order
 * {number}" (the page's h1 when the checkout shows its title, else an h2),
 * a line saying the order is saved, an error Alert with what happened, the
 * order's items, shipping and total, then the payment driver for the
 * order's own payment. Confirming it finishes the order.
 *
 * @since 1.0.0
 *
 * @param props - The placed order.
 * @returns The placement.
 */
export function Placement({ placement }: PlacementProps): ReactElement {
  const { props, errors } = useCheckout();
  const { payment } = props;
  const order = placement.order;
  const Heading = false === props.showTitle ? 'h2' : 'h1';
  const heading = useRef<HTMLHeadingElement>(null);
  const shipping = order?.totals.shipping ?? null;

  useEffect(() => {
    if (takeStepFocus()) {
      heading.current?.focus();
    }
  }, []);

  return (
    <div className="ec-placement" data-checkout-placement={placement.number}>
      <CheckoutErrorSummary />

      <Card
        className="ec-placement__card"
        role="region"
        aria-labelledby="ec-checkout-placement-heading"
      >
        <Icon name="clock" variant="tile" color="warning" size="lg" />

        <div className="ec-placement__intro">
          <Heading
            ref={heading}
            id="ec-checkout-placement-heading"
            tabIndex={-1}
            className="ec-placement__title"
          >
            {__('Finish paying for order :number', { number: placement.number })}
          </Heading>

          <p className="ec-placement__lead">
            {__("Your order is saved, and we'll hold it while you finish paying.")}
          </p>
        </div>

        {null !== payment.problem ? (
          <Alert
            color="error"
            icon="circle-alert"
            title={payment.problem}
            data-checkout-payment-problem=""
          />
        ) : null}

        {null !== order ? (
          <dl className="ec-placement__meta" data-checkout-summary="">
            <div className="ec-placement__meta-row">
              <dt>{__('Items')}</dt>
              <dd data-checkout-placement-items="">{order.itemCount}</dd>
            </div>

            {null !== shipping && filled(shipping.label) ? (
              <div className="ec-placement__meta-row">
                <dt>{__('Shipping')}</dt>
                <dd data-checkout-placement-shipping="">
                  {shipping.label}
                  <span aria-hidden="true"> &middot; </span>
                  <span className="apui-sr-only">, </span>
                  {(shipping.amount.amount ?? 0) > 0 ? (
                    <Money money={shipping.amount} />
                  ) : (
                    __('Free')
                  )}
                </dd>
              </div>
            ) : null}

            <div className="ec-placement__meta-row ec-placement__meta-row--total">
              <dt>{__('Total')}</dt>
              <dd>
                <Money money={order.totals.total} data-cart-total="" />
              </dd>
            </div>
          </dl>
        ) : null}

        <div className="ec-placement__payment" data-field="gateway">
          {null !== payment.setup ? (
            <div data-checkout-payment-driver={payment.setup.driver}>
              <PaymentDriverHost
                key={payment.setup.reference}
                setup={payment.setup}
                token={payment.token}
              />
            </div>
          ) : (
            <Alert
              color="warning"
              icon="triangle-alert"
              title={__("This payment can't be finished here")}
              description={__('Please contact the store to complete your order.')}
              data-checkout-placement-unavailable=""
            />
          )}

          {undefined !== errors.gateway ? (
            <p className="ec-placement__error">
              <Icon name="circle-alert" size="sm" />
              <span>{errors.gateway}</span>
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
