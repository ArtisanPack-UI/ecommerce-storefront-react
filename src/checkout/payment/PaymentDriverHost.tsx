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
import { useCallback, useEffect, useMemo, useRef, type ReactElement } from 'react';

import { postJson } from '../../cart/cartRoutes';
import { getRegistries } from '../../registries';
import { useCheckout } from '../checkoutState';
import type { PaymentReportOutcome } from './usePaymentDriver';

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

    if (200 === answer.status && true === answer.body?.payable) {
      return true;
    }

    // Only the server saying the order changed needs the payment set up
    // again for the order as it is now. A 429 already showed its toasts;
    // a failed request (offline, an expired page, a server error) changes
    // nothing, so it gets the generic message.
    if (200 === answer.status && false === answer.body?.payable) {
      router.reload();
    } else if (429 !== answer.status) {
      reportPaymentFailure(paymentFailureMessage(null), 'server');
    }

    return false;
  }, [setup.reference, urls.paymentPayable, reportPaymentFailure]);

  const context = useMemo<PaymentDriverContext>(
    () => ({ payment: setup, returnUrl: urls.return, stillPayable }),
    [setup, urls.return, stillPayable],
  );

  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const report = useCallback(
    (result: PaymentDriverResult): Promise<PaymentReportOutcome> =>
      new Promise<PaymentReportOutcome>((resolve) => {
        if ('failed' === result.status) {
          reportPaymentFailure(result.message, 'driver');
        } else {
          clearPaymentFailure();
        }

        if ('redirect' === result.status) {
          if (isHttpUrl(result.url)) {
            window.location.assign(result.url);
            resolve('left');

            return;
          }

          reportPaymentFailure(paymentFailureMessage(null), 'server');
          resolve('stayed');

          return;
        }

        const url = 'confirmed' === result.status ? urls.paymentConfirmed : urls.paymentFailed;

        if (null === url) {
          resolve('stayed');

          return;
        }

        let answered = false;
        let left = false;
        const checkoutPath = window.location.pathname;

        router.post(
          url,
          'confirmed' === result.status ? { reference: result.reference, token: token ?? '' } : {},
          {
            preserveScroll: true,
            preserveState: true,
            onSuccess: (page: { url: string }) => {
              answered = true;
              // Decided from the page Inertia swapped in, not from React's
              // commit timing, which differs between Inertia 2 and 3.
              left = new URL(page.url, window.location.origin).pathname !== checkoutPath;
            },
            onError: (errors: Record<string, string>) => {
              answered = true;

              if ('confirmed' !== result.status) {
                return;
              }

              const message = paymentFailureMessage(
                errors.gateway ?? errors.payment ?? Object.values(errors)[0],
              );

              reportPaymentFailure(message, 'server');
            },
            onFinish: () => {
              // Placed: the confirmation page took the checkout's place.
              if (left || !mounted.current) {
                resolve('left');

                return;
              }

              // Neither placed nor refused (a 419, a server error): say so.
              if (!answered && 'confirmed' === result.status) {
                reportPaymentFailure(paymentFailureMessage(null), 'server');
              }

              resolve('stayed');
            },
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
