/**
 * Draws a page's sections from a client registry: the product page's
 * sections (`productSections`) and the cart's (`cartSections`).
 *
 * Each section is `{ key, component, props }`; the component registered
 * under `component` gets the section's props and `sectionKey`, plus any
 * `extra` props the page adds. A section whose component isn't registered
 * draws nothing.
 *
 * @since 1.0.0
 */

import type { StorefrontProductSection } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { getRegistries, type ReactStorefrontRegistries } from '../registries';
import { registerProductBuiltIns } from './builtIns';

registerProductBuiltIns();

/**
 * Props for {@link StorefrontSections}.
 *
 * @since 1.0.0
 */
export interface StorefrontSectionsProps {
  /** The sections, in order. */
  sections: StorefrontProductSection[];
  /** Which registry draws them. */
  registry: keyof Pick<ReactStorefrontRegistries, 'productSections' | 'cartSections'>;
  /** The wrapper's class (`ec-product__section`) and data attribute name. */
  className?: string;
  /** The data attribute naming each wrapper's key, such as `data-product-section`. */
  keyAttribute?: string;
  /** Props every section gets as well. */
  extra?: Record<string, unknown>;
}

/**
 * The sections.
 *
 * @since 1.0.0
 *
 * @param props - The sections and their registry.
 * @returns One wrapper per drawn section.
 */
export function StorefrontSections({
  sections,
  registry,
  className = 'ec-product__section',
  keyAttribute = 'data-product-section',
  extra = {},
}: StorefrontSectionsProps): ReactElement {
  const entries = getRegistries()[registry];

  return (
    <>
      {sections.map((section) => {
        const entry = entries.get(section.component);

        if (undefined === entry) {
          return null;
        }

        const Section = entry.component;

        return (
          <div key={section.key} className={className} {...{ [keyAttribute]: section.key }}>
            <Section {...extra} {...section.props} sectionKey={section.key} />
          </div>
        );
      })}
    </>
  );
}
