/**
 * A placed order's details, shared by the confirmation page, the account
 * order page and the guest order view.
 *
 * Mirrors ecommerce-storefront-livewire's `partials/order-details`: an
 * Items card (list rows with a 64px thumbnail, the name, the options, the
 * SKU with "2 × $28.00", and the line total), then any downloads, then two
 * cards side by side that stack below 768px: Addresses and payment (a
 * `<dl>` with the shipping and billing addresses, the payment method and
 * email, and the shopper's note) and the Order summary.
 *
 * Each card's heading is an `<h2>` of its own (the design-system Card's
 * title is an `<h3>`), so the details keep their place in the page's
 * outline.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type StorefrontOrderDetails,
  type StorefrontOrderLine,
  type StorefrontOrderStatus,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge, Button, Card, Icon, List, ListItem } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { OrderTotals } from '../cart/OrderTotals';
import { Address } from '../components/Address';
import { Money } from '../components/Money';

/**
 * Props for {@link OrderDetails}.
 *
 * @since 1.0.0
 */
export interface OrderDetailsProps {
  order: StorefrontOrderDetails;
  /** Links the downloads to the shopper's account; without it guests are told the links are in their email. */
  downloadsUrl?: string | null;
}

/**
 * An order's status as a soft Badge with its icon, so the status doesn't
 * rest on color.
 *
 * @since 1.0.0
 *
 * @param props - The status.
 * @returns The badge.
 */
export function OrderStatusBadge({ status }: { status: StorefrontOrderStatus }): ReactElement {
  return (
    <Badge color={status.color} leadingIcon={status.icon} data-order-status="">
      {status.label}
    </Badge>
  );
}

/**
 * The texts under a line's name: its options (or its variant) and "Free
 * gift" for a free line.
 *
 * @param line - The line.
 * @returns The texts.
 */
function lineOptions(line: StorefrontOrderLine): string[] {
  const options = line.options.length > 0 ? line.options : [line.variant];

  return [...options, line.free ? __('Free gift') : null].filter(
    (text): text is string => null !== text && '' !== text,
  );
}

/**
 * One line of the order.
 *
 * @param props - The line.
 * @returns The list row.
 */
function OrderLineRow({ line }: { line: StorefrontOrderLine }): ReactElement {
  const options = lineOptions(line);

  return (
    <ListItem
      className="ec-order-line"
      data-order-line={line.id}
      leading={
        <span className="ec-order-line__thumb" data-order-line-image="">
          {null !== line.image ? (
            <img
              src={line.image.url}
              {...(null !== line.image.srcset ? { srcSet: line.image.srcset, sizes: '64px' } : {})}
              alt=""
              width={64}
              height={64}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <Icon name="image" />
          )}
        </span>
      }
      title={line.name}
      description={
        <>
          {options.length > 0 ? (
            <span className="ec-order-line__options" data-order-line-options="">
              {options.join(' · ')}
            </span>
          ) : null}

          <span className="ec-order-line__meta">
            {null !== line.sku ? (
              <>
                <span className="ec-order-line__sku">{__('SKU: :sku', { sku: line.sku })}</span>
                <span aria-hidden="true"> &middot; </span>
              </>
            ) : null}
            <span data-order-line-quantity="">
              <bdi>{line.quantity}</bdi> &times;{' '}
              {line.free ? __('Free') : <Money money={line.unit} />}
            </span>
          </span>
        </>
      }
      trailing={
        <span className="ec-order-line__total" data-order-line-total="">
          {line.free ? __('Free') : <Money money={line.total} />}
        </span>
      }
    />
  );
}

/**
 * The order's details.
 *
 * @since 1.0.0
 *
 * @param props - The order and the downloads link.
 * @returns The details.
 */
export function OrderDetails({ order, downloadsUrl = null }: OrderDetailsProps): ReactElement {
  return (
    <div className="ec-order-details" data-order-details="">
      <Card
        className="ec-order-card ec-order-card--flush"
        role="region"
        aria-labelledby="ec-order-items-heading"
        data-order-items=""
      >
        <div className="ec-order-card__head">
          <h2 id="ec-order-items-heading" className="ec-order-card__title">
            {__('Items')}
          </h2>
          <span className="ec-order-card__aside" data-order-item-count="">
            {trans_choice(':count item|:count items', order.itemCount, { count: order.itemCount })}
          </span>
        </div>

        <List variant="divided" className="ec-order-lines" data-order-lines="">
          {order.lines.map((line) => (
            <OrderLineRow key={line.id} line={line} />
          ))}
        </List>
      </Card>

      {order.downloads.length > 0 ? (
        <Card
          className="ec-order-card ec-order-card--flush"
          role="region"
          aria-labelledby="ec-order-downloads-heading"
          data-order-downloads=""
        >
          <div className="ec-order-card__head">
            <h2 id="ec-order-downloads-heading" className="ec-order-card__title">
              {__('Downloads')}
            </h2>

            {null !== downloadsUrl ? (
              <Button
                variant="outline"
                color="neutral"
                size="sm"
                href={downloadsUrl}
                leadingIcon="download"
                data-order-downloads-link=""
              >
                {__('Go to your downloads')}
              </Button>
            ) : null}
          </div>

          <List variant="divided" className="ec-order-lines">
            {order.downloads.map((download) => (
              <ListItem
                key={download.id}
                className="ec-order-line"
                data-order-download={download.id}
                title={download.name}
                description={
                  <>
                    {null === download.remaining
                      ? __('Unlimited downloads')
                      : trans_choice(
                          ':count download left|:count downloads left',
                          download.remaining,
                          { count: download.remaining },
                        )}
                    {null !== download.expires ? (
                      <>
                        <span aria-hidden="true"> &middot; </span>
                        <span className="apui-sr-only">, </span>
                        {__('Available until :date', { date: download.expires })}
                      </>
                    ) : null}
                  </>
                }
              />
            ))}
          </List>

          {null === downloadsUrl ? (
            <p className="ec-order-card__footnote" data-order-downloads-email="">
              {__("We've emailed your download links to :email.", { email: order.email })}
            </p>
          ) : null}
        </Card>
      ) : null}

      <div className="ec-order-details__pair">
        <Card
          className="ec-order-card"
          role="region"
          aria-labelledby="ec-order-addresses-heading"
          data-order-addresses=""
        >
          <h2 id="ec-order-addresses-heading" className="ec-order-card__title">
            {__('Addresses and payment')}
          </h2>

          <dl className="ec-order-meta">
            {null !== order.shippingAddress ? (
              <div className="ec-order-meta__item" data-order-shipping-address="">
                <dt>{__('Shipping address')}</dt>
                <dd>
                  <Address
                    lines={order.shippingAddress.lines}
                    phone={order.shippingAddress.phone}
                  />
                </dd>
              </div>
            ) : null}

            {null !== order.billingAddress || order.billingSameAsShipping ? (
              <div className="ec-order-meta__item" data-order-billing-address="">
                <dt>{__('Billing address')}</dt>
                <dd>
                  {order.billingSameAsShipping || null === order.billingAddress ? (
                    <span data-order-billing-same="">{__('Same as shipping')}</span>
                  ) : (
                    <Address
                      lines={order.billingAddress.lines}
                      phone={order.billingAddress.phone}
                    />
                  )}
                </dd>
              </div>
            ) : null}

            <div className="ec-order-meta__item">
              <dt>{__('Payment method')}</dt>
              <dd className="ec-order-meta__with-icon" data-order-payment-method="">
                {null !== order.paymentMethod ? <Icon name="credit-card" /> : null}
                <span>{order.paymentMethod ?? __('No payment needed')}</span>
              </dd>
            </div>

            <div className="ec-order-meta__item">
              <dt>{__('Email')}</dt>
              <dd className="ec-order-meta__email">
                <bdi>{order.email}</bdi>
              </dd>
            </div>
          </dl>

          {null !== order.customerNote && '' !== order.customerNote.trim() ? (
            <div
              className="ec-order-note"
              role="group"
              aria-labelledby="ec-order-note-heading"
              data-order-customer-note=""
            >
              <h3 id="ec-order-note-heading" className="ec-order-note__label">
                {__('Your note')}
              </h3>
              <p className="ec-order-note__body">{order.customerNote}</p>
            </div>
          ) : null}
        </Card>

        <Card
          className="ec-order-card"
          role="region"
          aria-labelledby="ec-order-summary-heading"
          data-order-summary=""
        >
          <h2 id="ec-order-summary-heading" className="ec-order-card__title">
            {__('Order summary')}
          </h2>

          <OrderTotals totals={order.totals} />
        </Card>
      </div>
    </div>
  );
}
