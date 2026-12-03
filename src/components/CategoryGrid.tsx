/**
 * `ec-category-grid`: category tiles with images and product counts.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-category-grid>`.
 * Draws nothing without tiles.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type StorefrontCategoryGrid,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon } from '@artisanpack-ui/react';
import { useId, type ReactElement } from 'react';

import { cx } from '../internal/classes';

/**
 * Props for {@link CategoryGrid}.
 *
 * @since 1.0.0
 */
export interface CategoryGridProps {
  /** The grid, as the presenter sends it. */
  grid: StorefrontCategoryGrid;
  className?: string;
}

/**
 * A grid of category tiles.
 *
 * @since 1.0.0
 *
 * @param props - The grid.
 * @returns The grid, or nothing without tiles.
 */
export function CategoryGrid({ grid, className }: CategoryGridProps): ReactElement | null {
  const headingId = `ec-category-grid-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;

  if (0 === grid.tiles.length) {
    return null;
  }

  const columns = Math.max(1, grid.columns);

  return (
    <section
      className={cx('ec-category-grid', className)}
      aria-labelledby={null !== grid.heading ? headingId : undefined}
      aria-label={null === grid.heading ? __('Categories') : undefined}
      data-category-grid=""
    >
      {null !== grid.heading ? (
        <h2 id={headingId} className="ec-category-grid__title">
          {grid.heading}
        </h2>
      ) : null}

      <ul role="list" className="ec-category-grid__list" data-columns={columns}>
        {grid.tiles.map((tile) => (
          <li key={tile.id} className="ec-category-grid__item" data-category-tile={tile.id}>
            <article
              className="apui-card ec-category-tile"
              data-surface="default"
              data-interactive={null !== tile.url ? '' : undefined}
            >
              {grid.showImages ? (
                <div
                  className="ec-category-tile__media"
                  data-scope="card"
                  data-part="media"
                  aria-hidden="true"
                >
                  {null !== tile.image ? (
                    <img
                      src={tile.image.url}
                      srcSet={tile.image.srcset ?? undefined}
                      sizes={
                        null !== tile.image.srcset
                          ? `(min-width: 1024px) ${Math.ceil(100 / columns)}vw, (min-width: 640px) 33vw, 50vw`
                          : undefined
                      }
                      width={tile.image.width ?? 800}
                      height={tile.image.height ?? 600}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <Icon name="layout-grid" className="ec-category-tile__placeholder" />
                  )}
                </div>
              ) : null}

              <div className="ec-category-tile__body">
                <div className="ec-category-tile__text">
                  <h3 className="ec-category-tile__name">
                    {null !== tile.url ? <a href={tile.url}>{tile.name}</a> : tile.name}
                  </h3>
                  {grid.showCounts ? (
                    <p className="ec-category-tile__count" data-category-count="">
                      {trans_choice(':count product|:count products', tile.count, {
                        count: tile.count,
                      })}
                    </p>
                  ) : null}
                </div>
                {null !== tile.url ? (
                  <Icon name="arrow-right" className="ec-category-tile__arrow" />
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
