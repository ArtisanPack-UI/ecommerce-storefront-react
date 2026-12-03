/**
 * Registers the product page's built-in client components: the core
 * purchase forms (`productForms`), the built-in sections and sold-out
 * notice (`productSections`), and the related-products row as the cart's
 * cross-sells (`cartSections`).
 *
 * The package is `sideEffects: false`, so a bare import would be dropped:
 * the modules that draw these registries call {@link registerProductBuiltIns}
 * at load (the product page, {@link StorefrontSections}).
 *
 * @since 1.0.0
 */

import { addBuiltInRegistration } from '../registries';
import { registerProductForms } from './forms/registerProductForms';
import { registerProductSections } from './sections/registerProductSections';

let registered = false;

/**
 * Adds the built-in registrations once.
 *
 * @since 1.0.0
 */
export function registerProductBuiltIns(): void {
  if (registered) {
    return;
  }

  registered = true;
  addBuiltInRegistration((registries) => {
    registerProductForms(registries);
    registerProductSections(registries);
  });
}
