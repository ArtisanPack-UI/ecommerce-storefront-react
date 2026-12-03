/**
 * Renders the payment driver for a payment session.
 *
 * @since 1.0.0
 */

import {
  paymentFailureMessage,
  type PaymentDriverContext,
  type PaymentDriverResult,
  type StorefrontPaymentSetup,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { router } from '@inertiajs/react';
import { useCallback, useMemo, type ReactElement } from 'react';

import { postJson } from '../../cart/cartRoutes';
import { getRegistries } from '../../registries';
import { useCheckout } from '../checkoutState';

/**
 * Props of {@link PaymentDriverHost}.
 *
 * @since 1.0.0
 */
export interface PaymentDriverHostProps {
  /** The payment session and its driver. */
  setup: StorefrontPaymentSetup;
  /** The one-time token placing the order carries; null for a placed order's payment. */
  token: string | null;
}

/**
 * Whether a URL is an http(s) page the browser may be sent to.
 *
 * @param url - The URL.
 * @returns True for http(s).
 */
function isHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/**
 * Looks the session's `component` up in the `paymentDrivers` registry and
 * renders it with the driver context. It acts on what the driver reports:
 * a confirmed payment is posted with the token to
 * `urls.paymentConfirmed` (the server checks it with the gateway and
 * places the order), a redirect leaves for the provider, and a failure is
 * posted to `urls.paymentFailed`. A refusal from the server goes back to
 * the driver as its `failure`.
 *
 * @since 1.0.0
 *
 * @param props - The session and the token.
 * @returns The driver, or null when no component is registered for it.
 */
export function PaymentDriverHost({ setup, token }: PaymentDriverHostProps): ReactElement | null {
  const { props, paymentFailure, reportPaymentFailure, clearPaymentFailure } = useCheckout();
  const { urls } = props;

  const stillPayable = useCallback(async (): Promise<boolean> => {
    if (null === urls.paymentPayable) {
      return true;
    }

    const answer = await postJson<{ payable?: boolean }>(urls.paymentPayable, {
      reference: setup.reference,
    });
    const payable = 200 === answer.status && true === answer.body?.payable;

    // A 429 already showed its toasts; anything else that isn't payable
    // needs the payment set up again for the order as it is now.
    if (!payable && 429 !== answer.status) {
      router.reload();
    }

    return payable;
  }, [setup.reference, urls.paymentPayable]);

  const context = useMemo<PaymentDriverContext>(
    () => ({ payment: setup, returnUrl: urls.return, stillPayable }),
    [setup, urls.return, stillPayable],
  );

  const report = useCallback(
    (result: PaymentDriverResult): Promise<void> =>
      new Promise<void>((resolve) => {
        if ('failed' === result.status) {
          reportPaymentFailure(result.message, 'driver');
        } else {
          clearPaymentFailure();
        }

        if ('redirect' === result.status) {
          if (isHttpUrl(result.url)) {
            window.location.assign(result.url);
          }

          resolve();

          return;
        }

        const url = 'confirmed' === result.status ? urls.paymentConfirmed : urls.paymentFailed;

        if (null === url) {
          resolve();

          return;
        }

        router.post(
          url,
          'confirmed' === result.status ? { reference: result.reference, token: token ?? '' } : {},
          {
            preserveScroll: true,
            preserveState: true,
            onError: (errors: Record<string, string>) => {
              if ('confirmed' !== result.status) {
                return;
              }

              const message = paymentFailureMessage(
                errors.gateway ?? errors.payment ?? Object.values(errors)[0],
              );

              reportPaymentFailure(message, 'server');
            },
            onFinish: () => resolve(),
          },
        );
      }),
    [token, urls.paymentConfirmed, urls.paymentFailed, reportPaymentFailure, clearPaymentFailure],
  );

  const Component = getRegistries().paymentDrivers.get(setup.component)?.component;

  if (undefined === Component) {
    return null;
  }

  return <Component context={context} report={report} failure={paymentFailure} />;
}
