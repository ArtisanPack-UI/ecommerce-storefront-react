/**
 * `ec-product-grid`: a fixed grid of products, without filters or paging.
 *
 * Mirrors ecommerce-storefront-livewire's `Catalog/ProductGrid` (the product
 * grid block): the optional heading, then the product cards laid out by
 * `data-columns`. With no products it draws only its wrapper.
 *
 * @since 1.0.0
 */

import { __, type StorefrontProductGrid } from '@artisanpack-ui/ecommerce-storefront-core';
import { useId, type ReactElement } from 'react';

import { ProductCard } from '../components/ProductCard';
import { useQuickAdd } from './useQuickAdd';

/**
 * Props for {@link ProductGrid}.
 *
 * @since 1.0.0
 */
export interface ProductGridProps {
  grid: StorefrontProductGrid;
  /** What the grid shows (`featured`, `category`, …), for `data-product-grid`. */
  source?: string;
  /** The heading's id. Generated when omitted. */
  headingId?: string;
}

/**
 * A product grid.
 *
 * @since 1.0.0
 *
 * @param props - The grid.
 * @returns The grid.
 */
export function ProductGrid({ grid, source = '', headingId }: ProductGridProps): ReactElement {
  const generatedId = useId();
  const titleId =
    headingId ?? `ecommerce-product-grid-${generatedId.replace(/[^A-Za-z0-9_-]/g, '')}`;
  const quickAdd = useQuickAdd(grid.showAddToCart ? grid.addToCartUrl : null);
  const headingLevel = null !== grid.heading ? 3 : 2;

  return (
    <div data-product-grid={source}>
      {grid.products.length > 0 ? (
        <section
          className="ec-product-grid"
          aria-labelledby={null !== grid.heading ? titleId : undefined}
          aria-label={null === grid.heading ? __('Products') : undefined}
        >
          {null !== grid.heading ? (
            <h2 id={titleId} className="ec-product-grid__title">
              {grid.heading}
            </h2>
          ) : null}

          <ul
            role="list"
            className="ec-product-grid__list"
            data-columns={grid.columns}
            data-product-grid-list=""
          >
            {grid.products.map((product) => (
              <li key={product.id} className="ec-product-grid__item">
                <ProductCard
                  card={{ ...product, headingLevel }}
                  showPrice={grid.showPrice}
                  showRating={grid.showRating}
                  onQuickAdd={quickAdd.add}
                  quickAddPending={quickAdd.pending === product.id}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
