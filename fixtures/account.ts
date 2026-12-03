/**
 * Account demo data for the stories and tests: the account shell and each
 * account page's props, shaped like the ecommerce-storefront-inertia
 * controllers and `AccountShellPresenter`.
 */

import type {
  AccountAddressesProps,
  AccountClaimProps,
  AccountDashboardProps,
  AccountDownloadsProps,
  AccountOrdersProps,
  AccountProfileProps,
  StorefrontAccountAddress,
  StorefrontAccountAddressForm,
  StorefrontAccountShell,
} from '@artisanpack-ui/ecommerce-storefront-core';

import { addressForm } from './catalog';
import { orderRow } from './order';
import { ACCOUNT, SHOP } from './shared';

const ENTRIES = [
  ['dashboard', 'Dashboard', '', 'layout-grid'],
  ['orders.index', 'Orders', '/orders', 'package'],
  ['addresses', 'Addresses', '/addresses', 'map-pin'],
  ['downloads', 'Downloads', '/downloads', 'download'],
  ['profile', 'Profile', '/profile', 'user'],
  ['claim', 'Claim an order', '/claim', 'tag'],
] as const;

/** The account shell, with `active` the current entry's key. */
export function accountShell(
  active = 'dashboard',
  overrides: Partial<StorefrontAccountShell> = {},
): StorefrontAccountShell {
  return {
    title: 'Welcome back, Ada.',
    shopper: { name: 'Ada Lovelace', email: 'ada@example.com', initials: 'AL' },
    entries: ENTRIES.map(([key, label, path, icon]) => ({
      key,
      label,
      url: `${ACCOUNT}${path}`,
      icon,
      active: key === active,
    })),
    signOutUrl: 'https://shop.test/logout',
    ...overrides,
  };
}

/** The dashboard's props. Pass overrides for any key. */
export function dashboardProps(
  overrides: Partial<AccountDashboardProps> = {},
): AccountDashboardProps {
  return {
    shell: accountShell('dashboard'),
    name: 'Ada',
    orders: [
      orderRow(),
      orderRow({ id: 498, status: 'Completed', color: 'success', items: 1 }),
      orderRow({ id: 470, status: 'Cancelled', color: 'neutral', items: 2 }),
    ],
    shippingAddress: {
      lines: ['Ada Lovelace', '12 Analytical Way', 'Portland, OR 97201', 'United States'],
      phone: null,
    },
    billingAddress: {
      lines: ['Ada Lovelace', '12 Analytical Way', 'Portland, OR 97201', 'United States'],
      phone: null,
    },
    billingSame: true,
    downloads: 2,
    failed: false,
    claimable: 0,
    claimUrl: `${ACCOUNT}/claim`,
    ordersUrl: `${ACCOUNT}/orders`,
    addressesUrl: `${ACCOUNT}/addresses`,
    downloadsUrl: `${ACCOUNT}/downloads`,
    catalogUrl: SHOP,
    profileUrl: 'https://shop.test/settings/profile',
    passwordUrl: 'https://shop.test/settings/password',
    ...overrides,
  };
}

/** A new account's dashboard: nothing yet. */
export function emptyDashboardProps(): AccountDashboardProps {
  return dashboardProps({
    orders: [],
    shippingAddress: null,
    billingAddress: null,
    billingSame: false,
    downloads: 0,
    claimable: 2,
  });
}

/** The order history's props. Pass overrides for any key. */
export function ordersProps(overrides: Partial<AccountOrdersProps> = {}): AccountOrdersProps {
  const orders = Array.from({ length: 10 }, (_, index) =>
    orderRow({
      id: 501 - index,
      ...(index % 3 === 1 ? { status: 'Completed', color: 'success' as const } : {}),
    }),
  );

  return {
    shell: accountShell('orders.index', { title: 'Orders' }),
    orders,
    pagination: {
      currentPage: 1,
      lastPage: 2,
      perPage: 10,
      total: 14,
      from: 1,
      to: 10,
      prevUrl: null,
      nextUrl: `${ACCOUNT}/orders?page=2`,
    },
    status: '',
    filters: [
      { value: '', label: 'All orders' },
      { value: 'open', label: 'Open' },
      { value: 'completed', label: 'Completed' },
      { value: 'cancelled', label: 'Cancelled or refunded' },
    ],
    failed: false,
    catalogUrl: SHOP,
    ...overrides,
  };
}

/** An address book form's values. Pass overrides for any key. */
export function accountAddressForm(
  overrides: Partial<StorefrontAccountAddressForm> = {},
): StorefrontAccountAddressForm {
  return {
    label: '',
    first_name: '',
    last_name: '',
    company: '',
    phone: '',
    address1: '',
    address2: '',
    city: '',
    region: '',
    region_code: '',
    postal_code: '',
    country_code: 'US',
    is_default_shipping: false,
    is_default_billing: false,
    ...overrides,
  };
}

/** A saved address. Pass overrides for any key. */
export function accountAddress(
  overrides: Partial<StorefrontAccountAddress> = {},
): StorefrontAccountAddress {
  const id = overrides.id ?? 1;

  return {
    id,
    label: 'Home',
    address: {
      lines: ['Ada Lovelace', '12 Analytical Way', 'Portland, OR 97201', 'United States'],
      phone: '+1 503 555 0100',
    },
    summary: '12 Analytical Way, Portland',
    defaultShipping: true,
    defaultBilling: true,
    form: accountAddressForm({
      label: 'Home',
      first_name: 'Ada',
      last_name: 'Lovelace',
      address1: '12 Analytical Way',
      city: 'Portland',
      region_code: 'OR',
      postal_code: '97201',
      is_default_shipping: true,
      is_default_billing: true,
    }),
    updateUrl: `${ACCOUNT}/addresses/${id}`,
    deleteUrl: `${ACCOUNT}/addresses/${id}`,
    defaultUrl: `${ACCOUNT}/addresses/${id}/default`,
    ...overrides,
  };
}

/** The address book's props. Pass overrides for any key. */
export function addressesProps(
  overrides: Partial<AccountAddressesProps> = {},
): AccountAddressesProps {
  return {
    shell: accountShell('addresses', { title: 'Saved addresses' }),
    addresses: [
      accountAddress(),
      accountAddress({
        id: 2,
        label: 'Work',
        summary: '400 Difference Engine Rd, Seattle',
        address: {
          lines: ['Ada Lovelace', '400 Difference Engine Rd', 'Seattle, WA 98101', 'United States'],
          phone: null,
        },
        defaultShipping: false,
        defaultBilling: false,
      }),
    ],
    failed: false,
    blankForm: accountAddressForm(),
    form: addressForm,
    labelMax: 50,
    storeUrl: `${ACCOUNT}/addresses`,
    ...overrides,
  };
}

/** The downloads page's props. Pass overrides for any key. */
export function downloadsProps(
  overrides: Partial<AccountDownloadsProps> = {},
): AccountDownloadsProps {
  return {
    shell: accountShell('downloads', { title: 'Downloads' }),
    downloads: {
      items: [
        {
          id: 11,
          product: 'Field guide',
          file: 'Field guide (PDF)',
          version: '2.1',
          order: 'NW-1042',
          remaining: 3,
          expires: 'April 4, 2026',
          state: 'available',
          streaming: false,
          url: `${ACCOUNT}/downloads/11?signature=abc`,
          linkUrl: `${ACCOUNT}/downloads/11/link`,
        },
        {
          id: 12,
          product: 'Morning ritual',
          file: 'Morning ritual',
          version: null,
          order: 'NW-1042',
          remaining: null,
          expires: null,
          state: 'available',
          streaming: true,
          url: `${ACCOUNT}/downloads/12/stream?signature=abc`,
          linkUrl: `${ACCOUNT}/downloads/12/link`,
        },
        {
          id: 13,
          product: 'Pattern pack',
          file: 'Pattern pack',
          version: '1.0',
          order: 'NW-998',
          remaining: 0,
          expires: 'January 2, 2026',
          state: 'expired',
          streaming: false,
          url: null,
          linkUrl: null,
        },
        {
          id: 14,
          product: 'Recipe cards',
          file: 'Recipe cards',
          version: null,
          order: 'NW-990',
          remaining: 0,
          expires: null,
          state: 'exhausted',
          streaming: false,
          url: null,
          linkUrl: null,
        },
      ],
      pagination: null,
    },
    licenses: {
      items: [
        {
          id: 21,
          product: 'Planner app',
          variant: 'Team',
          key: 'NWG-4F2A-99C1-77BE',
          activations: 2,
          limit: 5,
          expires: 'March 4, 2027',
          state: 'active',
        },
        {
          id: 22,
          product: 'Planner app',
          variant: null,
          key: 'NWG-0000-1111-2222',
          activations: 1,
          limit: null,
          expires: 'January 1, 2026',
          state: 'expired',
        },
        {
          id: 23,
          product: 'Font license',
          variant: null,
          key: 'NWG-REVOKED',
          activations: 0,
          limit: 1,
          expires: null,
          state: 'revoked',
        },
      ],
      pagination: null,
    },
    failed: false,
    catalogUrl: SHOP,
    ...overrides,
  };
}

/** The profile page's props. Pass overrides for any key. */
export function profileProps(overrides: Partial<AccountProfileProps> = {}): AccountProfileProps {
  return {
    shell: accountShell('profile', { title: 'Profile' }),
    profile: { first_name: 'Ada', last_name: 'Lovelace', phone: '', accepts_marketing: false },
    preferences: { mail: { orders: true, marketing: false, reviews: true } },
    email: 'ada@example.com',
    consented: false,
    channels: { mail: 'Email' },
    categories: {
      orders: { label: 'Orders and account', description: 'Always sent.', locked: true },
      marketing: {
        label: 'News and offers',
        description: 'Sales and new products.',
        locked: false,
      },
      reviews: { label: 'Review reminders', description: 'A nudge after delivery.', locked: false },
    },
    profileUrl: 'https://shop.test/settings/profile',
    passwordUrl: 'https://shop.test/settings/password',
    updateUrl: `${ACCOUNT}/profile`,
    preferencesUrl: `${ACCOUNT}/profile/preferences`,
    ...overrides,
  };
}

/** The claim page's props. Pass overrides for any key. */
export function claimProps(overrides: Partial<AccountClaimProps> = {}): AccountClaimProps {
  return {
    shell: accountShell('claim', { title: 'Claim orders' }),
    claimUrl: `${ACCOUNT}/claim`,
    ordersUrl: `${ACCOUNT}/orders`,
    claimed: null,
    failure: null,
    ...overrides,
  };
}
