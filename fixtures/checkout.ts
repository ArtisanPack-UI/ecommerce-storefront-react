/**
 * Checkout demo data for the stories and tests, shaped like the
 * ecommerce-storefront-inertia `CheckoutPagePresenter`: the checkout's
 * props on each step, in both layouts, and the payment sessions the core
 * drivers render.
 */

import type {
  CheckoutIndexProps,
  StorefrontAddressValues,
  StorefrontCheckoutStep,
  StorefrontOrderDetails,
  StorefrontPaymentSetup,
} from '@artisanpack-ui/ecommerce-storefront-core';

import { cartSummary, cartTotals, money } from './cart';
import { addressForm } from './catalog';
import { SHOP } from './shared';

/** The checkout's own props (without the shared props). */
export type CheckoutFixture = Omit<CheckoutIndexProps, 'ecommerceStorefront' | 'errors'>;

const STEP_LABELS: Array<[string, string]> = [
  ['contact', 'Contact'],
  ['address', 'Address'],
  ['shipping', 'Shipping'],
  ['review', 'Review'],
  ['payment', 'Payment'],
];

/**
 * The five core steps with `current` open: those before it complete and
 * reachable, those after it not.
 */
export function checkoutSteps(current: string): StorefrontCheckoutStep[] {
  const index = STEP_LABELS.findIndex(([key]) => key === current);

  return STEP_LABELS.map(([key, label], position) => ({
    key,
    label,
    component: null,
    number: position + 1,
    complete: position < index,
    current: position === index,
    reachable: position <= index,
    completeUrl: null,
  }));
}

export const shopperAddress: StorefrontAddressValues = {
  first_name: 'Ada',
  last_name: 'Lovelace',
  address1: '12 Analytical Way',
  city: 'Portland',
  region_code: 'OR',
  postal_code: '97201',
  country_code: 'US',
};

export const stripeSetup: StorefrontPaymentSetup = {
  gateway: 'stripe',
  label: 'Card',
  reference: 'pi_123',
  driver: 'stripe-payment-element',
  component: 'stripe-payment-element',
  props: {
    available: true,
    publishableKey: 'pk_test_123',
    clientSecret: 'pi_123_secret_456',
    locale: 'auto',
    appearance: {},
    returnUrl: `${SHOP}/checkout/return`,
  },
};

export const redirectSetup: StorefrontPaymentSetup = {
  gateway: 'paypal',
  label: 'PayPal',
  reference: 'PAY-789',
  driver: 'redirect',
  component: 'redirect',
  props: { redirectUrl: 'https://paypal.test/approve/PAY-789' },
};

/** The checkout's URLs. */
export const checkoutUrls: CheckoutFixture['urls'] = {
  checkout: `${SHOP}/checkout`,
  contact: `${SHOP}/checkout/contact`,
  address: `${SHOP}/checkout/address`,
  shippingRate: `${SHOP}/checkout/shipping-rate`,
  shipping: `${SHOP}/checkout/shipping`,
  review: `${SHOP}/checkout/review`,
  gateway: `${SHOP}/checkout/gateway`,
  paymentConfirmed: `${SHOP}/checkout/payment/confirmed`,
  paymentFailed: `${SHOP}/checkout/payment/failed`,
  paymentPayable: `${SHOP}/checkout/payment/payable`,
  place: `${SHOP}/checkout/place`,
  return: `${SHOP}/checkout/return`,
  addressFormat: `${SHOP}/address-format`,
  cart: `${SHOP}/cart`,
  login: 'https://shop.test/login',
  register: 'https://shop.test/register',
};

/** A placed order whose payment isn't finished. */
export const unpaidOrder: StorefrontOrderDetails = {
  id: 42,
  number: 'ORD-1042',
  date: 'December 3, 2026',
  status: { key: 'pending', label: 'Pending payment', color: 'warning', icon: 'clock' },
  email: 'ada@example.test',
  customerNote: null,
  lines: [],
  itemCount: 3,
  downloads: [],
  shippingAddress: null,
  billingAddress: null,
  billingSameAsShipping: true,
  paymentMethod: 'Card',
  totals: {
    ...cartTotals,
    shipping: { state: 'chosen', label: 'Standard', amount: money(500) },
    tax: { amount: money(0), estimated: false, inclusive: false },
    total: money(9950),
    refunded: null,
  },
};

/**
 * The checkout on a step (contact by default), multi-step, for a guest.
 * Pass overrides for any key.
 */
export function checkoutProps(
  step = 'contact',
  overrides: Partial<CheckoutFixture> = {},
): CheckoutFixture {
  const steps = checkoutSteps(step);
  const onOrAfter = (key: string): boolean =>
    steps.findIndex((entry) => entry.key === key) <= steps.findIndex((entry) => entry.current);

  return {
    layout: 'multi_step',
    step,
    progress: steps.find((entry) => entry.current)?.number ?? 1,
    steps,
    status: {
      unavailable: null,
      signInRequired: false,
      needsAccount: false,
      isGuest: true,
      placedOrder: null,
      adjustments: [],
      announcement: null,
    },
    forms: {
      email: onOrAfter('address') ? 'ada@example.test' : '',
      marketingConsent: false,
      shipping: onOrAfter('shipping') ? shopperAddress : { country_code: 'US' },
      billing: { country_code: 'US' },
      billingSameAsShipping: true,
      savedShipping: 'new',
      savedBilling: 'new',
      rate: onOrAfter('review') ? 'standard' : '',
      gateway: '',
      note: '',
      acceptTerms: false,
      createAccount: false,
    },
    address: {
      ships: true,
      savedAddresses: [],
      canSave: false,
      shippingForm: addressForm,
      billingForm: addressForm,
    },
    shipping: {
      rates: onOrAfter('shipping')
        ? [
            {
              id: 'standard',
              label: 'Standard',
              amount: money(500),
              estimate: '3–5 business days',
            },
            { id: 'express', label: 'Express', amount: money(1500), estimate: '1–2 business days' },
            { id: 'pickup', label: 'Local pickup', amount: money(0), estimate: null },
          ]
        : null,
      notice: null,
      chosen: onOrAfter('review')
        ? { id: 'standard', label: 'Standard', amount: 500, currency: 'USD' }
        : null,
    },
    review: {
      termsUrl: `${SHOP}/terms`,
      offersAccount: true,
      noteMaxLength: 500,
      summary: onOrAfter('payment') ? { terms: true, account: false, note: true } : null,
    },
    payment: {
      required: true,
      methods: [
        { key: 'stripe', label: 'Card', description: null, icon: 'credit-card' },
        {
          key: 'paypal',
          label: 'PayPal',
          description: "You'll continue to PayPal to pay, then come back here.",
          icon: 'external-link',
        },
      ],
      setup: null,
      token: onOrAfter('payment') ? 'token-abc' : null,
      confirmed: false,
      stranded: null,
      problem: null,
      gatewayLabel: null,
    },
    placement: null,
    summary: cartSummary(
      onOrAfter('review')
        ? {
            totals: {
              ...cartTotals,
              shipping: { state: 'chosen', label: 'Standard', amount: money(500) },
              tax: { amount: money(0), estimated: false, inclusive: false },
              total: money(9950),
            },
          }
        : {},
    ),
    problems: {},
    errorLabels: {
      email: 'Email',
      rate: 'Shipping option',
      gateway: 'Payment method',
      payment: 'Payment',
      note: 'Order note',
      accept_terms: 'Terms and conditions',
      password: 'Password',
      review: 'Review order',
      'shipping.address1': 'Shipping address: Address',
      'shipping.city': 'Shipping address: City',
    },
    urls: checkoutUrls,
    ...overrides,
  };
}
