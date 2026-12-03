/**
 * `ec-price`: a product's price, sale, range, free or unavailable.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-price>`. The
 * presenter sends the amounts already formatted (`StorefrontPrice`).
 *
 * @since 1.0.0
 */

import { __, type StorefrontPrice } from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge } from '@artisanpack-ui/react';
import type { HTMLAttributes, ReactElement } from 'react';

import { cx } from '../internal/classes';

/**
 * Props for {@link Price}.
 *
 * @since 1.0.0
 */
export interface PriceProps extends HTMLAttributes<HTMLSpanElement> {
  /** The price; null or `unavailable` draws "Price unavailable". */
  price: StorefrontPrice | null;
  /** `sm`, `md` or `lg`. Default `md`. */
  size?: 'sm' | 'md' | 'lg';
  /** Shows the "25% off" badge on a sale price. Default true. */
  saleBadge?: boolean;
  /** Draws a range as "From $24.00" instead of "$24.00 – $32.00". */
  from?: boolean;
  /** Shows the tax note. Default true. */
  showTax?: boolean;
}

/**
 * A price.
 *
 * @since 1.0.0
 *
 * @param props - The price and options.
 * @returns The price.
 */
export function Price({
  price,
  size = 'md',
  saleBadge = true,
  from = false,
  showTax = true,
  className,
  ...rest
}: PriceProps): ReactElement {
  const dataSize = ['sm', 'md', 'lg'].includes(size) ? size : 'md';

  if (null === price || 'unavailable' === price.kind) {
    return (
      <span
        {...rest}
        className={cx('ec-price', className)}
        data-size={dataSize}
        data-price="unavailable"
      >
        {__('Price unavailable')}
      </span>
    );
  }

  const saleTone = price.onSale ? 'sale' : undefined;
  const taxNote = showTax && null !== price.taxNote && '' !== price.taxNote ? price.taxNote : null;

  let body: ReactElement;

  if ('range' === price.kind) {
    if (from) {
      const [before = '', after = ''] = __('From :price').split(':price');

      body = (
        <span className="ec-price__from">
          {before}
          <span className="ec-price__amount" data-tone={saleTone}>
            {price.min}
          </span>
          {after}
        </span>
      );
    } else {
      body = (
        <>
          <span className="apui-sr-only">
            {__('From :min to :max', { min: price.min ?? '', max: price.max ?? '' })}
          </span>
          <span className="ec-price__amount" data-tone={saleTone} aria-hidden="true">
            {price.min} &ndash; {price.max}
          </span>
        </>
      );
    }

    if (price.onSale) {
      body = (
        <>
          {body}
          <span className="apui-sr-only">{__('On sale')}</span>
        </>
      );
    }
  } else if (price.onSale && null !== price.was) {
    body = (
      <>
        <ins className="ec-price__amount" data-tone="sale">
          <span className="apui-sr-only">{__('Sale price')} </span>
          {price.amount}
        </ins>
        <del className="ec-price__was">
          <span className="apui-sr-only">{__('Original price')} </span>
          {price.was}
        </del>
        {saleBadge && null !== price.percentOff ? (
          <Badge color="error" size="sm" data-price-discount="">
            {__(':percent% off', { percent: price.percentOff })}
          </Badge>
        ) : null}
      </>
    );
  } else if ('free' === price.kind) {
    body = (
      <span className="ec-price__amount" data-tone="free">
        {__('Free')}
      </span>
    );
  } else {
    body = <span className="ec-price__amount">{price.amount}</span>;
  }

  return (
    <span
      {...rest}
      className={cx('ec-price', className)}
      data-size={dataSize}
      data-price=""
      data-on-sale={price.onSale ? '' : undefined}
    >
      {body}
      {null !== taxNote ? <span className="ec-price__note">{taxNote}</span> : null}
    </span>
  );
}
