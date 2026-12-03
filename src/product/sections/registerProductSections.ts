/**
 * The built-in product sections and notices (`productSections`). The cart's
 * cross-sells (`cartSections` `related-products`) register from
 * `cart/builtIns.ts`, so they exist when the cart is the first page.
 *
 * @since 1.0.0
 */

import type { ReactStorefrontRegistries } from '../../registries';
import { RecentlyViewed } from './RecentlyViewed';
import { RelatedProducts } from './RelatedProducts';
import { Reviews } from './Reviews';
import { SoldOutNotice } from './SoldOutNotice';

/**
 * Registers `reviews`, `related-products`, `recently-viewed` and `sold-out`
 * in `productSections`.
 *
 * @since 1.0.0
 *
 * @param registries - The client registries.
 */
export function registerProductSections(registries: ReactStorefrontRegistries): void {
  registries.productSections.register('reviews', Reviews, { position: 10 });
  registries.productSections.register('related-products', RelatedProducts, { position: 20 });
  registries.productSections.register('recently-viewed', RecentlyViewed, { position: 30 });
  registries.productSections.register('sold-out', SoldOutNotice, { position: 40 });
}
