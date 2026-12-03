/**
 * `ec-skeleton`: a loading placeholder with a polite "Loading…" status.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-skeleton>`:
 * text lines, product-card shapes or one image.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Card, Skeleton as ApuiSkeleton } from '@artisanpack-ui/react';
import type { HTMLAttributes, ReactElement } from 'react';

import { cx } from '../internal/classes';

/**
 * Props for {@link Skeleton}.
 *
 * @since 1.0.0
 */
export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** `text`, `card` or `image`. Default `text`. */
  variant?: 'text' | 'card' | 'image';
  /** How many lines or cards, 1–24. Default 3. */
  count?: number;
  /** The status text. Default "Loading…". */
  label?: string;
}

/**
 * A loading placeholder.
 *
 * @since 1.0.0
 *
 * @param props - The variant, count and label.
 * @returns The placeholder.
 */
export function Skeleton({
  variant = 'text',
  count = 3,
  label,
  className,
  ...rest
}: SkeletonProps): ReactElement {
  const kind = ['text', 'card', 'image'].includes(variant) ? variant : 'text';
  const total = Math.max(1, Math.min(24, Math.trunc(count)));
  const items = Array.from({ length: total }, (_, index) => index);

  return (
    <div {...rest} className={cx('ec-skeleton', className)} data-skeleton={kind}>
      <span className="apui-sr-only" role="status">
        {label ?? __('Loading…')}
      </span>
      <div className="ec-skeleton__shapes" data-variant={kind} aria-busy="true" aria-hidden="true">
        {'image' === kind ? (
          <ApuiSkeleton className="ec-skeleton__image" />
        ) : (
          items.map((index) =>
            'card' === kind ? (
              <Card
                key={index}
                className="ec-skeleton-card"
                media={<ApuiSkeleton className="ec-skeleton-card__media" />}
              >
                <ApuiSkeleton
                  shape="text"
                  className="ec-skeleton-card__line"
                  data-length="medium"
                />
                <ApuiSkeleton shape="text" className="ec-skeleton-card__line" data-length="long" />
                <ApuiSkeleton shape="text" className="ec-skeleton-card__line" data-length="short" />
                <ApuiSkeleton className="ec-skeleton-card__button" />
              </Card>
            ) : (
              <ApuiSkeleton
                key={index}
                shape="text"
                className="ec-skeleton__line"
                data-last={index === total - 1 ? '' : undefined}
              />
            ),
          )
        )}
      </div>
    </div>
  );
}
