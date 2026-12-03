/**
 * Order demo data for the stories and tests: the confirmation, lookup and
 * order pages' props, shaped like the ecommerce-storefront-inertia
 * presenters (`OrderPresenter`, `OrderShowPresenter`).
 */

import type {
  AccountOrderShowProps,
  OrderConfirmationProps,
  OrderLookupProps,
  StorefrontOrderDetails,
  StorefrontOrderLine,
  StorefrontOrderRow,
  StorefrontOrderTotals,
} from '@artisanpack-ui/ecommerce-storefront-core';

import { money } from './cart';
import { placeholderImage } from './catalog';
import { ACCOUNT, SHOP } from './shared';

/** An order line. Pass overrides for any key. */
export function orderLine(overrides: Partial<StorefrontOrderLine> = {}): StorefrontOrderLine {
  const quantity = overrides.quantity ?? 1;
  const unit = overrides.unit ?? money(4800);

  return {
    id: 1,
    name: 'Linen shirt',
    variant: null,
    options: ['Size: M', 'Color: Sand'],
    sku: 'LS-M-SAND',
    quantity,
    unit,
    total: money((unit.amount ?? 0) * quantity),
    free: false,
    productId: 10,
    image: {
      url: placeholderImage('Linen shirt'),
      srcset: null,
      alt: '',
      width: 600,
      height: 600,
    },
    ...overrides,
  };
}

/** An order's totals. Pass overrides for any key. */
export function orderTotals(overrides: Partial<StorefrontOrderTotals> = {}): StorefrontOrderTotals {
  return {
    currency: 'USD',
    subtotal: money(12400),
    discounts: [{ label: 'SPRING10', amount: money(1240), freeShipping: false }],
    discount: money(1240),
    shipping: { state: 'chosen', label: 'Standard', amount: money(600) },
    tax: { amount: money(893), estimated: false, inclusive: false },
    total: money(12653),
    refunded: null,
    ...overrides,
  };
}

/** A placed order's details. Pass overrides for any key. */
export function orderDetails(
  overrides: Partial<StorefrontOrderDetails> = {},
): StorefrontOrderDetails {
  return {
    id: 501,
    number: 'NW-1042',
    date: 'March 4, 2026',
    status: { key: 'processing', label: 'Processing', color: 'info', icon: 'clock' },
    email: 'ada@example.com',
    customerNote: null,
    lines: [
      orderLine({ quantity: 2 }),
      orderLine({
        id: 2,
        name: 'Stoneware mug',
        options: [],
        variant: 'Speckled',
        sku: null,
        unit: money(2800),
        productId: 11,
        image: null,
      }),
    ],
    itemCount: 3,
    downloads: [],
    shippingAddress: {
      lines: ['Ada Lovelace', '12 Analytical Way', 'Portland, OR 97201', 'United States'],
      phone: '+1 503 555 0100',
    },
    billingAddress: null,
    billingSameAsShipping: true,
    paymentMethod: 'Card',
    totals: orderTotals(),
    ...overrides,
  };
}

/** The confirmation page's props. Pass overrides for any key. */
export function confirmationProps(
  overrides: Partial<OrderConfirmationProps> = {},
): OrderConfirmationProps {
  return {
    order: orderDetails(),
    owner: true,
    accountUrl: `${ACCOUNT}/orders/501`,
    downloadsUrl: `${ACCOUNT}/downloads`,
    registerUrl: null,
    lookupUrl: null,
    catalogUrl: SHOP,
    ...overrides,
  };
}

/** A guest's confirmation: account and lookup hints, no account links. */
export function guestConfirmationProps(): OrderConfirmationProps {
  return confirmationProps({
    owner: false,
    accountUrl: null,
    downloadsUrl: null,
    registerUrl: 'https://shop.test/register',
    lookupUrl: `${SHOP}/order-lookup`,
    order: orderDetails({
      downloads: [{ id: 7, name: 'Field guide (PDF)', remaining: 3, expires: 'April 4, 2026' }],
    }),
  });
}

/** The lookup page's props. Pass overrides for any key. */
export function lookupProps(overrides: Partial<OrderLookupProps> = {}): OrderLookupProps {
  return {
    findUrl: `${SHOP}/order-lookup`,
    loginUrl: 'https://shop.test/login',
    failure: null,
    ...overrides,
  };
}

/** One order's page props (the account's). Pass overrides for any key. */
export function orderShowProps(
  overrides: Partial<AccountOrderShowProps> = {},
): AccountOrderShowProps {
  return {
    order: {
      ...orderDetails({ customerNote: 'Please leave it at the side door.' }),
      shipments: [
        {
          id: 31,
          carrier: 'UPS',
          status: 'In transit',
          tracking: '1Z999AA10123456784',
          url: 'https://www.ups.com/track?tracknum=1Z999AA10123456784',
          shipped: 'March 5, 2026',
          steps: [
            { label: 'Placed', date: 'March 4', state: 'complete' },
            { label: 'Shipped', date: 'March 5', state: 'complete' },
            { label: 'In transit', date: 'March 6', state: 'current' },
            { label: 'Delivered', date: null, state: 'upcoming' },
          ],
        },
      ],
      refunds: [],
      notes: [
        {
          id: 3,
          body: 'Your mug was packed separately to keep it safe.',
          date: 'March 5, 2026',
          datetime: '2026-03-05T10:00:00Z',
        },
      ],
    },
    readOnly: false,
    canBuyAgain: true,
    buyAgainUrl: `${ACCOUNT}/orders/501/buy-again`,
    downloadsUrl: `${ACCOUNT}/downloads`,
    ordersUrl: `${ACCOUNT}/orders`,
    lookupUrl: null,
    storeName: 'Northwind Goods',
    ...overrides,
  };
}

/** The guest order view: read-only, back to the lookup. */
export function guestOrderShowProps(): AccountOrderShowProps {
  const props = orderShowProps();

  return {
    ...props,
    order: {
      ...props.order,
      shipments: [],
      notes: [],
      refunds: [{ id: 4, amount: money(2800), date: 'March 8, 2026', pending: true }],
      totals: orderTotals({ refunded: money(2800) }),
    },
    readOnly: true,
    canBuyAgain: false,
    buyAgainUrl: null,
    downloadsUrl: null,
    ordersUrl: null,
    lookupUrl: `${SHOP}/order-lookup`,
  };
}

/** An order as a row. Pass overrides for any key. */
export function orderRow(overrides: Partial<StorefrontOrderRow> = {}): StorefrontOrderRow {
  const id = overrides.id ?? 501;

  return {
    id,
    number: `NW-${1042 + id - 501}`,
    date: 'March 4, 2026',
    status: 'Processing',
    color: 'info',
    total: money(12653),
    items: 3,
    url: `${ACCOUNT}/orders/${id}`,
    ...overrides,
  };
}
