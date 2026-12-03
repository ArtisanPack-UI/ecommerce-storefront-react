/**
 * The React side of the payment-driver contract.
 *
 * A gateway's client half is a `PaymentDriver` from `-core` (`mount`,
 * `confirm`, `error`, `unmount`). The component registered under its key
 * in the `paymentDrivers` registry draws the driver's UI and wraps the
 * driver with {@link usePaymentDriver}, which mounts it once its element
 * is in the page, confirms it when the shopper pays, hands the result to
 * the checkout and shows the failures the checkout learns of.
 *
 * @since 1.0.0
 */

import {
  __,
  paymentFailureMessage,
  type PaymentDriver,
  type PaymentDriverContext,
  type PaymentDriverResult,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

/**
 * A payment failure the checkout knows of. The id changes with every
 * failure, so the same message is shown again.
 *
 * @since 1.0.0
 */
export interface PaymentDriverFailure {
  id: number;
  message: string;
  /**
   * `server`: the server refused a confirmed payment (the default).
   * `driver`: the driver's own failure, which it already showed; it comes
   * back only so a remounted driver shows it again.
   */
  source?: 'driver' | 'server';
}

/**
 * Where a reported result left the shopper: on their way elsewhere, or
 * still on the checkout.
 *
 * @since 1.0.0
 */
export type PaymentReportOutcome = 'left' | 'stayed';

/**
 * What the checkout gives the component registered for a payment driver.
 *
 * @since 1.0.0
 */
export interface PaymentDriverComponentProps<TProps extends object = Record<string, unknown>> {
  /** The session to pay, the driver's props, the return URL and the payable check. */
  context: PaymentDriverContext<TProps>;
  /**
   * Hands the driver's result to the checkout: `confirmed` places the
   * order, `redirect` leaves for the provider, `failed` is reported to the
   * server. Resolves once the checkout has acted on it: `left` when the
   * shopper is on their way elsewhere (the confirmation page, the
   * provider), `stayed` when they are still on the checkout and the driver
   * should give "Pay" back.
   */
  report: (result: PaymentDriverResult) => Promise<PaymentReportOutcome | void>;
  /**
   * The latest failure the checkout knows of, or null. A driver that mounts
   * with one shows its message.
   */
  failure: PaymentDriverFailure | null;
}

/**
 * Where a driver is: ready, taking the payment, or done (the checkout is
 * placing the order, or the browser is leaving for the provider).
 *
 * @since 1.0.0
 */
export type PaymentDriverStatus = 'idle' | 'paying' | 'placing';

/**
 * What {@link usePaymentDriver} returns.
 *
 * @since 1.0.0
 */
export interface UsePaymentDriver {
  /** The element the driver mounts its UI in. */
  elementRef: RefObject<HTMLDivElement | null>;
  /** Takes the payment. Ignored while a payment is under way. */
  pay: () => Promise<void>;
  status: PaymentDriverStatus;
  /** The failure to show, as plain text, or null. */
  error: string | null;
  /** Bumped with every error, so a live region can announce the same message again. */
  errorId: number;
}

/**
 * Wraps a `PaymentDriver` for a React component.
 *
 * A driver may add `report: false` to a failed result for a failure the
 * shopper fixes in its own form (a validation error): it is shown, but not
 * reported to the server.
 *
 * Only a failure gives the shopper "Pay" back: after a confirmed payment
 * the checkout is placing the order, and a second press would confirm a
 * payment that has already gone through.
 *
 * @since 1.0.0
 *
 * @param driver - The driver; keep the same object for the component's life.
 * @param props - The props the checkout gave the component.
 * @returns The element ref, `pay()`, the status and the error.
 */
export function usePaymentDriver<TProps extends object>(
  driver: PaymentDriver<TProps>,
  { context, report, failure }: PaymentDriverComponentProps<TProps>,
): UsePaymentDriver {
  const elementRef = useRef<HTMLDivElement | null>(null);
  const contextRef = useRef(context);
  const busy = useRef(false);
  const [status, setStatus] = useState<PaymentDriverStatus>('idle');
  // A driver that remounts (a new payment session) shows the last failure.
  const [error, setErrorText] = useState<string | null>(() => failure?.message ?? null);
  const [errorId, setErrorId] = useState(0);
  const [seenFailure, setSeenFailure] = useState<PaymentDriverFailure | null>(failure);
  const refusal = null !== failure && 'driver' !== failure.source;

  // A new refusal from the server gives "Pay" back with its message; the
  // driver's own failures were already shown by `pay()`.
  if (failure !== seenFailure) {
    setSeenFailure(failure);

    if (refusal) {
      setStatus('idle');
      setErrorText(failure.message);
      setErrorId((id) => id + 1);
    }
  }

  useEffect(() => {
    contextRef.current = context;
  });

  const showError = useCallback((message: string) => {
    setErrorText(message);
    setErrorId((id) => id + 1);
  }, []);

  useEffect(() => {
    void Promise.resolve(driver.mount(elementRef.current, contextRef.current)).catch(() => {
      showError(paymentFailureMessage(null));
    });

    return () => {
      driver.unmount?.();
    };
  }, [driver, showError]);

  useEffect(() => {
    if (null === failure || 'driver' === failure.source) {
      return;
    }

    busy.current = false;
    driver.error?.(failure.message);
  }, [driver, failure]);

  const pay = useCallback(async (): Promise<void> => {
    if (busy.current) {
      return;
    }

    busy.current = true;
    setStatus('paying');
    setErrorText(null);

    let result: PaymentDriverResult;

    try {
      result = await driver.confirm(contextRef.current);
    } catch {
      result = {
        status: 'failed',
        message: __("Your payment couldn't be completed. Try again or use another payment method."),
      };
    }

    if ('failed' === result.status) {
      const message = paymentFailureMessage(result.message);

      busy.current = false;
      setStatus('idle');
      showError(message);

      // A failure the driver flags `report: false` (the shopper's input, such
      // as a card number the provider's form rejected) stays in the driver.
      if (false !== (result as { report?: boolean }).report) {
        await report({ status: 'failed', message });
      }

      return;
    }

    setStatus('placing');

    // Placing the order can end without leaving the checkout (throttled,
    // the cart gone, a server error): "Pay" comes back then.
    if ('stayed' === (await report(result))) {
      busy.current = false;
      setStatus('idle');
    }
  }, [driver, report, showError]);

  return { elementRef, pay, status, error, errorId };
}
