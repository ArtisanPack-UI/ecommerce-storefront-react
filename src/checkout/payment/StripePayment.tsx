/**
 * The core `stripe-payment-element` payment driver.
 *
 * @since 1.0.0
 */

import {
  __,
  type StripePaymentElementDriverProps,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, Card, Icon, Loading, Skeleton } from '@artisanpack-ui/react';
import { useState, type ReactElement } from 'react';

import { createStripePaymentElementDriver, type StripeLoader } from './stripeDriver';
import { usePaymentDriver, type PaymentDriverComponentProps } from './usePaymentDriver';

/**
 * Props of {@link StripePayment}.
 *
 * @since 1.0.0
 */
export interface StripePaymentProps extends PaymentDriverComponentProps<StripePaymentElementDriverProps> {
  /** Loads Stripe.js; `@stripe/stripe-js`'s `loadStripe()` by default. */
  loader?: StripeLoader;
}

/**
 * A Card holding Stripe's form, then the reassurance line (a shield icon
 * and "Your card details go straight to Stripe…") and a full-width "Pay
 * now". While Stripe loads, field skeletons sit under the glass Loading
 * overlay with "Loading the payment form…". A Stripe error shows under the
 * form in an assertive live region. Without a publishable key and client
 * secret, a warning Alert says the method isn't available.
 *
 * After Stripe confirms, "Pay now" stays disabled and says "Placing your
 * order…" until the checkout moves on; only a failure gives it back.
 * React never renders inside Stripe's element, so its iframe survives
 * every re-render.
 *
 * @since 1.0.0
 *
 * @param props - What the checkout gives a payment driver.
 * @returns The driver's UI.
 */
export function StripePayment({ loader, ...props }: StripePaymentProps): ReactElement {
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [driver] = useState(() =>
    createStripePaymentElementDriver(
      {
        onReady: () => {
          setLoading(false);
          setReady(true);
        },
        onLoadError: (message) => {
          setLoading(false);
          setLoadError(message);
        },
      },
      loader,
    ),
  );
  const { elementRef, pay, status, error, errorId } = usePaymentDriver(driver, props);
  const shownError = error ?? loadError;

  if (!props.context.payment.props.available) {
    return (
      <div className="ec-stripe" data-payment-driver="stripe-payment-element">
        <Alert
          color="warning"
          icon="triangle-alert"
          title={__("This payment method isn't available.")}
          data-payment-unavailable=""
        />
      </div>
    );
  }

  return (
    <div className="ec-stripe" data-payment-driver="stripe-payment-element">
      <Card className="ec-stripe__card">
        <div className="ec-stripe__form">
          <div className="ec-stripe__field" data-loading={loading ? '' : undefined}>
            <div className="ec-stripe__loading" hidden={!loading} data-stripe-loading="">
              <div className="ec-stripe__skeletons" aria-hidden="true">
                <Skeleton className="ec-stripe__skeleton" />
                <div className="ec-stripe__skeleton-row">
                  <Skeleton className="ec-stripe__skeleton" />
                  <Skeleton className="ec-stripe__skeleton" />
                </div>
              </div>

              <Loading overlay delay={0}>
                {__('Loading the payment form…')}
              </Loading>
            </div>

            <div ref={elementRef} className="ec-stripe__element" data-stripe-element="" />
          </div>

          <p
            key={`stripe-error-${errorId}`}
            className="ec-stripe__error"
            role="alert"
            aria-live="assertive"
            data-stripe-error=""
          >
            {shownError}
          </p>

          <p className="ec-stripe__reassurance">
            <Icon name="shield" />
            <span>
              {__('Your card details go straight to Stripe. This store never sees or stores them.')}
            </span>
          </p>

          <Button
            color="primary"
            leadingIcon="lock"
            className="ec-stripe__pay"
            disabled={!ready || 'idle' !== status}
            aria-busy={'placing' === status ? 'true' : undefined}
            onClick={() => void pay()}
            data-stripe-pay=""
          >
            <span data-stripe-pay-label="">
              {'placing' === status ? __('Placing your order…') : __('Pay now')}
            </span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
