/**
 * `EcommerceStorefront/Account/Dashboard`: the account dashboard.
 *
 * The account shell around the page, whose own heading is the page's h1
 * (ecommerce-storefront-livewire's `pages/account/dashboard`), in the storefront layout.
 *
 * @since 1.0.0
 */

import type { AccountDashboardPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { AccountShell } from '../../account/AccountShell';
import { AccountDashboard } from '../../account/AccountDashboard';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * The page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function AccountDashboardPage({
  shell,
  ...rest
}: AccountDashboardPageProps): ReactElement {
  return (
    <AccountShell shell={shell}>
      <AccountDashboard {...rest} greeting={shell.title} showTitle />
    </AccountShell>
  );
}

AccountDashboardPage.layout = storefrontLayout;
