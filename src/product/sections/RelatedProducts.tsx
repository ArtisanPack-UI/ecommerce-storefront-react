/**
 * The `related-products` section: upsells and related products on the
 * product page, the cart's cross-sells below the cart.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/related-products`
 * (a scrolling row of product cards with previous and next buttons) and its
 * lazy placeholder. The suggestions arrive in the page's deferred
 * `relatedProducts` prop (group `related`), keyed by the section's key, so
 * the placeholder shows until Inertia has fetched them.
 *
 * @since 1.0.0
 */

import {
  __,
  type StorefrontProductCard,
  type StorefrontRelatedProducts,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Card, Skeleton as Bone } from '@artisanpack-ui/react';
import { Deferred } from '@inertiajs/react';
import { useContext, useRef, useState, type ReactElement } from 'react';

import { useStorefrontRouter } from '../../internal/storefrontRouter';
import { cartWriteOnly } from '../../cart/cartRoutes';
import { ProductCard } from '../../components/ProductCard';
import { StorefrontPageContext } from '../../internal/pageContext';
import { useStorefront, useStorefrontPage } from '../../useStorefront';

/**
 * Props for {@link RelatedProducts}.
 *
 * @since 1.0.0
 */
export interface RelatedProductsProps {
  /** The section's key: its suggestions are `relatedProducts[sectionKey]`. */
  sectionKey: string;
  /** `related`, `upsell` or `cross_sell`. */
  type?: string;
  /** A heading in place of the type's. */
  heading?: string | null;
  /** Placeholder cards while loading (1–4). */
  limit?: number | null;
  /**
   * Columns from the section's params. The server applies them to the
   * suggestions (`related.columns`), which the row reads, so the section
   * itself doesn't need them.
   */
  columns?: number | null;
  /** Where a card's "Add to cart" posts; defaults to the storefront's `cart/add`. */
  addToCartUrl?: string | null;
}

/**
 * The heading a related-products section shows before its suggestions load.
 *
 * @since 1.0.0
 *
 * @param type - The suggestion type.
 * @param onCart - Whether the section is below the cart.
 * @returns The heading.
 */
export function relatedHeading(type: string | undefined, onCart: boolean): string {
  if ('upsell' === type) {
    return __('You may also like');
  }

  if ('cross_sell' === type) {
    return onCart ? __('Complete your order') : __('Frequently bought together');
  }

  return __('Related products');
}

/**
 * The related-products section.
 *
 * @since 1.0.0
 *
 * @param props - The section's key and params.
 * @returns The section.
 */
export function RelatedProducts({
  sectionKey,
  type,
  heading = null,
  limit = null,
  addToCartUrl,
}: RelatedProductsProps): ReactElement {
  const { component, props } = useStorefrontPage();
  const inBlock = null !== useContext(StorefrontPageContext);
  const title =
    null !== heading && '' !== heading.trim()
      ? heading
      : relatedHeading(type, 'EcommerceStorefront/Cart/Index' === component);

  // A Single Product block's props carry the suggestions straight away, and
  // Inertia's <Deferred> would read the host page's props instead.
  if (inBlock && undefined !== props.relatedProducts) {
    return <RelatedProductsLoaded sectionKey={sectionKey} addToCartUrl={addToCartUrl} />;
  }

  return (
    <Deferred
      data="relatedProducts"
      fallback={<RelatedProductsPlaceholder title={title} count={limit ?? 4} />}
    >
      <RelatedProductsLoaded sectionKey={sectionKey} addToCartUrl={addToCartUrl} />
    </Deferred>
  );
}

/**
 * The section once `relatedProducts` has arrived.
 *
 * @param props - The section's key and the quick add URL.
 * @returns The row, or its empty root.
 */
function RelatedProductsLoaded({
  sectionKey,
  addToCartUrl,
}: Pick<RelatedProductsProps, 'sectionKey' | 'addToCartUrl'>): ReactElement {
  const all = useStorefrontPage().props.relatedProducts as
    Record<string, StorefrontRelatedProducts> | undefined;
  const related = all?.[sectionKey];

  return null === related || undefined === related ? (
    <div data-related-products="" />
  ) : (
    <RelatedProductsRow related={related} addToCartUrl={addToCartUrl} />
  );
}

/**
 * Props for {@link RelatedProductsRow}.
 *
 * @since 1.0.0
 */
export interface RelatedProductsRowProps {
  /** The suggestions. */
  related: StorefrontRelatedProducts;
  /** Where a card's "Add to cart" posts. */
  addToCartUrl?: string | null;
}

/**
 * A row of suggestions (also the Related Products block).
 *
 * @since 1.0.0
 *
 * @param props - The suggestions.
 * @returns The row.
 */
export function RelatedProductsRow({
  related,
  addToCartUrl,
}: RelatedProductsRowProps): ReactElement {
  const { routes } = useStorefront();
  const page = useStorefrontPage();
  const component = page.component;
  const product = page.props.product as { id?: number } | null | undefined;
  const list = useRef<HTMLUListElement>(null);
  const [pending, setPending] = useState<number | null>(null);
  const visits = useStorefrontRouter();
  const headingId = `ec-related-${related.type}-${product?.id ?? 'cart'}`;
  const quickAddUrl =
    addToCartUrl ??
    (null === routes.storefront.base
      ? null
      : `${routes.storefront.base.replace(/\/$/, '')}/cart/add`);

  const scrollBy = (direction: -1 | 1): void => {
    const element = list.current;

    if (null === element) {
      return;
    }

    const sign = 'rtl' === getComputedStyle(element).direction ? -1 : 1;
    const reduce =
      'function' === typeof window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    element.scrollBy?.({
      left: sign * direction * element.clientWidth * 0.8,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  const quickAdd = (card: StorefrontProductCard): void => {
    if (null === quickAddUrl) {
      return;
    }

    visits.post(
      quickAddUrl,
      { product_id: card.id, quantity: 1 },
      {
        errorBag: 'quickAdd',
        // On the cart page the cross-sell's add reloads the cart page's props too.
        only: cartWriteOnly(component),
        preserveScroll: true,
        preserveState: true,
        onStart: () => setPending(card.id),
        onFinish: () => setPending(null),
      },
    );
  };

  return (
    <div data-related-products={related.type}>
      {related.products.length > 0 ? (
        <section className="ec-related" aria-labelledby={headingId}>
          <div className="ec-related__header">
            <h2 id={headingId} className="ec-related__title">
              {related.title}
            </h2>

            {related.products.length > 1 ? (
              <div className="ec-related__controls">
                <Button
                  variant="outline"
                  color="neutral"
                  size="sm"
                  iconOnly
                  leadingIcon="chevron-left"
                  className="ec-related__control"
                  aria-label={__('Previous products')}
                  aria-controls={`${headingId}-list`}
                  onClick={() => scrollBy(-1)}
                  data-related-previous=""
                />
                <Button
                  variant="outline"
                  color="neutral"
                  size="sm"
                  iconOnly
                  leadingIcon="chevron-right"
                  className="ec-related__control"
                  aria-label={__('Next products')}
                  aria-controls={`${headingId}-list`}
                  onClick={() => scrollBy(1)}
                  data-related-next=""
                />
              </div>
            ) : null}
          </div>

          <ul
            id={`${headingId}-list`}
            ref={list}
            role="list"
            className="ec-related__list"
            data-columns={related.columns}
            aria-labelledby={headingId}
            data-related-list=""
          >
            {related.products.map((card) => (
              <li key={card.id} className="ec-related__item">
                <ProductCard
                  card={card}
                  onQuickAdd={null === quickAddUrl ? undefined : quickAdd}
                  quickAddPending={pending === card.id}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/**
 * Props for {@link RelatedProductsPlaceholder}.
 *
 * @since 1.0.0
 */
export interface RelatedProductsPlaceholderProps {
  /** The section's heading. */
  title: string;
  /** Skeleton cards (1–4). */
  count?: number;
}

/**
 * The skeleton row shown while the suggestions load.
 *
 * @since 1.0.0
 *
 * @param props - The heading and the number of cards.
 * @returns The placeholder.
 */
export function RelatedProductsPlaceholder({
  title,
  count = 4,
}: RelatedProductsPlaceholderProps): ReactElement {
  const cards = Math.max(1, Math.min(4, Math.trunc(count)));

  return (
    <div data-related-placeholder="">
      <section className="ec-suggestions">
        <h2 className="ec-suggestions__title">{title}</h2>

        <span className="apui-sr-only" role="status">
          {__('Loading suggestions…')}
        </span>

        <ul
          className="ec-suggestions__grid"
          data-columns={cards}
          aria-busy="true"
          data-skeleton="card"
        >
          {Array.from({ length: cards }, (_, index) => (
            <li key={index} className="ec-suggestions__item" aria-hidden="true">
              <Card
                className="ec-skeleton-card"
                media={<Bone className="ec-skeleton-card__media" />}
              >
                <Bone shape="text" className="ec-skeleton-card__line" data-length="medium" />
                <Bone shape="text" className="ec-skeleton-card__line" data-length="long" />
                <Bone shape="text" className="ec-skeleton-card__line" data-length="short" />
                <Bone className="ec-skeleton-card__button" />
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
