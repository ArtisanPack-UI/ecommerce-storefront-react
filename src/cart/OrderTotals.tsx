/**
 * An order summary's totals: subtotal, each discount, shipping, tax, then a
 * divider and the total.
 *
 * Mirrors ecommerce-storefront-livewire's `partials/order-totals`. Labels
 * are muted and values sit at the end; a discount reads after a true minus
 * (announced as "Minus"). A `<dl>` can't hold an `<hr>`, so the rows and the
 * total are two lists either side of the divider. The cart page, the
 * checkout summary and a placed order's summary share it; a placed order's
 * refunds follow the total.
 *
 * @since 1.0.0
 */

import {
  __,
  type StorefrontCartTotals,
  type StorefrontMoney,
  type StorefrontOrderTotals,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Divider } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { Money } from '../components/Money';

/**
 * Props for {@link OrderTotals}.
 *
 * @since 1.0.0
 */
export interface OrderTotalsProps {
  /** A cart's totals, or a placed order's (which may carry `refunded`). */
  totals: StorefrontCartTotals | StorefrontOrderTotals;
  /** Replaces "Calculated at checkout" for a shipping cost that isn't known yet. */
  shippingPending?: string | null;
  /** Replaces "Calculated at checkout" for tax that isn't known yet. */
  taxPending?: string | null;
}

/**
 * A positive amount: discounts come signed or not, and the minus is drawn here.
 *
 * @param money - The amount.
 * @returns The amount without its sign.
 */
function unsigned(money: StorefrontMoney): StorefrontMoney {
  return { ...money, negative: false, formatted: money.magnitude ?? money.formatted };
}

/**
 * The totals.
 *
 * @since 1.0.0
 *
 * @param props - The totals and the pending texts.
 * @returns The totals.
 */
export function OrderTotals({
  totals,
  shippingPending = null,
  taxPending = null,
}: OrderTotalsProps): ReactElement {
  const { shipping, tax } = totals;
  const calculatedAtCheckout = __('Calculated at checkout');
  const refunded = 'refunded' in totals ? totals.refunded : null;

  return (
    <div className="ec-totals" data-cart-totals="">
      <dl className="ec-totals__list">
        <div className="ec-totals__row">
          <dt>{__('Subtotal')}</dt>
          <dd>
            <Money money={totals.subtotal} data-cart-subtotal="" />
          </dd>
        </div>

        {totals.discounts.map((discount, index) => (
          <div className="ec-totals__row" data-cart-discount="" key={`${discount.label}-${index}`}>
            <dt>{discount.label}</dt>
            <dd className="ec-totals__discount">
              {(discount.amount.amount ?? 0) !== 0 ? (
                <>
                  <span className="apui-sr-only">{__('Minus')}</span>
                  <span aria-hidden="true">&minus;</span>
                  <Money money={unsigned(discount.amount)} />
                </>
              ) : (
                __('Free shipping')
              )}
            </dd>
          </div>
        ))}

        {'none' !== shipping.state ? (
          <div className="ec-totals__row" data-cart-shipping={shipping.state}>
            <dt>
              {__('Shipping')}
              {'chosen' === shipping.state && null !== shipping.label && '' !== shipping.label ? (
                <>
                  <span aria-hidden="true"> &middot; </span>
                  <span className="apui-sr-only">, </span>
                  <span data-cart-shipping-method="">{shipping.label}</span>
                </>
              ) : null}
            </dt>
            <dd>
              {'chosen' === shipping.state ? (
                <Money money={shipping.amount} />
              ) : 'free' === shipping.state ? (
                __('Free')
              ) : (
                <span className="ec-totals__pending">
                  {shippingPending ?? calculatedAtCheckout}
                </span>
              )}
            </dd>
          </div>
        ) : null}

        <div className="ec-totals__row" data-cart-tax={tax.estimated ? 'estimated' : 'calculated'}>
          <dt>
            {tax.inclusive
              ? tax.estimated
                ? __('Included tax (estimated)')
                : __('Included tax')
              : tax.estimated
                ? __('Tax (estimated)')
                : __('Tax')}
          </dt>
          <dd>
            {tax.estimated && 0 === (tax.amount.amount ?? 0) ? (
              <span className="ec-totals__pending">{taxPending ?? calculatedAtCheckout}</span>
            ) : (
              <Money money={tax.amount} />
            )}
          </dd>
        </div>
      </dl>

      <Divider decorative />

      <dl className="ec-totals__list">
        <div className="ec-totals__row ec-totals__total">
          <dt>{__('Total')}</dt>
          <dd>
            <Money money={totals.total} data-cart-total="" />
          </dd>
        </div>

        {null !== refunded && (refunded.amount ?? 0) > 0 ? (
          <div className="ec-totals__row" data-order-refunded="">
            <dt>{__('Refunded')}</dt>
            <dd>
              <span className="apui-sr-only">{__('Minus')}</span>
              <span aria-hidden="true">&minus;</span>
              <Money money={unsigned(refunded)} />
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
