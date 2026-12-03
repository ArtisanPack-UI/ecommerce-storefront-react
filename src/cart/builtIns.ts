/**
 * The cart's built-in section: the related-products row as the cart's
 * cross-sells (`cartSections` `related-products`).
 *
 * The page wrapper adds it before the first page renders (see
 * src/builtIns.ts); {@link Cart} also calls {@link registerCartBuiltIns} at
 * load, for a cart drawn outside a page (the Cart Contents block).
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
