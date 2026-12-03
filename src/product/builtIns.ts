/**
 * Registers the product page's built-in client components: the core
 * purchase forms (`productForms`) and the built-in sections and sold-out
 * notice (`productSections`). The cart's cross-sells are in cart/builtIns.ts.
 *
 * The page wrapper adds them before the first page renders (see
 * src/builtIns.ts); the modules that draw these registries also call
 * {@link registerProductBuiltIns} at load (the product page,
 * {@link StorefrontSections}), for use outside a page.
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
