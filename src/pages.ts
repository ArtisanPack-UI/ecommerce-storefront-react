/**
 * The storefront's pages, by page path.
 *
 * Each key is a page name without the `EcommerceStorefront/` prefix, and
 * each page module default-exports its component. Pages load on demand,
 * so a host only downloads the screens a shopper visits.
 *
 * @since 1.0.0
 */

import type { PageLoader } from '@artisanpack-ui/ecommerce-storefront-core';

import type { StorefrontPageComponent } from './page';

/**
 * Every page this package draws.
 *
 * @since 1.0.0
 */
export const PAGES: Record<string, PageLoader<StorefrontPageComponent>> = {
  'Catalog/Index': () => import('./pages/Catalog/Index'),
  'Catalog/CategoryShow': () => import('./pages/Catalog/CategoryShow'),
  'Catalog/TagShow': () => import('./pages/Catalog/TagShow'),
  'Search/Index': () => import('./pages/Search/Index'),
  'Product/Show': () => import('./pages/Product/Show'),
  'Cart/Index': () => import('./pages/Cart/Index'),
  // Checkout (#6)
  'Checkout/Index': () => import('./pages/Checkout/Index'),
  // Orders and account (#7, #8)
  'Order/Confirmation': () => import('./pages/Order/Confirmation'),
  'Order/Lookup': () => import('./pages/Order/Lookup'),
  'Account/OrderShow': () => import('./pages/Account/OrderShow'),
  'Account/Dashboard': () => import('./pages/Account/Dashboard'),
  'Account/Orders': () => import('./pages/Account/Orders'),
  'Account/Addresses': () => import('./pages/Account/Addresses'),
  'Account/Downloads': () => import('./pages/Account/Downloads'),
  'Account/Profile': () => import('./pages/Account/Profile'),
  'Account/Claim': () => import('./pages/Account/Claim'),
};
