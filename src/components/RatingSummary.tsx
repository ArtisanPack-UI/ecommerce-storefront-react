/**
 * `ec-rating`: a product's average rating and review count.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-rating-summary>`.
 * With a link it reads as one spoken label ("Rated 4.5 out of 5, 12
 * reviews"); without one, the label is screen-reader text.
 *
 * @since 1.0.0
 */

import { __, type StorefrontRatingSummary } from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon, Rating } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { cx } from '../internal/classes';

/**
 * Props for {@link RatingSummary}.
 *
 * @since 1.0.0
 */
export interface RatingSummaryProps {
  /** The rating, as the presenter sends it. */
  rating: StorefrontRatingSummary;
  /** Draws nothing instead of "No reviews yet" when there are none. */
  hideEmpty?: boolean;
  /** One star, the average and "(12)", for product cards. */
  compact?: boolean;
  /** Links to this URL instead of the rating's `href`; null for no link. */
  href?: string | null;
  className?: string;
}

const SAFE_HREF = /^(?:https?:\/\/|\/(?!\/)|#|\?)/i;

/**
 * A rating summary.
 *
 * @since 1.0.0
 *
 * @param props - The rating.
 * @returns The summary, or nothing.
 */
export function RatingSummary({
  rating,
  hideEmpty = false,
  compact = false,
  href,
  className,
}: RatingSummaryProps): ReactElement | null {
  if (rating.count <= 0) {
    return hideEmpty ? null : (
      <span className={cx('ec-rating', 'ec-rating--empty', className)} data-rating-summary="empty">
        {__('No reviews yet')}
      </span>
    );
  }

  const target = undefined === href ? rating.href : href;
  const linked = null !== target && '' !== target && SAFE_HREF.test(target);

  const content = (
    <>
      {compact ? (
        <span className="ec-rating__star" aria-hidden="true" data-rating-star="">
          <Icon name="star" />
        </span>
      ) : (
        <span className="ec-rating__stars" aria-hidden="true" data-rating-stars={rating.starValue}>
          <Rating value={rating.starValue} readonly size="sm" />
        </span>
      )}
      <span className="ec-rating__average" aria-hidden="true">
        {rating.formatted}
      </span>
      <span className="ec-rating__count" aria-hidden="true">
        {compact ? __('(:count)', { count: rating.count }) : rating.countText}
      </span>
      {linked ? null : <span className="apui-sr-only">{rating.spokenLabel}</span>}
    </>
  );

  const attributes = {
    className: cx('ec-rating', className),
    'data-compact': compact ? '' : undefined,
    'data-rating-summary': '',
  };

  return linked ? (
    <a {...attributes} href={target} aria-label={rating.spokenLabel}>
      {content}
    </a>
  ) : (
    <span {...attributes}>{content}</span>
  );
}
