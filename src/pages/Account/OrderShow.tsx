/**
 * `EcommerceStorefront/Account/OrderShow`: one order's page.
 *
 * On the account route it is the account shell, without a title of its
 * own, around the order, whose "Order {number}" heading is the page's h1
 * (ecommerce-storefront-livewire's `pages/account/order`). The guest order
 * view a signed link opens carries no shell, and shows the order read-only
 * (`pages/order-view`). Both sit in the storefront layout.
 *
 * @since 1.0.0
 */

import type { AccountOrderPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { AccountShell } from '../../account/AccountShell';
import { storefrontLayout } from '../../layout/StorefrontLayout';
import { OrderShow } from '../../order/OrderShow';

/**
 * The page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function AccountOrderShowPage({
  shell,
  ...rest
}: AccountOrderPageProps): ReactElement {
  const order = <OrderShow {...rest} showTitle />;

  return undefined === shell ? order : <AccountShell shell={shell}>{order}</AccountShell>;
}

AccountOrderShowPage.layout = storefrontLayout;
