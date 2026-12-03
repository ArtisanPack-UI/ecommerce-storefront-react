import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { ordersProps } from '../../fixtures';
import { AccountOrders } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AccountOrders', () => {
  it('draws the orders as a table and as a compact list', () => {
    renderWithPage(<AccountOrders {...ordersProps()} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Orders');

    const table = document.querySelector('[data-account-orders-table]') as HTMLElement;

    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(expect.arrayContaining(['Order', 'Placed', 'Status', 'Items', 'Total']));
    expect(within(table).getByRole('link', { name: 'NW-1042' })).toHaveAttribute(
      'href',
      'https://shop.test/account/orders/501',
    );
    expect(within(table).getAllByRole('link', { name: /^View: Order/ })).toHaveLength(10);

    const list = document.querySelector('[data-account-orders-list]') as HTMLElement;

    expect(list.querySelectorAll('[data-account-order-row]')).toHaveLength(10);
    expect(list.querySelector('[data-account-orders-pagination]')).toBeInTheDocument();
  });

  it('filters by status and pages through the history', async () => {
    const get = vi.spyOn(router, 'get');
    renderWithPage(<AccountOrders {...ordersProps()} />, { url: '/account/orders?page=2' });

    await userEvent.selectOptions(screen.getByLabelText('Show'), 'completed');

    expect(get).toHaveBeenCalledWith(
      '/account/orders?status=completed',
      {},
      expect.objectContaining({ only: expect.arrayContaining(['orders', 'pagination']) }),
    );
  });

  it('says there are no orders yet', () => {
    renderWithPage(<AccountOrders {...ordersProps({ orders: [], pagination: null })} />);

    const empty = document.querySelector('[data-account-orders-empty="none"]') as HTMLElement;

    expect(empty).toHaveTextContent('No orders yet');
    expect(within(empty).getByRole('link', { name: 'Start shopping' })).toBeInTheDocument();
  });

  it('offers to show every order when the filter matched nothing', async () => {
    const get = vi.spyOn(router, 'get');
    renderWithPage(
      <AccountOrders {...ordersProps({ orders: [], pagination: null, status: 'cancelled' })} />,
      { url: '/account/orders?status=cancelled' },
    );

    const empty = document.querySelector('[data-account-orders-empty="filtered"]') as HTMLElement;

    expect(empty).toHaveTextContent('No orders match this filter');

    await userEvent.click(within(empty).getByRole('button', { name: 'Show all orders' }));

    expect(get).toHaveBeenCalledWith('/account/orders', {}, expect.anything());
  });

  it('warns when the orders failed to load and tries again', async () => {
    const reload = vi.spyOn(router, 'reload');
    renderWithPage(
      <AccountOrders {...ordersProps({ orders: [], pagination: null, failed: true })} />,
    );

    expect(document.querySelector('[data-account-orders-failed]')).toHaveTextContent(
      "Your orders couldn't load.",
    );
    expect(document.querySelector('[data-account-orders-empty]')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(reload).toHaveBeenCalled();
  });
});
