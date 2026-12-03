/**
 * The core `redirect` payment driver.
 *
 * @since 1.0.0
 */

import {
  __,
  createRedirectDriver,
  type RedirectPaymentDriverProps,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, Card, Icon } from '@artisanpack-ui/react';
import { useState, type ReactElement } from 'react';

import { usePaymentDriver, type PaymentDriverComponentProps } from './usePaymentDriver';

/**
 * Whether a URL is an http(s) page the browser may be sent to.
 *
 * @param url - The URL.
 * @returns True for http(s).
 */
function isHttpUrl(url: string | null | undefined): url is string {
  return 'string' === typeof url && /^https?:\/\//i.test(url);
}

/**
 * A Card: an external-link icon tile beside "Pay with {gateway}" and one
 * line saying the shopper finishes paying on the gateway's site and comes
 * back, then a full-width neutral "Continue to {gateway}" with a trailing
 * arrow (mirrored in right-to-left layouts). Without a usable redirect
 * URL, a warning Alert says the method isn't available.
 *
 * @since 1.0.0
 *
 * @param props - What the checkout gives a payment driver.
 * @returns The driver's UI.
 */
export function RedirectPayment(
  props: PaymentDriverComponentProps<RedirectPaymentDriverProps>,
): ReactElement {
  const [driver] = useState(createRedirectDriver);
  const { pay, status } = usePaymentDriver(driver, props);
  const { payment } = props.context;
  const label = payment.label;

  return (
    <div className="ec-redirect" data-payment-driver="redirect">
      {isHttpUrl(payment.props.redirectUrl) ? (
        <Card className="ec-redirect__card">
          <div className="ec-redirect__intro">
            <Icon name="external-link" variant="tile" />

            <div className="ec-redirect__text">
              <p className="ec-redirect__title">{__('Pay with :gateway', { gateway: label })}</p>
              <p className="ec-redirect__description">
                {__("You'll finish paying on :gateway's site, then come back here.", {
                  gateway: label,
                })}
              </p>
            </div>
          </div>

          <Button
            color="neutral"
            trailingIcon="arrow-right"
            className="ec-redirect__continue"
            disabled={'idle' !== status}
            onClick={() => void pay()}
            data-payment-redirect=""
          >
            {__('Continue to :gateway', { gateway: label })}
          </Button>
        </Card>
      ) : (
        <Alert
          color="warning"
          icon="triangle-alert"
          title={__("This payment method isn't available.")}
          data-payment-unavailable=""
        />
      )}
    </div>
  );
}
