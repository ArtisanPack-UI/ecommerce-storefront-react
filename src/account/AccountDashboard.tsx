/**
 * The account dashboard.
 *
 * Mirrors ecommerce-storefront-livewire's `account/dashboard`: the greeting
 * (the page's h1, else a lead paragraph), then the Recent orders Card (a
 * divided List, or the EmptyState with "Start shopping"), then three Cards
 * that stack below 768px (the default shipping and billing addresses and
 * the downloads), then the claim prompt and ghost links to edit the profile
 * and change the password.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type AccountDashboardProps,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Badge, Button, Card, Icon, Link, List, ListItem } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { Address } from '../components/Address';
import { EmptyState } from '../components/EmptyState';
import { Money } from '../components/Money';

/**
 * Props for {@link AccountDashboard}.
 *
 * @since 1.0.0
 */
export interface AccountDashboardViewProps extends Omit<AccountDashboardProps, 'shell'> {
  /** The greeting; defaults to "Welcome back, {name}." */
  greeting?: string | null;
  /** Draw the greeting as the page's h1; else a lead paragraph. */
  showTitle?: boolean;
}

/**
 * The dashboard.
 *
 * @since 1.0.0
 *
 * @param props - The dashboard's props.
 * @returns The dashboard.
 */
export function AccountDashboard({
  name,
  greeting = null,
  showTitle = true,
  orders,
  shippingAddress,
  billingAddress,
  billingSame,
  downloads,
  failed,
  claimable,
  claimUrl,
  ordersUrl,
  addressesUrl,
  downloadsUrl,
  catalogUrl,
  profileUrl,
  passwordUrl,
}: AccountDashboardViewProps): ReactElement {
  const text =
    greeting ?? (null === name ? __('Welcome back.') : __('Welcome back, :name.', { name: name }));

  return (
    <div className="ec-dashboard" data-account-dashboard="">
      {showTitle ? (
        <h1 className="ec-dashboard__greeting" data-account-greeting="">
          {text}
        </h1>
      ) : (
        <p className="ec-dashboard__lead" data-account-greeting="">
          {text}
        </p>
      )}

      {failed ? (
        <Alert
          color="warning"
          icon="triangle-alert"
          title={__("Some of your account details couldn't be loaded")}
          description={__('Try again in a moment.')}
          data-account-dashboard-failed=""
        />
      ) : null}

      <Card
        className="ec-order-card ec-order-card--flush"
        role="region"
        aria-labelledby="ec-account-recent-orders"
        data-account-recent-orders=""
      >
        <div className="ec-dashboard__card-head">
          <h2 id="ec-account-recent-orders" className="ec-order-card__title">
            {__('Recent orders')}
          </h2>

          {null !== ordersUrl && orders.length > 0 ? (
            <Link href={ordersUrl} standalone data-account-all-orders="">
              {__('View all orders')}
            </Link>
          ) : null}
        </div>

        {0 === orders.length ? (
          <EmptyState
            icon="package"
            title={__('No orders yet')}
            description={__('Orders you place will appear here.')}
            headingLevel={3}
            className="ec-dashboard__empty"
            data-account-no-orders=""
          >
            {null !== catalogUrl ? (
              <Button href={catalogUrl} color="primary" size="sm">
                {__('Start shopping')}
              </Button>
            ) : null}
          </EmptyState>
        ) : (
          <List variant="divided" className="ec-dashboard__orders">
            {orders.map((row) => {
              const label = __('Order :number', { number: row.number });

              return (
                <ListItem
                  key={row.id}
                  className="ec-dashboard__order"
                  data-account-recent-order={row.id}
                  leading={<Icon name="package" variant="tile" color="neutral" />}
                  title={
                    null !== row.url ? (
                      <a href={row.url} className="ec-dashboard__order-link">
                        {label}
                      </a>
                    ) : (
                      label
                    )
                  }
                  description={
                    <>
                      {row.date}
                      <span aria-hidden="true"> &middot; </span>
                      <span className="apui-sr-only">, </span>
                      {trans_choice(':count item|:count items', row.items, { count: row.items })}
                    </>
                  }
                  trailing={
                    <span className="ec-dashboard__order-end">
                      <Badge color={row.color} size="sm" data-order-status="">
                        {row.status}
                      </Badge>
                      <Money money={row.total} className="ec-dashboard__order-total" />
                    </span>
                  }
                />
              );
            })}
          </List>
        )}
      </Card>

      <div className="ec-dashboard__cards">
        <Card
          className="ec-order-card ec-dashboard__card"
          role="region"
          aria-labelledby="ec-account-default-shipping"
          data-account-default-shipping=""
        >
          <h2 id="ec-account-default-shipping" className="ec-dashboard__card-title">
            {__('Default shipping address')}
          </h2>

          {null !== shippingAddress ? (
            <Address lines={shippingAddress.lines} phone={shippingAddress.phone} />
          ) : (
            <p className="ec-dashboard__muted">{__('None saved yet.')}</p>
          )}

          {null !== addressesUrl ? (
            <Link
              href={addressesUrl}
              standalone
              trailingIcon="chevron-right"
              data-account-link="addresses"
            >
              {__('Manage addresses')}
            </Link>
          ) : null}
        </Card>

        <Card
          className="ec-order-card ec-dashboard__card"
          role="region"
          aria-labelledby="ec-account-default-billing"
          data-account-default-billing=""
        >
          <h2 id="ec-account-default-billing" className="ec-dashboard__card-title">
            {__('Default billing address')}
          </h2>

          {null !== billingAddress && null !== shippingAddress && billingSame ? (
            <p data-account-billing-same="">{__('Same as shipping')}</p>
          ) : null !== billingAddress ? (
            <Address lines={billingAddress.lines} phone={billingAddress.phone} />
          ) : (
            <p className="ec-dashboard__muted">{__('None saved yet.')}</p>
          )}

          {null !== addressesUrl ? (
            <Link href={addressesUrl} standalone trailingIcon="chevron-right">
              {__('Manage addresses')}
            </Link>
          ) : null}
        </Card>

        <Card
          className="ec-order-card ec-dashboard__card"
          role="region"
          aria-labelledby="ec-account-downloads"
          data-account-downloads-count=""
        >
          <h2 id="ec-account-downloads" className="ec-dashboard__card-title">
            {__('Downloads')}
          </h2>

          {downloads > 0 ? (
            <p>
              {trans_choice(':count download available|:count downloads available', downloads, {
                count: downloads,
              })}
            </p>
          ) : (
            <p className="ec-dashboard__muted">{__('Files from your orders will appear here.')}</p>
          )}

          {null !== downloadsUrl ? (
            <Link
              href={downloadsUrl}
              standalone
              trailingIcon="chevron-right"
              data-account-link="downloads"
            >
              {__('Go to your downloads')}
            </Link>
          ) : null}
        </Card>
      </div>

      {claimable > 0 && null !== claimUrl ? (
        <Card className="ec-dashboard__claim" data-account-claim-prompt="">
          <div className="ec-dashboard__claim-body">
            <Icon name="package" />

            <div className="ec-dashboard__claim-text">
              <p className="ec-dashboard__claim-title">
                {trans_choice(
                  'We found :count order placed as a guest with your email|We found :count orders placed as a guest with your email',
                  claimable,
                  { count: claimable },
                )}
              </p>
              <p className="ec-dashboard__claim-description">
                {__('Add them to your account to see them in your order history.')}
              </p>
            </div>

            <Button variant="outline" color="neutral" size="sm" href={claimUrl}>
              {__('Claim your orders')}
            </Button>
          </div>
        </Card>
      ) : null}

      {null !== profileUrl || null !== passwordUrl ? (
        <div className="ec-dashboard__links" data-account-links="">
          {null !== profileUrl ? (
            <Button
              variant="ghost"
              color="neutral"
              size="sm"
              href={profileUrl}
              leadingIcon="pencil"
              data-account-host-link="profile"
            >
              {__('Edit your profile')}
            </Button>
          ) : null}

          {null !== passwordUrl ? (
            <Button
              variant="ghost"
              color="neutral"
              size="sm"
              href={passwordUrl}
              leadingIcon="lock"
              data-account-host-link="password"
            >
              {__('Change your password')}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
