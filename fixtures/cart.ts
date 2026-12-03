/**
 * Cart demo data for the stories and tests: the cart page's props, the cart
 * drawer's shared prop and the cart merge prompt, shaped like the
 * ecommerce-storefront-inertia presenters (`CartPagePresenter`,
 * `CartDrawerPresenter`, `CartMergePresenter`).
 */

import type {
  CartIndexProps,
  StorefrontCartDrawer,
  StorefrontCartFeedback,
  StorefrontCartLine,
  StorefrontCartMerge,
  StorefrontCartSummary,
  StorefrontCartTotals,
  StorefrontMoney,
  StorefrontShippingRate,
} from '@artisanpack-ui/ecommerce-storefront-core';

import { placeholderImage } from './catalog';
import { SHOP } from './shared';

/** An amount in USD cents, formatted the way the presenters send it. */
export function money(amount: number, currency = 'USD'): StorefrontMoney {
  const magnitude = `$${(Math.abs(amount) / 100).toFixed(2)}`;

  return {
    amount,
    currency,
    formatted: amount < 0 ? `−${magnitude}` : magnitude,
    magnitude,
    negative: amount < 0,
    equivalent: null,
  };
}

/** A cart line. Pass overrides for any key. */
export function cartLine(overrides: Partial<StorefrontCartLine> = {}): StorefrontCartLine {
  const quantity = overrides.quantity ?? 1;
  const unit = overrides.unit ?? money(4800);

  return {
    id: 1,
    name: 'Linen shirt',
    url: `${SHOP}/products/linen-shirt`,
    image: { url: placeholderImage('Linen shirt'), srcset: null, alt: 'Linen shirt' },
    options: ['Size: M', 'Colour: Sand'],
    quantity,
    maxQuantity: 99,
    unit,
    total: money((unit.amount ?? 0) * quantity),
    free: false,
    unsellable: null,
    short: false,
    ...overrides,
  };
}

export const cartLines: StorefrontCartLine[] = [
  cartLine({ quantity: 2 }),
  cartLine({
    id: 2,
    name: 'Enamel mug',
    url: `${SHOP}/products/enamel-mug`,
    image: { url: placeholderImage('Enamel mug', 30), srcset: null, alt: 'Enamel mug' },
    options: [],
    unit: money(900),
  }),
  cartLine({
    id: 3,
    name: 'Tea towel',
    url: null,
    image: null,
    options: [],
    unit: money(0),
    total: money(0),
    free: true,
  }),
];

export const cartTotals: StorefrontCartTotals = {
  currency: 'USD',
  subtotal: money(10500),
  discounts: [{ label: 'SPRING10', amount: money(1050), freeShipping: false }],
  discount: money(1050),
  shipping: { state: 'checkout', label: null, amount: money(0) },
  tax: { amount: money(0), estimated: true, inclusive: false },
  total: money(9450),
};

/** A cart summary: the three lines above unless overridden. */
export function cartSummary(overrides: Partial<StorefrontCartSummary> = {}): StorefrontCartSummary {
  return {
    lines: cartLines,
    count: 3,
    totals: cartTotals,
    coupon: 'SPRING10',
    requiresShipping: true,
    checkoutBlocked: null,
    ...overrides,
  };
}

export const emptyCartSummary: StorefrontCartSummary = {
  lines: [],
  count: 0,
  totals: null,
  coupon: null,
  requiresShipping: false,
  checkoutBlocked: null,
};

export const noFeedback: StorefrontCartFeedback = {
  announcement: null,
  removedLine: null,
  restoredLineId: null,
};

/** The `ecommerceStorefrontCart` shared prop. */
export function cartDrawer(overrides: Partial<StorefrontCartDrawer> = {}): StorefrontCartDrawer {
  return {
    ...cartSummary(),
    freeShipping: { unlocked: false, remaining: '$45.00', percent: 70 },
    urls: { cart: `${SHOP}/cart`, checkout: `${SHOP}/checkout`, catalog: SHOP },
    feedback: noFeedback,
    ...overrides,
  };
}

export const countries = [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB', label: 'United Kingdom' },
];

/** The cart page's props. */
export function cartPageProps(overrides: Partial<CartIndexProps> = {}): CartIndexProps {
  return {
    cart: cartSummary(),
    showTitle: true,
    showCoupon: true,
    estimate: {
      country: 'US',
      region: '',
      postcode: '',
      selectedRate: null,
      format: {
        country: 'US',
        regions: [
          { value: 'CA', label: 'California' },
          { value: 'NY', label: 'New York' },
        ],
        regionLabel: 'State',
        postcodeLabel: 'ZIP code',
        postcodeRequired: true,
        postcodeHint: null,
      },
    },
    countries,
    urls: { catalog: SHOP, checkout: `${SHOP}/checkout` },
    sections: [],
    feedback: noFeedback,
    ...overrides,
  };
}

export const shippingRates: StorefrontShippingRate[] = [
  { id: 'standard', label: 'Standard', amount: money(500) },
  { id: 'express', label: 'Express', amount: money(1500) },
];

export const cartMerge: StorefrontCartMerge = {
  guestCurrency: 'EUR',
  accountCurrency: 'USD',
  url: '/shop/cart/merge',
  choices: [
    { value: 'cancel_merge', label: "Don't merge", variant: 'ghost' },
    { value: 'switch_to_account_currency', label: 'Switch to USD', variant: 'outline' },
    { value: 'keep_guest_currency', label: 'Keep EUR', variant: 'solid' },
  ],
};
