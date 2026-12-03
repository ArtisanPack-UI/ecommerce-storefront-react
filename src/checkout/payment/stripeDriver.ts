/**
 * The core `stripe-payment-element` payment driver's behavior.
 *
 * @since 1.0.0
 */

import {
  __,
  paymentFailureMessage,
  type PaymentDriver,
  type StripePaymentElementDriverProps,
} from '@artisanpack-ui/ecommerce-storefront-core';
import type {
  Appearance,
  Stripe,
  StripeElementLocale,
  StripeElements,
  StripePaymentElement,
} from '@stripe/stripe-js';

/**
 * What the driver tells its component.
 *
 * @since 1.0.0
 */
export interface StripeDriverCallbacks {
  /** Stripe's form is ready to take a payment. */
  onReady: () => void;
  /** Stripe.js or the form couldn't load. */
  onLoadError: (message: string) => void;
}

/**
 * Loads Stripe.js. `@stripe/stripe-js` is an optional peer, imported only
 * when a Stripe payment form mounts, so a store without Stripe never needs
 * it.
 *
 * @since 1.0.0
 */
export type StripeLoader = (
  publishableKey: string,
  options: { locale: StripeElementLocale },
) => Promise<Stripe | null>;

/**
 * The default loader: `loadStripe()` from `@stripe/stripe-js`, which loads
 * Stripe.js once per page from Stripe's CDN (PCI).
 *
 * @param publishableKey - The publishable key.
 * @param options - Stripe's options.
 * @returns Stripe, or null when it couldn't load.
 */
const defaultLoader: StripeLoader = async (publishableKey, options) => {
  const { loadStripe } = await import('@stripe/stripe-js');

  return loadStripe(publishableKey, options);
};

/**
 * A design-system color as `rgb()`: the tokens may be `oklch()`, which
 * Stripe can't read, so it paints one pixel and reads it back.
 *
 * @param value - A CSS color.
 * @returns The `rgb()` color, or null.
 */
function toRgb(value: string): string | null {
  if ('' === value) {
    return null;
  }

  let context: CanvasRenderingContext2D | null = null;

  try {
    context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  } catch {
    context = null;
  }

  if (null === context || undefined === context) {
    return null;
  }

  context.clearRect(0, 0, 1, 1);
  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);

  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;

  return `rgb(${red}, ${green}, ${blue})`;
}

/**
 * Drops empty values.
 *
 * @param declarations - The declarations.
 * @returns Those with a value.
 */
function declared<T extends Record<string, string | null | undefined>>(
  declarations: T,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(declarations).filter(
      (entry): entry is [string, string] => 'string' === typeof entry[1] && '' !== entry[1],
    ),
  );
}

/**
 * Stripe's appearance from the `--apui-*` tokens, so its fields match the
 * Input: the field radius, border, text, placeholder and error colors, and
 * the focus ring. The gateway's `appearance` goes on top.
 *
 * @since 1.0.0
 *
 * @param root - An element inside the storefront, to read the tokens from.
 * @param custom - The gateway's appearance.
 * @returns Stripe's appearance.
 */
export function stripeAppearance(root: HTMLElement, custom: Record<string, unknown>): Appearance {
  const styles = getComputedStyle(root);
  const token = (name: string): string => styles.getPropertyValue(name).trim();
  const color = (name: string): string | null => toRgb(token(name));
  const px = (name: string, fallback: number): number => Number.parseFloat(token(name)) || fallback;

  const variables = declared({
    colorPrimary: color('--apui-color-primary'),
    colorBackground: color('--apui-surface-default'),
    colorText: color('--apui-text-default'),
    colorTextSecondary: color('--apui-text-muted'),
    colorTextPlaceholder: color('--apui-text-subtle'),
    colorDanger: color('--apui-color-error-text'),
    borderRadius: token('--apui-radius-field') || null,
    fontFamily: styles.fontFamily || null,
  });

  // Stripe only takes plain values in `rules` (no calc(), nothing empty),
  // so the ring's spread is worked out here in px.
  const border = color('--apui-border-default');
  const ring = color('--apui-focus-ring-color');
  const ringOffset = color('--apui-focus-ring-offset-color') ?? variables.colorBackground ?? null;
  const offset = px('--apui-focus-ring-offset', 2);
  const spread = offset + px('--apui-focus-ring-width', 2);

  const rules = Object.fromEntries(
    Object.entries({
      '.Input': declared({
        border: null === border ? null : `${px('--apui-border-width', 1)}px solid ${border}`,
        boxShadow: 'none',
      }),
      '.Input:hover': declared({ borderColor: color('--apui-border-strong') }),
      // A transparent outline is invisible until forced colors paints it,
      // where the box-shadow ring is dropped.
      '.Input:focus': declared({
        outline: `${px('--apui-focus-ring-width', 2)}px solid transparent`,
        boxShadow:
          null === ring
            ? null
            : `0 0 0 ${offset}px ${ringOffset ?? 'transparent'}, 0 0 0 ${spread}px ${ring}`,
      }),
      '.Label': declared({
        color: variables.colorText,
        fontWeight: token('--apui-font-weight-medium'),
      }),
      '.Error': declared({ color: variables.colorDanger }),
    }).filter(([, declarations]) => Object.keys(declarations).length > 0),
  );

  const customVariables = (custom.variables ?? {}) as Record<string, string>;
  const customRules = (custom.rules ?? {}) as Record<string, Record<string, string>>;

  return {
    theme: 'stripe',
    ...(custom as Appearance),
    variables: { ...variables, ...customVariables },
    rules: { ...rules, ...customRules },
  };
}

/**
 * Creates the Stripe Payment Element driver: it mounts Stripe's form in
 * the component's element, keeps its look in step with light, dark and
 * theme switches, and confirms with `redirect: 'if_required'`, so 3-D
 * Secure runs in the page and methods that must redirect come back through
 * the return route. No card data passes through the storefront.
 *
 * @since 1.0.0
 *
 * @param callbacks - Ready and load-failure callbacks.
 * @param loader - Loads Stripe.js; `@stripe/stripe-js`'s `loadStripe()` by default.
 * @returns The driver.
 */
export function createStripePaymentElementDriver(
  callbacks: StripeDriverCallbacks,
  loader: StripeLoader = defaultLoader,
): PaymentDriver<StripePaymentElementDriverProps> {
  const loadFailed = __(
    "The payment form couldn't load. Check your connection and reload the page.",
  );
  let stripe: Stripe | null = null;
  let elements: StripeElements | null = null;
  let element: StripePaymentElement | null = null;
  let teardown: (() => void) | null = null;
  // Each mount's number: a mount whose Stripe.js arrives after an unmount
  // (or a newer mount) stops there.
  let mounts = 0;
  let current = 0;

  return {
    async mount(root, { payment }) {
      const props = payment.props;

      const mountNumber = ++mounts;

      current = mountNumber;

      if (null === root || !props.available) {
        return;
      }

      try {
        const locale = (props.locale || 'auto') as StripeElementLocale;
        const loaded = await loader(props.publishableKey, { locale });

        if (mountNumber !== current) {
          return;
        }

        if (null === loaded) {
          callbacks.onLoadError(loadFailed);

          return;
        }

        stripe = loaded;
        elements = loaded.elements({
          clientSecret: props.clientSecret,
          appearance: stripeAppearance(root, props.appearance),
          locale,
        });
        element = elements.create('payment');
        element.on('ready', () => callbacks.onReady());
        element.on('loaderror', (event) => {
          callbacks.onLoadError(event?.error?.message || loadFailed);
        });
        element.mount(root);

        // Light, dark or a theme switch while the form is open: give Stripe
        // the new token values.
        const retheme = (): void => {
          elements?.update({ appearance: stripeAppearance(root, props.appearance) });
        };
        const scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
        const observer =
          'undefined' !== typeof MutationObserver ? new MutationObserver(retheme) : null;

        scheme?.addEventListener?.('change', retheme);
        observer?.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class', 'data-theme'],
        });

        teardown = () => {
          observer?.disconnect();
          scheme?.removeEventListener?.('change', retheme);
        };
      } catch {
        if (mountNumber === current) {
          callbacks.onLoadError(loadFailed);
        }
      }
    },

    async confirm(context) {
      if (null === stripe || null === elements) {
        return { status: 'failed', message: paymentFailureMessage(null) };
      }

      // The order may have changed in another tab since this form was set
      // up: Stripe would charge the old amount. The checkout sets the
      // payment up again for the new total.
      if (true !== (await context.stillPayable())) {
        return {
          status: 'failed',
          message: __(
            "Your order changed, so we're updating the payment form. Check the new total, then pay.",
          ),
        };
      }

      const returnUrl = context.returnUrl ?? context.payment.props.returnUrl;
      const { error } = await stripe.confirmPayment({
        elements,
        ...(null !== returnUrl ? { confirmParams: { return_url: returnUrl } } : {}),
        redirect: 'if_required',
      });

      if (undefined !== error) {
        // Stripe marks the form's own fields for a validation error; like
        // Livewire, the checkout isn't told about those.
        return {
          status: 'failed',
          message: paymentFailureMessage(error.message),
          ...('validation_error' === error.type ? { report: false } : {}),
        };
      }

      return { status: 'confirmed', reference: context.payment.reference };
    },

    unmount() {
      current = 0;
      teardown?.();
      teardown = null;
      element?.destroy();
      element = null;
      elements = null;
      stripe = null;
    },
  };
}
