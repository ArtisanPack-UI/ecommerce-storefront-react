/**
 * What every part of the checkout shares: the page's props, the merged
 * errors and the requests a step sends.
 *
 * Every step posts to its route and is redirected back to the checkout on
 * the step to show next (`?step=`), so a step that worked brings a fresh
 * page (its forms start again from the new `forms` prop) and one that
 * failed keeps the shopper's input beside the errors.
 *
 * @since 1.0.0
 */

import type {
  CheckoutIndexProps,
  StorefrontCheckoutUrls,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { router } from '@inertiajs/react';
import { createContext, useCallback, useContext, useState } from 'react';

import type { PaymentDriverFailure } from './payment/usePaymentDriver';

/**
 * The checkout's own props: the page's, plus whether it prints the
 * "Checkout" title (the page does; the Checkout Steps block may not).
 *
 * @since 1.0.0
 */
export type CheckoutProps = Omit<CheckoutIndexProps, 'ecommerceStorefront' | 'errors'> & {
  /** Print the "Checkout" title (the page's h1). Defaults to true. */
  showTitle?: boolean;
};

/**
 * How a step's request keeps the page.
 *
 * - `step`: a submit that moves on; a fresh page when it works, the input
 *   kept when it fails.
 * - `keep`: a choice applied straight away (a shipping rate, a gateway);
 *   the page keeps its state, so focus stays on the control.
 *
 * @since 1.0.0
 */
export type CheckoutPostMode = 'step' | 'keep';

/**
 * What the checkout context holds.
 *
 * @since 1.0.0
 */
export interface CheckoutContextValue {
  props: CheckoutProps;
  /** The page's errors and the open step's setup problems, keyed alike. */
  errors: Record<string, string>;
  /** Posts to a checkout route; ignored when the route isn't registered. */
  post: (
    url: string | null,
    data: Record<string, unknown>,
    mode?: CheckoutPostMode,
    callbacks?: CheckoutPostCallbacks,
  ) => void;
  /** Opens a step (`?step=`), as "Edit" and "Change address" do. */
  goTo: (step: string) => void;
  /** The URL being posted to, while a request runs. */
  processing: string | null;
  /** Bumped by every failed submit, so the error summary is announced again. */
  errorRound: number;
  /**
   * The last payment failure, kept here rather than in the driver so it
   * survives the driver remounting (a new payment session after a failed
   * payment re-keys it). Cleared by a new attempt or another gateway.
   */
  paymentFailure: PaymentDriverFailure | null;
  /** Records a payment failure: the driver's own, or the server's refusal. */
  reportPaymentFailure: (message: string, source: 'driver' | 'server') => void;
  /** Forgets the last payment failure. */
  clearPaymentFailure: () => void;
}

/**
 * Called when a checkout request finishes.
 *
 * @since 1.0.0
 */
export interface CheckoutPostCallbacks {
  onSuccess?: () => void;
  onError?: (errors: Record<string, string>) => void;
  onFinish?: () => void;
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null);

/**
 * Set when a request moves the checkout on: the page that comes back
 * focuses the open step's title (or the placement's), as Livewire's
 * `focusStep` does. A module flag, because a step that worked remounts the
 * page.
 */
let focusRequested = false;

/**
 * Asks the next checkout render to move focus to the open step's title.
 *
 * @since 1.0.0
 */
export function requestStepFocus(): void {
  focusRequested = true;
}

/**
 * Whether focus should move to the open step's title, clearing the
 * request.
 *
 * @since 1.0.0
 *
 * @returns True once after {@link requestStepFocus}.
 */
export function takeStepFocus(): boolean {
  const requested = focusRequested;

  focusRequested = false;

  return requested;
}

/**
 * The checkout URL with `?step=`.
 *
 * @since 1.0.0
 *
 * @param urls - The checkout's URLs.
 * @param step - The step key.
 * @returns The URL, or null without a checkout route.
 */
export function stepUrl(urls: StorefrontCheckoutUrls, step: string): string | null {
  if (null === urls.checkout) {
    return null;
  }

  const base = 'undefined' !== typeof window ? window.location.href : 'http://localhost';
  const url = new URL(urls.checkout, base);

  url.searchParams.set('step', step);

  return url.origin === new URL(base).origin ? url.pathname + url.search : url.toString();
}

/**
 * Builds the checkout context for a page.
 *
 * @since 1.0.0
 *
 * @param props - The checkout's props.
 * @param pageErrors - The page's `errors` prop.
 * @returns The context value.
 */
export function useCheckoutState(
  props: CheckoutProps,
  pageErrors: Record<string, string>,
): CheckoutContextValue {
  const [processing, setProcessing] = useState<string | null>(null);
  const [errorRound, setErrorRound] = useState(0);
  const [paymentFailure, setPaymentFailure] = useState<PaymentDriverFailure | null>(null);
  const errors = { ...props.problems, ...pageErrors };

  const post = useCallback<CheckoutContextValue['post']>(
    (url, data, mode = 'step', callbacks = {}) => {
      if (null === url) {
        return;
      }

      router.post(url, data as never, {
        preserveScroll: true,
        preserveState: 'keep' === mode ? true : 'errors',
        onStart: () => setProcessing(url),
        onFinish: () => {
          setProcessing(null);
          callbacks.onFinish?.();
        },
        onSuccess: () => {
          if ('step' === mode) {
            requestStepFocus();
          }

          callbacks.onSuccess?.();
        },
        onError: (next: Record<string, string>) => {
          setErrorRound((round) => round + 1);
          callbacks.onError?.(next);
        },
      });
    },
    [],
  );

  const goTo = useCallback(
    (step: string) => {
      const url = stepUrl(props.urls, step);

      if (null === url) {
        return;
      }

      requestStepFocus();
      router.get(url, {}, { preserveScroll: true });
    },
    [props.urls],
  );

  const reportPaymentFailure = useCallback((message: string, source: 'driver' | 'server') => {
    setPaymentFailure((previous) => ({ id: (previous?.id ?? 0) + 1, message, source }));
  }, []);

  const clearPaymentFailure = useCallback(() => setPaymentFailure(null), []);

  return {
    props,
    errors,
    post,
    goTo,
    processing,
    errorRound,
    paymentFailure,
    reportPaymentFailure,
    clearPaymentFailure,
  };
}

/**
 * The checkout context provider.
 *
 * @since 1.0.0
 */
export const CheckoutProvider = CheckoutContext.Provider;

/**
 * The checkout context, inside a checkout.
 *
 * @since 1.0.0
 *
 * @returns The context value.
 */
export function useCheckout(): CheckoutContextValue {
  const value = useContext(CheckoutContext);

  if (null === value) {
    throw new Error('useCheckout() must be used inside the checkout.');
  }

  return value;
}
