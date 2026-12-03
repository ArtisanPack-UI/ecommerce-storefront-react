/**
 * The built-in product sections and notices (`productSections`), and the
 * cart's built-in section (`cartSections`): the related-products row draws
 * the cart's cross-sells too.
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
 * in `productSections`, and `related-products` in `cartSections`.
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
  registries.cartSections.register('related-products', RelatedProducts, { position: 10 });
}
