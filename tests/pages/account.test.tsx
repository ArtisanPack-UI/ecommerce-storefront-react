import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  addressesProps,
  claimProps,
  confirmationProps,
  dashboardProps,
  downloadsProps,
  guestOrderShowProps,
  lookupProps,
  orderShowProps,
  ordersProps,
  pageProps,
  profileProps,
  accountShell,
} from '../../fixtures';
import { PAGES, resolveEcommerceStorefrontPage, storefrontLayout } from '../../src';
import AccountAddressesPage from '../../src/pages/Account/Addresses';
import AccountClaimPage from '../../src/pages/Account/Claim';
import AccountDashboardPage from '../../src/pages/Account/Dashboard';
import AccountDownloadsPage from '../../src/pages/Account/Downloads';
import AccountOrderShowPage from '../../src/pages/Account/OrderShow';
import AccountOrdersPage from '../../src/pages/Account/Orders';
import AccountProfilePage from '../../src/pages/Account/Profile';
import OrderConfirmationPage from '../../src/pages/Order/Confirmation';
import OrderLookupPage from '../../src/pages/Order/Lookup';
import { renderWithPage } from '../support/render';

const h1s = (): string[] =>
  screen.getAllByRole('heading', { level: 1 }).map((heading) => heading.textContent ?? '');

describe('order and account pages', () => {
  it('registers every order and account page with the storefront layout', async () => {
    for (const path of [
      'Order/Confirmation',
      'Order/Lookup',
      'Account/OrderShow',
      'Account/Dashboard',
      'Account/Orders',
      'Account/Addresses',
      'Account/Downloads',
      'Account/Profile',
      'Account/Claim',
    ]) {
      expect(PAGES).toHaveProperty([path]);

      const page = await resolveEcommerceStorefrontPage(`EcommerceStorefront/${path}`);

      expect(page.layout).toBe(storefrontLayout);
    }
  });

  it('draws the confirmation and lookup pages with one h1 each', () => {
    const confirmation = pageProps({ ...confirmationProps() });
    const { unmount } = renderWithPage(<OrderConfirmationPage {...confirmation} />, {
      props: confirmation,
    });

    expect(h1s()).toEqual(['Thank you for your order']);
    unmount();

    const lookup = pageProps({ ...lookupProps() });

    renderWithPage(<OrderLookupPage {...lookup} />, { props: lookup });

    expect(h1s()).toEqual(['Find your order']);
  });

  it.each([
    ['dashboard', AccountDashboardPage, () => dashboardProps(), 'Welcome back, Ada.'],
    ['orders', AccountOrdersPage, () => ordersProps(), 'Orders'],
    ['addresses', AccountAddressesPage, () => addressesProps(), 'Saved addresses'],
    ['downloads', AccountDownloadsPage, () => downloadsProps(), 'Downloads'],
    ['profile', AccountProfilePage, () => profileProps(), 'Profile'],
    ['claim', AccountClaimPage, () => claimProps(), 'Claim orders'],
  ] as const)('frames the %s page in the account shell', (_name, Page, props, title) => {
    const all = pageProps(props() as unknown as Record<string, unknown>);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    renderWithPage(<Page {...(all as any)} />, { props: all });

    expect(document.querySelector('[data-account-shell]')).toBeInTheDocument();
    expect(h1s()).toEqual([title]);
  });

  it('frames an account order in the shell, and shows a guest the order alone', () => {
    const account = pageProps({ ...orderShowProps(), shell: accountShell('orders.index') });
    const { unmount } = renderWithPage(<AccountOrderShowPage {...account} />, { props: account });

    expect(document.querySelector('[data-account-shell]')).toBeInTheDocument();
    expect(h1s()).toEqual(['Order NW-1042']);
    unmount();

    const guest = pageProps({ ...guestOrderShowProps() });

    renderWithPage(<AccountOrderShowPage {...guest} />, { props: guest });

    expect(document.querySelector('[data-account-shell]')).toBeNull();
    expect(document.querySelector('[data-account-order-read-only]')).toBeInTheDocument();
    expect(h1s()).toEqual(['Order NW-1042']);
  });
});
