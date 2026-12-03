/**
 * `ec-product-card`: a product in a grid.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-product-card>`:
 * the image (or a placeholder) with sale and custom badges and any card
 * actions, the category, the name linking to the product, the price, the
 * rating and stock, and the call to action: "Add to cart" (quick add),
 * "Choose options" (drawn, not a control: the name's link carries it) or
 * a disabled "Sold out".
 *
 * Card actions come from the `productCardActions` client registry, keyed by
 * the card's `actions`; each gets the card as `card`.
 *
 * @since 1.0.0
 */

import { __, type StorefrontProductCard } from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge, Button, Icon } from '@artisanpack-ui/react';
import type { HTMLAttributes, ReactElement } from 'react';

import { cx } from '../internal/classes';
import { getRegistries } from '../registries';
import { Price } from './Price';
import { RatingSummary } from './RatingSummary';
import { StockStatus } from './StockStatus';

/**
 * Props for {@link ProductCard}.
 *
 * @since 1.0.0
 */
export interface ProductCardProps extends HTMLAttributes<HTMLElement> {
  /** The card, as the presenter sends it. */
  card: StorefrontProductCard;
  /** Shows the price. Default true. */
  showPrice?: boolean;
  /** Shows the rating. Default true. */
  showRating?: boolean;
  /** Quick add: called with the card when "Add to cart" is pressed. */
  onQuickAdd?: (card: StorefrontProductCard) => void;
  /** Disables "Add to cart" while the quick add is on its way. */
  quickAddPending?: boolean;
}

/**
 * A product card.
 *
 * @since 1.0.0
 *
 * @param props - The card and options.
 * @returns The card.
 */
export function ProductCard({
  card,
  showPrice = true,
  showRating = true,
  onQuickAdd,
  quickAddPending = false,
  className,
  ...rest
}: ProductCardProps): ReactElement {
  const Heading = `h${Math.max(2, Math.min(6, card.headingLevel))}` as 'h2';
  const onSale = card.onSale;
  const actions = card.actions
    .map((key) => ({ key, entry: getRegistries().productCardActions.get(key) }))
    .filter((action) => undefined !== action.entry);
  const showsStock = 'in_stock' !== card.stock.status;

  return (
    <article
      {...rest}
      className={cx('apui-card ec-product-card', className)}
      data-surface="default"
      data-interactive=""
      data-product-card={card.id}
      data-sold-out={card.soldOut ? '' : undefined}
    >
      <div className="ec-product-card__media" data-scope="card" data-part="media">
        {null !== card.image ? (
          <img
            src={card.image.url}
            srcSet={card.image.srcset ?? undefined}
            sizes={
              null !== card.image.srcset
                ? '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw'
                : undefined
            }
            width={card.image.width ?? 600}
            height={card.image.height ?? 600}
            alt={card.image.alt}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="ec-product-card__placeholder" aria-hidden="true">
            <Icon name="image" />
          </div>
        )}

        {onSale || card.badges.length > 0 ? (
          <div className="ec-product-card__badges" data-product-card-badges="">
            {onSale ? (
              <Badge variant="solid" color="error">
                {__('Sale')}
              </Badge>
            ) : null}
            {card.badges.map((badge) => (
              <Badge key={badge} variant="solid" color="neutral">
                {badge}
              </Badge>
            ))}
          </div>
        ) : null}

        {actions.length > 0 ? (
          <div className="ec-product-card__actions" data-product-card-actions="">
            {actions.map(({ key, entry }) => {
              const Action = entry!.component;

              return <Action key={key} card={card} />;
            })}
          </div>
        ) : null}
      </div>

      <div className="ec-product-card__body">
        {null !== card.category && '' !== card.category ? (
          <p className="ec-product-card__category" data-product-card-category="">
            {card.category}
          </p>
        ) : null}

        <Heading className="ec-product-card__name">
          {null !== card.url ? (
            <a href={card.url} data-product-link="">
              {card.name}
              {'options' === card.cta ? (
                <span className="apui-sr-only">: {__('Choose options')}</span>
              ) : null}
            </a>
          ) : (
            card.name
          )}
        </Heading>

        {showPrice ? <Price price={card.price} saleBadge={false} /> : null}

        {(showRating && card.rating.count > 0) || showsStock ? (
          <div className="ec-product-card__meta">
            {showRating ? (
              <RatingSummary rating={card.rating} href={null} hideEmpty compact />
            ) : null}
            <StockStatus stock={card.stock} compact />
          </div>
        ) : null}

        {'add' === card.cta ? (
          <div className="ec-product-card__cta" data-cta="add">
            <Button
              variant="outline"
              color="neutral"
              size="sm"
              leadingIcon="plus"
              disabled={quickAddPending}
              onClick={() => onQuickAdd?.(card)}
              data-quick-add={card.id}
            >
              {__('Add to cart')}
              <span className="apui-sr-only">: {card.name}</span>
            </Button>
          </div>
        ) : 'options' === card.cta ? (
          <div className="ec-product-card__cta" data-cta="options" aria-hidden="true">
            <span
              className="apui-button"
              data-variant="outline"
              data-color="neutral"
              data-size="sm"
              data-product-card-options=""
            >
              <span data-scope="button" data-part="icon" aria-hidden="true">
                <Icon name="plus" />
              </span>
              <span data-scope="button" data-part="label">
                {__('Choose options')}
              </span>
            </span>
          </div>
        ) : 'sold_out' === card.cta ? (
          <div className="ec-product-card__cta" data-cta="sold_out">
            <Button
              variant="outline"
              color="neutral"
              size="sm"
              disabled
              data-product-card-sold-out=""
            >
              {__('Sold out')}
              <span className="apui-sr-only">: {card.name}</span>
            </Button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
