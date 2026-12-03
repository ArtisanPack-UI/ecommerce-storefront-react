/**
 * `ec-money`: an amount the server already formatted, or a dash for none.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-money>`. The
 * amount is set left to right (`<bdi dir="ltr">`) in any layout, a negative
 * amount reads "Minus", and a converted amount shows its equivalent in the
 * base currency.
 *
 * @since 1.0.0
 */

import { MINUS, __, type StorefrontMoney } from '@artisanpack-ui/ecommerce-storefront-core';
import type { HTMLAttributes, ReactElement } from 'react';

import { cx } from '../internal/classes';

/**
 * Props for {@link Money}.
 *
 * @since 1.0.0
 */
export interface MoneyProps extends HTMLAttributes<HTMLSpanElement> {
  /** The amount, as the presenter sends it; null draws "No amount". */
  money: StorefrontMoney | null;
}

/**
 * An amount.
 *
 * @since 1.0.0
 *
 * @param props - The amount and extra attributes.
 * @returns The amount.
 */
export function Money({ money, className, ...rest }: MoneyProps): ReactElement {
  if (null === money || null === money.formatted) {
    return (
      <span {...rest} className={cx('ec-money', className)} data-tone="muted" data-money="">
        <span aria-hidden="true">&mdash;</span>
        <span className="apui-sr-only">{__('No amount')}</span>
      </span>
    );
  }

  return (
    <span
      {...rest}
      className={cx('ec-money', className)}
      data-money=""
      data-currency={money.currency}
    >
      <bdi dir="ltr">
        {money.negative ? (
          <>
            <span aria-hidden="true">{MINUS}</span>
            <span className="apui-sr-only">{__('Minus')} </span>
          </>
        ) : null}
        {money.magnitude ?? money.formatted}
      </bdi>
      {null !== money.equivalent ? (
        <span className="ec-money__equivalent" data-money-equivalent="">
          <span aria-hidden="true">&asymp; </span>
          <span className="apui-sr-only">{__('approximately')} </span>
          <bdi dir="ltr">{money.equivalent}</bdi>
        </span>
      ) : null}
    </span>
  );
}
