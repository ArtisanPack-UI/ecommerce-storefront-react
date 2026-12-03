/**
 * Demo data shared by the stories and the tests, shaped like the
 * ecommerce-storefront-inertia DemoStore's props (`Testing\DemoStore`).
 */

import type {
  EcommerceStorefrontSharedProps,
  StorefrontSeo,
  StorefrontToast,
} from '@artisanpack-ui/ecommerce-storefront-core';

export const SHOP = 'https://shop.test/shop';
export const ACCOUNT = 'https://shop.test/account';

export const seo: StorefrontSeo = {
  title: 'Shop',
  description: 'Browse every product at Northwind Goods.',
  canonical: SHOP,
  robots: null,
  image: null,
  type: 'website',
  siteName: 'Northwind Goods',
  openGraph: true,
  schemas: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Northwind Goods' }],
};

/**
 * The `ecommerceStorefront` shared prop: a signed-in shopper, two currencies,
 * an empty cart. Pass overrides for any key.
 */
export function sharedProps(
  overrides: Partial<EcommerceStorefrontSharedProps> = {},
): EcommerceStorefrontSharedProps {
  return {
    locale: 'en',
    direction: 'ltr',
    routes: {
      storefront: { namePrefix: 'artisanpack.ecommerce.storefront.', base: SHOP },
      account: { namePrefix: 'artisanpack.ecommerce.account.', base: ACCOUNT },
    },
    toasts: [],
    seo,
    store: { name: 'Northwind Goods', mark: 'NG', url: SHOP, tagline: 'Goods for slow mornings.' },
    navigation: [
      { label: 'Shop all', url: SHOP, current: true },
      { label: 'Clothing', url: `${SHOP}/category/clothing`, current: false },
      { label: 'Home', url: `${SHOP}/category/home`, current: false },
    ],
    footer: [
      {
        key: 'shop',
        title: 'Shop',
        links: [
          { label: 'All products', url: SHOP },
          { label: 'Clothing', url: `${SHOP}/category/clothing` },
        ],
      },
      {
        key: 'help',
        title: 'Help',
        links: [{ label: 'Find an order', url: `${SHOP}/order-lookup` }],
      },
      {
        key: 'account',
        title: 'Account',
        links: [
          { label: 'Account', url: ACCOUNT },
          { label: 'Orders', url: `${ACCOUNT}/orders` },
        ],
      },
    ],
    headerActions: [
      { key: 'currency', component: 'currency' },
      { key: 'account', component: 'account' },
      { key: 'cart', component: 'cart' },
    ],
    account: { url: ACCOUNT, label: 'Account', signedIn: true },
    auth: {
      login: 'https://shop.test/login',
      register: 'https://shop.test/register',
      logout: 'https://shop.test/logout',
      profile: null,
      password: null,
    },
    search: { url: `${SHOP}/search`, shortcut: true },
    cart: { url: `${SHOP}/cart`, count: 0, open: false },
    cartMerge: null,
    currency: {
      current: 'USD',
      show: true,
      items: [
        { type: 'radio', value: 'USD', label: 'US Dollar', shortcut: 'USD', checked: true },
        { type: 'radio', value: 'EUR', label: 'Euro', shortcut: 'EUR', checked: false },
      ],
      url: '/shop/currency',
    },
    ...overrides,
  };
}

export const toasts: Record<'success' | 'removed' | 'warning', StorefrontToast> = {
  success: { title: 'Address saved', description: null, color: 'success' },
  removed: {
    title: 'Linen shirt was removed from your cart.',
    description: null,
    color: 'success',
    variant: 'inverse',
    id: 'cart-line-removed',
    icon: 'trash',
    action: { label: 'Undo', url: '/shop/cart/undo', method: 'post' },
  },
  warning: {
    title: 'Slow down',
    description: 'Too many attempts. Try again in 30 seconds.',
    color: 'warning',
  },
};

/** The props every storefront page gets, around a page's own props. */
export function pageProps<T extends Record<string, unknown>>(
  props: T = {} as T,
  shared: Partial<EcommerceStorefrontSharedProps> = {},
): T & { ecommerceStorefront: EcommerceStorefrontSharedProps; errors: Record<string, string> } {
  return { errors: {}, ecommerceStorefront: sharedProps(shared), ...props };
}
