/**
 * An order's confirmation.
 *
 * Mirrors ecommerce-storefront-livewire's `order/confirmation`: a success
 * check icon tile, "Thank you for your order" (the page's h1, else an h2)
 * and the confirmation email line, then a Card meta strip (order number,
 * placed date, status Badge). Guests then see two Alerts: "Create an
 * account to track orders" and "Look up this order later". Then the order
 * details, then "View in your account" (the owner) and "Continue shopping".
 *
 * @since 1.0.0
 */

import { __, type OrderConfirmationProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, Card, Icon } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { OrderDetails, OrderStatusBadge } from './OrderDetails';

/**
 * Props for {@link OrderConfirmation}.
 *
 * `owner` comes with the page's props, but the view, like the Livewire one,
 * decides on the guest hints from `registerUrl` and `lookupUrl`, which the
 * server leaves null for the order's owner.
 *
 * @since 1.0.0
 */
export interface OrderConfirmationViewProps extends OrderConfirmationProps {
  /** Make the heading the page's h1; else it is an h2. */
  showTitle?: boolean;
}

/**
 * The confirmation.
 *
 * @since 1.0.0
 *
 * @param props - The order and its links.
 * @returns The confirmation.
 */
export function OrderConfirmation({
  order,
  accountUrl,
  downloadsUrl,
  registerUrl,
  lookupUrl,
  catalogUrl,
  showTitle = true,
}: OrderConfirmationViewProps): ReactElement {
  const Heading = showTitle ? 'h1' : 'h2';

  return (
    <div className="ec-confirmation" data-order-confirmation={order.id}>
      <div className="ec-confirmation__header" data-order-confirmation-header="">
        <Icon name="circle-check" variant="tile" color="success" size="lg" />

        <Heading className="ec-confirmation__title">{__('Thank you for your order')}</Heading>

        <p className="ec-confirmation__lead">
          {__("We've sent a confirmation to :email.", { email: order.email })}
        </p>
      </div>

      <Card className="ec-confirmation__strip" data-order-confirmation-strip="">
        <dl className="ec-confirmation__facts">
          <div className="ec-confirmation__fact">
            <dt>{__('Order number')}</dt>
            <dd className="ec-confirmation__number" data-order-number="">
              <bdi>{order.number}</bdi>
            </dd>
          </div>

          <div className="ec-confirmation__fact">
            <dt>{__('Placed')}</dt>
            <dd>{order.date}</dd>
          </div>

          <div className="ec-confirmation__fact">
            <dt>{__('Status')}</dt>
            <dd>
              <OrderStatusBadge status={order.status} />
            </dd>
          </div>
        </dl>
      </Card>

      {null !== registerUrl || null !== lookupUrl ? (
        <div className="ec-confirmation__hints" data-order-guest-hints="">
          {null !== registerUrl ? (
            <Alert
              color="info"
              icon="user"
              title={__('Create an account to track orders')}
              description={__('Use :email to see this order and your future orders in one place.', {
                email: order.email,
              })}
              data-order-hint="register"
              actions={
                <Button color="primary" size="sm" href={registerUrl}>
                  {__('Create an account')}
                </Button>
              }
            />
          ) : null}

          {null !== lookupUrl ? (
            <Alert
              icon="search"
              title={__('Look up this order later')}
              description={__('Find it any time with your email and order number :number.', {
                number: order.number,
              })}
              data-order-hint="lookup"
              actions={
                <Button variant="outline" color="neutral" size="sm" href={lookupUrl}>
                  {__('Order lookup')}
                </Button>
              }
            />
          ) : null}
        </div>
      ) : null}

      <OrderDetails order={order} downloadsUrl={downloadsUrl} />

      {null !== accountUrl || null !== catalogUrl ? (
        <div className="ec-confirmation__actions" data-order-confirmation-actions="">
          {null !== accountUrl ? (
            <Button size="lg" color="primary" href={accountUrl} data-order-account-link="">
              {__('View in your account')}
            </Button>
          ) : null}

          {null !== catalogUrl ? (
            <Button
              size="lg"
              variant="outline"
              color="neutral"
              href={catalogUrl}
              leadingIcon="arrow-left"
              data-order-continue=""
            >
              {__('Continue shopping')}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
