/**
 * The core purchase forms, registered in the `productForms` registry under
 * the product type keys the server's `ProductFormRegistry` uses.
 *
 * @since 1.0.0
 */

import type { ReactStorefrontRegistries } from '../../registries';
import { BundledForm } from './BundledForm';
import { DigitalForm } from './DigitalForm';
import { GroupedForm } from './GroupedForm';
import { OptionsForm } from './OptionsForm';
import { SimpleForm } from './SimpleForm';
import { VariableForm } from './VariableForm';

/**
 * The core forms by key.
 *
 * @since 1.0.0
 */
export const CORE_PRODUCT_FORMS = {
  simple: SimpleForm,
  variable: VariableForm,
  grouped: GroupedForm,
  bundled: BundledForm,
  digital: DigitalForm,
  options: OptionsForm,
} as const;

/**
 * Registers the core purchase forms (positions 10, 20, …).
 *
 * @since 1.0.0
 *
 * @param registries - The client registries.
 */
export function registerProductForms(registries: ReactStorefrontRegistries): void {
  Object.entries(CORE_PRODUCT_FORMS).forEach(([key, component], index) => {
    registries.productForms.register(key, component, { position: (index + 1) * 10 });
  });
}
