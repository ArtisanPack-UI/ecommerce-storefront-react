/**
 * `EcommerceStorefront/Account/Orders`: the order history.
 *
 * The account shell around the page, whose own heading is the page's h1
 * (ecommerce-storefront-livewire's `pages/account/orders`), in the storefront layout.
 *
 * @since 1.0.0
 */

import type { AccountOrdersPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { AccountShell } from '../../account/AccountShell';
import { AccountOrders } from '../../account/AccountOrders';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * The page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function AccountOrdersPage({
  shell,
  ...rest
}: AccountOrdersPageProps): ReactElement {
  return (
    <AccountShell shell={shell}>
      <AccountOrders {...rest} showTitle />
    </AccountShell>
  );
}

AccountOrdersPage.layout = storefrontLayout;
