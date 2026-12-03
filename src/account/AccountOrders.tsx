/**
 * The order history.
 *
 * Mirrors ecommerce-storefront-livewire's `account/orders`: "Orders" (the
 * page's h1) with the "Show" filter at the end. From 768px the orders are a
 * Table (order number linking to the order, placed date, status Badge, item
 * count, total and a "View" link) with the Pagination in its footer; below
 * 768px the same orders are a divided List in a Card, with the Pagination
 * under it. No orders is the EmptyState in a Card with "Start shopping"
 * (or "Show all orders" when the filter matched nothing); a failure is a
 * warning Alert with "Try again" above the heading.
 *
 * Filtering and paging visit the page again with `?status=` and `?page=`.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type AccountOrdersProps,
  type StorefrontOrderRow,
  type StorefrontPagination,
} from '@artisanpack-ui/ecommerce-storefront-core';
import {
  Alert,
  Badge,
  Button,
  Card,
  Link,
  List,
  ListItem,
  Pagination,
  Select,
  Table,
} from '@artisanpack-ui/react';
import { router, usePage } from '@inertiajs/react';
import { useState, type ReactElement } from 'react';

import { EmptyState } from '../components/EmptyState';
import { Money } from '../components/Money';
import { cx } from '../internal/classes';
import { visitWithQuery } from '../product/support';

/**
 * Props for {@link AccountOrders}.
 *
 * @since 1.0.0
 */
export interface AccountOrdersViewProps extends Omit<AccountOrdersProps, 'shell'> {
  /** Draw "Orders" as the page's h1. */
  showTitle?: boolean;
}

/** The props a page change reloads. */
const RELOAD = ['orders', 'pagination', 'status', 'failed'];

/**
 * The pager's props for a list of orders.
 *
 * @param pagination - The page the orders are on.
 * @param onPageChange - What to do on a page change.
 * @returns The pager's props.
 */
function ordersPagination(
  pagination: StorefrontPagination,
  onPageChange: (page: number) => void,
): {
  page: number;
  pageCount: number;
  total: number;
  perPage: number;
  summary: true;
  onPageChange: (page: number) => void;
} {
  return {
    page: pagination.currentPage,
    pageCount: pagination.lastPage,
    total: pagination.total,
    perPage: pagination.perPage,
    summary: true,
    onPageChange,
  };
}

/**
 * The order history.
 *
 * @since 1.0.0
 *
 * @param props - The orders, their pagination and the filter.
 * @returns The order history.
 */
export function AccountOrders({
  orders,
  pagination,
  status,
  filters,
  failed,
  catalogUrl,
  showTitle = true,
}: AccountOrdersViewProps): ReactElement {
  const { url } = usePage();
  const [retrying, setRetrying] = useState(false);

  const filter = (next: string): void => {
    visitWithQuery(url, { status: '' === next ? null : next, page: null }, RELOAD);
  };

  const goToPage = (page: number): void => {
    visitWithQuery(url, { page: 1 === page ? null : page }, RELOAD);
  };

  const label = (row: StorefrontOrderRow): string => __('Order :number', { number: row.number });

  return (
    <div className="ec-orders" data-account-orders="">
      {failed ? (
        <Alert
          color="warning"
          icon="circle-alert"
          title={__("Your orders couldn't load.")}
          description={__('Try again in a moment.')}
          data-account-orders-failed=""
          actions={
            <Button
              variant="outline"
              color="neutral"
              size="sm"
              disabled={retrying}
              onClick={() =>
                router.reload({
                  onStart: () => setRetrying(true),
                  onFinish: () => setRetrying(false),
                })
              }
              data-account-orders-retry=""
            >
              {__('Try again')}
            </Button>
          }
        />
      ) : null}

      <div className={cx('ec-orders__head', !showTitle && 'ec-orders__head--untitled')}>
        {showTitle ? <h1 className="ec-orders__title">{__('Orders')}</h1> : null}

        <Select
          placeholder=""
          id="ec-account-orders-status"
          size="sm"
          className="ec-orders__filter"
          label={__('Show')}
          options={filters.map((option) => ({ value: option.value, label: option.label }))}
          value={status}
          onValueChange={(value) => filter(String(value))}
          data-account-orders-filter=""
        />
      </div>

      {failed ? null : null === pagination || 0 === pagination.total || 0 === orders.length ? (
        '' !== status ? (
          <EmptyState
            card
            icon="funnel"
            title={__('No orders match this filter')}
            live
            data-account-orders-empty="filtered"
          >
            <Button variant="outline" color="neutral" onClick={() => filter('')}>
              {__('Show all orders')}
            </Button>
          </EmptyState>
        ) : (
          <EmptyState
            card
            icon="package"
            title={__('No orders yet')}
            description={__('Orders you place will appear here.')}
            data-account-orders-empty="none"
          >
            {null !== catalogUrl ? (
              <Button href={catalogUrl} color="primary">
                {__('Start shopping')}
              </Button>
            ) : null}
          </EmptyState>
        )
      ) : (
        <>
          <Table<StorefrontOrderRow>
            headers={[
              { key: 'number', label: __('Order') },
              { key: 'date', label: __('Placed') },
              { key: 'status', label: __('Status') },
              { key: 'items', label: __('Items') },
              { key: 'total', label: __('Total'), numeric: true },
            ]}
            rows={orders}
            keyBy="id"
            label={__('Orders')}
            stickyHeader={false}
            className="ec-orders__table"
            data-account-orders-table=""
            pagination={ordersPagination(pagination, goToPage)}
            renderCell={(row, column) => {
              switch (column.key) {
                case 'number':
                  return null !== row.url ? (
                    <Link
                      href={row.url}
                      className="ec-orders__number"
                      data-account-order-link={row.id}
                    >
                      {row.number}
                    </Link>
                  ) : (
                    <span className="ec-orders__number">{row.number}</span>
                  );
                case 'status':
                  return (
                    <Badge color={row.color} size="sm" data-order-status="">
                      {row.status}
                    </Badge>
                  );
                case 'items':
                  return trans_choice(':count item|:count items', row.items, { count: row.items });
                case 'total':
                  return <Money money={row.total} />;
                default:
                  return row.date;
              }
            }}
            renderActions={(row) =>
              null !== row.url ? (
                <Button
                  variant="ghost"
                  color="neutral"
                  size="sm"
                  href={row.url}
                  data-account-order-view={row.id}
                >
                  {__('View')}
                  <span className="apui-sr-only">: {label(row)}</span>
                </Button>
              ) : null
            }
          />

          <div className="ec-orders__compact" data-account-orders-list="">
            <Card className="ec-order-card ec-order-card--flush">
              <List variant="divided" aria-label={__('Orders')}>
                {orders.map((row) => (
                  <ListItem
                    key={row.id}
                    className="ec-orders__row"
                    data-account-order-row={row.id}
                    title={
                      null !== row.url ? (
                        <a href={row.url} className="ec-orders__row-link">
                          {label(row)}
                        </a>
                      ) : (
                        label(row)
                      )
                    }
                    description={
                      <>
                        {row.date}
                        <span aria-hidden="true"> &middot; </span>
                        <span className="apui-sr-only">, </span>
                        {trans_choice(':count item|:count items', row.items, {
                          count: row.items,
                        })}
                        <span aria-hidden="true"> &middot; </span>
                        <span className="apui-sr-only">, </span>
                        <Money money={row.total} />
                      </>
                    }
                    trailing={
                      <Badge color={row.color} size="sm">
                        {row.status}
                      </Badge>
                    }
                  />
                ))}
              </List>
            </Card>

            {pagination.lastPage > 1 ? (
              <Pagination
                {...ordersPagination(pagination, goToPage)}
                data-account-orders-pagination=""
              />
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
