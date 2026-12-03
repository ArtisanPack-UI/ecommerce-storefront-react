/**
 * One order: the account's order page, and the read-only guest order view
 * a signed link opens.
 *
 * Mirrors ecommerce-storefront-livewire's `account/order-show`. The header:
 * "All orders" (the account) or an "Order lookup" breadcrumb (a guest),
 * then "Order {number}" (the page's h1, else an h2) over "Placed {date} ·
 * {n} items · {total}", with the status Badge and an outline "Buy again"
 * at the end. Then a Shipment Card per shipment (the design-system Steps,
 * and the carrier, tracking number and "Track package" on a sunken panel),
 * the store's messages as a Timeline in a Card, the order details, and any
 * refunds.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type AccountOrderShowProps,
  type StorefrontOrderShipment,
} from '@artisanpack-ui/ecommerce-storefront-core';
import {
  Breadcrumbs,
  Button,
  Card,
  Link,
  List,
  ListItem,
  Step,
  Steps,
  Timeline,
  TimelineItem,
} from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';

import { Money } from '../components/Money';
import { OrderDetails, OrderStatusBadge } from './OrderDetails';

/**
 * Props for {@link OrderShow}.
 *
 * @since 1.0.0
 */
export interface OrderShowProps extends AccountOrderShowProps {
  /** Make "Order {number}" the page's h1; else it is an h2. */
  showTitle?: boolean;
}

/** Marks where the tracking number goes in its translated sentence. */
const TRACKING_MARK = '⁣tracking⁣';

/**
 * "Tracking number: 1Z…", with the number set in its own span.
 *
 * @param tracking - The tracking number.
 * @returns The sentence.
 */
function trackingSentence(tracking: string): ReactNode {
  const [before, ...rest] = __('Tracking number: :number', { number: TRACKING_MARK }).split(
    TRACKING_MARK,
  );
  const number = (
    <span className="ec-order-shipment__tracking-number" data-order-tracking-number="">
      {tracking}
    </span>
  );

  if (0 === rest.length) {
    return (
      <>
        {before} {number}
      </>
    );
  }

  return (
    <>
      {before}
      {number}
      {rest.join(tracking)}
    </>
  );
}

/**
 * One shipment's card.
 *
 * @param props - The shipment, its place and how many there are.
 * @returns The card.
 */
function ShipmentCard({
  shipment,
  position,
  count,
}: {
  shipment: StorefrontOrderShipment;
  position: number;
  count: number;
}): ReactElement {
  const headingId = `ec-order-shipment-${shipment.id}`;

  return (
    <Card
      className="ec-order-card"
      role="region"
      aria-labelledby={headingId}
      data-order-shipment={shipment.id}
    >
      <h2 id={headingId} className="ec-order-card__title">
        {1 === count
          ? __('Shipment')
          : __('Shipment :number of :total', { number: position, total: count })}
      </h2>

      <Steps
        label={__('Shipment progress')}
        className="ec-order-shipment__steps"
        data-order-shipment-steps=""
      >
        {shipment.steps.map((step, index) => (
          <Step
            key={`${step.label}-${index}`}
            title={step.label}
            description={step.date ?? undefined}
            state={step.state}
            data-order-shipment-step={step.state}
          />
        ))}
      </Steps>

      <div className="ec-order-shipment__panel">
        <div className="ec-order-shipment__details">
          <p className="ec-order-shipment__carrier">
            {shipment.carrier ?? __('Shipment')}
            <span aria-hidden="true"> &middot; </span>
            <span className="apui-sr-only">, </span>
            {null !== shipment.shipped
              ? __('shipped :date', { date: shipment.shipped })
              : shipment.status}
          </p>

          {null !== shipment.tracking ? (
            <p className="ec-order-shipment__tracking">{trackingSentence(shipment.tracking)}</p>
          ) : null}
        </div>

        {null !== shipment.url ? (
          <Button
            variant="outline"
            color="neutral"
            size="sm"
            href={shipment.url}
            trailingIcon="external-link"
            target="_blank"
            rel="noopener noreferrer nofollow"
            data-order-tracking-link=""
          >
            {__('Track package')}
            <span className="apui-sr-only"> {__('(opens in a new tab)')}</span>
          </Button>
        ) : null}
      </div>
    </Card>
  );
}

/**
 * The order.
 *
 * @since 1.0.0
 *
 * @param props - The order and its links.
 * @returns The order page's body.
 */
export function OrderShow({
  order,
  readOnly,
  canBuyAgain,
  buyAgainUrl,
  downloadsUrl,
  ordersUrl,
  lookupUrl,
  storeName,
  showTitle = true,
}: OrderShowProps): ReactElement {
  const Heading = showTitle ? 'h1' : 'h2';
  const [buying, setBuying] = useState(false);

  const buyAgain = (): void => {
    if (null === buyAgainUrl) {
      return;
    }

    router.post(
      buyAgainUrl,
      {},
      {
        preserveScroll: true,
        onStart: () => setBuying(true),
        onFinish: () => setBuying(false),
      },
    );
  };

  return (
    <div
      className="ec-order-show"
      data-account-order={order.id}
      {...(readOnly ? { 'data-account-order-read-only': '' } : {})}
    >
      <div className="ec-order-show__header">
        {null !== ordersUrl ? (
          <Link
            href={ordersUrl}
            standalone
            leadingIcon="arrow-left"
            className="ec-order-show__back"
            data-account-order-back=""
          >
            {__('All orders')}
          </Link>
        ) : null !== lookupUrl ? (
          <Breadcrumbs
            label={__('Breadcrumb')}
            items={[{ label: __('Order lookup'), href: lookupUrl }, { label: order.number }]}
            data-order-breadcrumbs=""
          />
        ) : null}

        <div className="ec-order-show__heading">
          <div className="ec-order-show__titles">
            <Heading className="ec-order-show__title" data-order-number="">
              {__('Order :number', { number: order.number })}
            </Heading>
            <p className="ec-order-show__meta">
              {__('Placed :date', { date: order.date })}
              <span aria-hidden="true"> &middot; </span>
              <span className="apui-sr-only">, </span>
              {trans_choice(':count item|:count items', order.itemCount, {
                count: order.itemCount,
              })}
              <span aria-hidden="true"> &middot; </span>
              <span className="apui-sr-only">, </span>
              <Money money={order.totals.total} />
            </p>
          </div>

          <div className="ec-order-show__actions">
            <OrderStatusBadge status={order.status} />

            {canBuyAgain && !readOnly && null !== buyAgainUrl ? (
              <Button
                variant="outline"
                color="neutral"
                size="sm"
                leadingIcon="rotate-ccw"
                onClick={buyAgain}
                disabled={buying}
                data-account-order-buy-again=""
              >
                {__('Buy again')}
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {order.shipments.length > 0 ? (
        <div className="ec-order-show__shipments" data-order-shipments="">
          {order.shipments.map((shipment, index) => (
            <ShipmentCard
              key={shipment.id}
              shipment={shipment}
              position={index + 1}
              count={order.shipments.length}
            />
          ))}
        </div>
      ) : null}

      {order.notes.length > 0 ? (
        <Card
          className="ec-order-card"
          role="region"
          aria-labelledby="ec-order-notes-heading"
          data-order-notes=""
        >
          <h2 id="ec-order-notes-heading" className="ec-order-card__title">
            {__('Messages from the store')}
          </h2>

          <Timeline label={__('Messages from the store')} className="ec-order-notes">
            {order.notes.map((note) => (
              <TimelineItem
                key={note.id}
                icon="mail"
                title={storeName}
                time={note.date}
                datetime={note.datetime ?? undefined}
                description={note.body}
                data-order-note={note.id}
              />
            ))}
          </Timeline>
        </Card>
      ) : null}

      <OrderDetails order={order} downloadsUrl={downloadsUrl} />

      {order.refunds.length > 0 ? (
        <Card
          className="ec-order-card ec-order-card--flush"
          role="region"
          aria-labelledby="ec-order-refunds-heading"
          data-order-refunds=""
        >
          <div className="ec-order-card__head">
            <h2 id="ec-order-refunds-heading" className="ec-order-card__title">
              {__('Refunds')}
            </h2>
          </div>

          <List variant="divided" className="ec-order-lines">
            {order.refunds.map((refund) => (
              <ListItem
                key={refund.id}
                className="ec-order-line"
                data-order-refund={refund.id}
                title={refund.date}
                {...(refund.pending ? { description: __('Pending') } : {})}
                trailing={<Money money={refund.amount} className="ec-order-line__total" />}
              />
            ))}
          </List>
        </Card>
      ) : null}
    </div>
  );
}
