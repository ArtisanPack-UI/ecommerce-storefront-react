/**
 * The recently viewed row.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/recently-viewed`
 * and its placeholder: small cards (a thumbnail, the name and the price) for
 * the products the shopper looked at last, filled by the recently-viewed
 * satellite through the JSON `recently-viewed` route.
 *
 * Give it the row (`data`, as the Recently Viewed block's props carry it),
 * or the route to load it from; the placeholder shows while it loads.
 *
 * @since 1.0.0
 */

import { __, type StorefrontRecentlyViewed } from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon, Skeleton as Bone } from '@artisanpack-ui/react';
import { useEffect, useId, useState, type ReactElement } from 'react';

import { Price } from '../../components/Price';
import { useStorefront } from '../../useStorefront';
import { requestJson } from '../support';

/**
 * Props for {@link RecentlyViewed}.
 *
 * @since 1.0.0
 */
export interface RecentlyViewedProps {
  /** The row, already loaded. */
  data?: StorefrontRecentlyViewed | null;
  /** The `recently-viewed` route; defaults to the storefront's. */
  url?: string | null;
  /** The product being viewed, left out of the row. */
  productId?: number | null;
  /** How many products (and placeholder cards). */
  limit?: number | null;
  /** Columns. */
  columns?: number | null;
  /** A heading in place of "Recently viewed". */
  heading?: string | null;
  /**
   * With `data`, load the row again from the route and show it in place of
   * `data` (the Recently Viewed block: its props were built when the page
   * was, and a page restored from history would show a stale row).
   */
  refresh?: boolean;
}

/**
 * The recently viewed row.
 *
 * @since 1.0.0
 *
 * @param props - The row, or where to load it.
 * @returns The row, its placeholder, or its empty root.
 */
export function RecentlyViewed({
  data = null,
  url = null,
  productId = null,
  limit = null,
  columns = null,
  heading = null,
  refresh = false,
}: RecentlyViewedProps): ReactElement {
  const { routes } = useStorefront();
  const route =
    url ??
    (null === routes.storefront.base
      ? null
      : `${routes.storefront.base.replace(/\/$/, '')}/recently-viewed`);
  const target =
    (null === data || refresh) && null !== route
      ? recentlyViewedUrl(route, { product: productId, limit, columns, heading })
      : null;
  const [fetched, setFetched] = useState<{
    url: string;
    row: StorefrontRecentlyViewed | null;
  } | null>(null);

  useEffect(() => {
    if (null === target) {
      return;
    }

    const controller = new AbortController();

    void requestJson<StorefrontRecentlyViewed>(target, undefined, controller.signal).then(
      (answer) => {
        if (!controller.signal.aborted) {
          setFetched({ url: target, row: answer });
        }
      },
    );

    return () => controller.abort();
  }, [target]);

  const loaded: StorefrontRecentlyViewed | null | undefined =
    null !== data
      ? null !== target && fetched?.url === target && null !== fetched.row
        ? fetched.row
        : data
      : null === target
        ? null
        : fetched?.url === target
          ? fetched.row
          : undefined;

  if (undefined === loaded) {
    return (
      <RecentlyViewedPlaceholder
        title={null !== heading && '' !== heading.trim() ? heading : __('Recently viewed')}
        count={limit ?? 4}
        columns={columns ?? 4}
      />
    );
  }

  return <RecentlyViewedRow row={loaded} />;
}

/**
 * The `recently-viewed` route with its query string.
 *
 * @param route - The route's URL.
 * @param query - The product, limit, columns and heading; empty values are left out.
 * @returns The URL.
 */
function recentlyViewedUrl(route: string, query: Record<string, string | number | null>): string {
  const base = 'undefined' !== typeof window ? window.location.origin : 'http://localhost';
  const target = new URL(route, base);

  for (const [key, value] of Object.entries(query)) {
    if (null !== value && '' !== value) {
      target.searchParams.set(key, String(value));
    }
  }

  return target.toString();
}

/**
 * The loaded row.
 *
 * @param props - The row, or null for none.
 * @returns The row's root, with the section when there are products.
 */
function RecentlyViewedRow({ row }: { row: StorefrontRecentlyViewed | null }): ReactElement {
  const headingId = `ec-recently-viewed-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;

  return (
    <div data-recently-viewed="">
      {null !== row && row.products.length > 0 ? (
        <section className="ec-recent" aria-labelledby={headingId}>
          <h2 id={headingId} className="ec-recent__title">
            {row.title}
          </h2>

          <ul role="list" className="ec-recent__list" data-columns={row.columns}>
            {row.products.map((product) => (
              <li key={product.id} className="ec-recent__item">
                <article
                  className="apui-card ec-recent__card"
                  data-surface="default"
                  data-interactive={null !== product.url ? '' : undefined}
                  data-recently-viewed-product={product.id}
                >
                  <div className="ec-recent__media" aria-hidden="true">
                    {null !== product.image ? (
                      <img
                        src={product.image.url}
                        srcSet={product.image.srcset ?? undefined}
                        sizes={null !== product.image.srcset ? '64px' : undefined}
                        width={64}
                        height={64}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <Icon name="image" />
                    )}
                  </div>

                  <div className="ec-recent__body">
                    <h3 className="ec-recent__name">
                      {null !== product.url ? (
                        <a href={product.url} data-product-link="">
                          {product.name}
                        </a>
                      ) : (
                        product.name
                      )}
                    </h3>

                    {null !== product.price ? (
                      <Price
                        price={product.price}
                        saleBadge={false}
                        showTax={false}
                        size="sm"
                        className="ec-recent__price"
                      />
                    ) : null}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/**
 * Props for {@link RecentlyViewedPlaceholder}.
 *
 * @since 1.0.0
 */
export interface RecentlyViewedPlaceholderProps {
  title: string;
  /** Skeleton cards (1–12). */
  count?: number;
  /** Columns (1–6). */
  columns?: number;
}

/**
 * The skeleton row shown while the products load.
 *
 * @since 1.0.0
 *
 * @param props - The heading, cards and columns.
 * @returns The placeholder.
 */
export function RecentlyViewedPlaceholder({
  title,
  count = 4,
  columns = 4,
}: RecentlyViewedPlaceholderProps): ReactElement {
  const cards = Math.max(1, Math.min(12, Math.trunc(count)));

  return (
    <div data-recently-viewed-placeholder="">
      <section className="ec-recent">
        <h2 className="ec-recent__title">{title}</h2>

        <span className="apui-sr-only" role="status">
          {__('Loading recently viewed products…')}
        </span>

        <ul
          className="ec-recent__list"
          data-columns={Math.max(1, Math.min(6, Math.trunc(columns)))}
          aria-busy="true"
          aria-hidden="true"
          data-skeleton="recent"
        >
          {Array.from({ length: cards }, (_, index) => (
            <li key={index} className="ec-recent__item">
              <div className="apui-card ec-recent__card" data-surface="default">
                <Bone className="ec-recent__skeleton-thumb" />

                <div className="ec-recent__body ec-recent__body--skeleton">
                  <Bone shape="text" className="ec-recent__skeleton-line" data-length="long" />
                  <Bone shape="text" className="ec-recent__skeleton-line" data-length="short" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
