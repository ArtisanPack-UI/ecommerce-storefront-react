import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { dashboardProps, emptyDashboardProps } from '../../fixtures';
import { AccountDashboard } from '../../src';
import { renderWithPage } from '../support/render';

describe('AccountDashboard', () => {
  it('greets the shopper and lists the recent orders', () => {
    renderWithPage(<AccountDashboard {...dashboardProps()} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Welcome back, Ada.');

    const recent = screen.getByRole('region', { name: 'Recent orders' });

    expect(within(recent).getByRole('link', { name: 'View all orders' })).toHaveAttribute(
      'href',
      'https://shop.test/account/orders',
    );
    expect(recent.querySelectorAll('[data-account-recent-order]')).toHaveLength(3);
    expect(within(recent).getByRole('link', { name: 'Order NW-1042' })).toHaveAttribute(
      'href',
      'https://shop.test/account/orders/501',
    );
    expect(recent.querySelector('[data-account-recent-order="501"]')).toHaveTextContent(
      'March 4, 2026 · , 3 items',
    );
  });

  it('shows the default addresses, downloads and host links', () => {
    renderWithPage(<AccountDashboard {...dashboardProps()} />);

    expect(screen.getByRole('region', { name: 'Default shipping address' })).toHaveTextContent(
      '12 Analytical Way',
    );
    expect(screen.getByRole('region', { name: 'Default billing address' })).toHaveTextContent(
      'Same as shipping',
    );
    expect(screen.getByRole('region', { name: 'Downloads' })).toHaveTextContent(
      '2 downloads available',
    );
    expect(screen.getByRole('link', { name: 'Edit your profile' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Change your password' })).toBeInTheDocument();
    expect(document.querySelector('[data-account-claim-prompt]')).toBeNull();
  });

  it('greets a new account with empty states and the claim prompt', () => {
    renderWithPage(<AccountDashboard {...emptyDashboardProps()} />);

    const recent = screen.getByRole('region', { name: 'Recent orders' });

    expect(within(recent).getByRole('heading', { level: 3 })).toHaveTextContent('No orders yet');
    expect(within(recent).getByRole('link', { name: 'Start shopping' })).toBeInTheDocument();
    expect(within(recent).queryByRole('link', { name: 'View all orders' })).toBeNull();
    expect(screen.getAllByText('None saved yet.')).toHaveLength(2);
    expect(screen.getByText('Files from your orders will appear here.')).toBeInTheDocument();
    expect(document.querySelector('[data-account-claim-prompt]')).toHaveTextContent(
      'We found 2 orders placed as a guest with your email',
    );
  });

  it('warns when some details failed to load', () => {
    renderWithPage(<AccountDashboard {...dashboardProps({ failed: true })} />);

    expect(document.querySelector('[data-account-dashboard-failed]')).toHaveTextContent(
      "Some of your account details couldn't be loaded",
    );
  });

  it('uses the server greeting, and a lead paragraph without a title', () => {
    renderWithPage(
      <AccountDashboard {...dashboardProps()} greeting="Hello again." showTitle={false} />,
    );

    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    expect(document.querySelector('p[data-account-greeting]')).toHaveTextContent('Hello again.');
  });
});
