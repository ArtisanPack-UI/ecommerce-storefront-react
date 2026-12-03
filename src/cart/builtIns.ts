/**
 * The cart's built-in section: the related-products row as the cart's
 * cross-sells (`cartSections` `related-products`).
 *
 * Registered by the cart itself rather than with the product page's
 * built-ins: pages load on demand, and a shopper may reach the cart before
 * any product page. The package is `sideEffects: false`, so {@link Cart}
 * calls {@link registerCartBuiltIns} at load.
 *
 * @since 1.0.0
 */

import { RelatedProducts } from '../product/sections/RelatedProducts';
import { addBuiltInRegistration } from '../registries';

let registered = false;

/**
 * Adds the cart's built-in registrations once.
 *
 * @since 1.0.0
 */
export function registerCartBuiltIns(): void {
  if (registered) {
    return;
  }

  registered = true;
  addBuiltInRegistration((registries) => {
    registries.cartSections.register('related-products', RelatedProducts, { position: 10 });
  });
}
