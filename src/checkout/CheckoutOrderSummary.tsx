/**
 * The checkout's order summary.
 *
 * @since 1.0.0
 */

import { __, type StorefrontCartSummary } from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon, Link } from '@artisanpack-ui/react';
import { useState, type ReactElement } from 'react';

import { OrderTotals } from '../cart/OrderTotals';
import { Money } from '../components/Money';
import { cx } from '../internal/classes';

/**
 * Props of {@link CheckoutOrderSummary}.
 *
 * @since 1.0.0
 */
export interface CheckoutOrderSummaryProps {
  summary: StorefrontCartSummary | null;
  /** "Edit cart" links here; null hides it. */
  cartUrl: string | null;
}

/**
 * A Card with the lines (a thumbnail carrying the quantity, the name, the
 * options or "Free gift", the line total) and the totals, which follow the
 * shipping rate and tax as the shopper chooses them. Sticky beside the
 * steps from 1024px; below that, a "Show order summary" bar with the total
 * opens it.
 *
 * @since 1.0.0
 *
 * @param props - The cart summary and the cart URL.
 * @returns The summary.
 */
export function CheckoutOrderSummary({
  summary,
  cartUrl,
}: CheckoutOrderSummaryProps): ReactElement {
  const [open, setOpen] = useState(false);
  const totals = summary?.totals ?? null;
  const lines = summary?.lines ?? [];

  return (
    <section
      className="apui-card ec-checkout-summary"
      data-surface="default"
      aria-labelledby="ec-checkout-summary-heading"
      data-checkout-summary=""
    >
      <button
        type="button"
        className="ec-checkout-summary__toggle"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls="ec-checkout-summary-body"
        onClick={() => setOpen((current) => !current)}
        data-checkout-summary-toggle=""
      >
        <span className="ec-checkout-summary__toggle-label">
          <Icon name="shopping-bag" aria-hidden="true" />
          <span>{open ? __('Hide order summary') : __('Show order summary')}</span>
        </span>

        {null !== totals ? (
          <Money money={totals.total} className="ec-checkout-summary__toggle-total" />
        ) : null}
      </button>

      <div
        id="ec-checkout-summary-body"
        className={cx('ec-checkout-summary__body', open && 'is-open')}
        data-checkout-summary-body=""
      >
        <div className="ec-checkout-summary__header">
          <h2 id="ec-checkout-summary-heading" className="ec-checkout-summary__title">
            {__('Order summary')}
          </h2>

          {null !== cartUrl ? (
            <Link href={cartUrl} data-checkout-edit-cart="">
              {__('Edit cart')}
            </Link>
          ) : null}
        </div>

        <ul role="list" className="ec-checkout-summary__lines" data-checkout-lines="">
          {lines.map((line) => (
            <li key={line.id} className="ec-checkout-summary__line" data-checkout-line={line.id}>
              <span className="ec-checkout-summary__thumb">
                {null !== line.image ? (
                  <img
                    src={line.image.url}
                    srcSet={line.image.srcset ?? undefined}
                    sizes={null !== line.image.srcset ? '56px' : undefined}
                    width={56}
                    height={56}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <Icon name="image" aria-hidden="true" />
                )}
                <span className="ec-checkout-summary__quantity" aria-hidden="true">
                  {line.quantity}
                </span>
              </span>

              <span className="ec-checkout-summary__details">
                <span className="ec-checkout-summary__name">
                  {line.name}{' '}
                  <span className="apui-sr-only">
                    {__('× :quantity', { quantity: line.quantity })}
                  </span>
                </span>
                {line.free ? (
                  <span className="ec-checkout-summary__meta">{__('Free gift')}</span>
                ) : line.options.length > 0 ? (
                  <span className="ec-checkout-summary__meta">{line.options.join(' · ')}</span>
                ) : null}
              </span>

              <span className="ec-checkout-summary__amount">
                {line.free ? __('Free') : <Money money={line.total} />}
              </span>
            </li>
          ))}
        </ul>

        {null !== totals ? (
          <OrderTotals
            totals={totals}
            shippingPending={__('Calculated at the shipping step')}
            taxPending={__('Calculated once we have your address')}
          />
        ) : null}
      </div>
    </section>
  );
}
