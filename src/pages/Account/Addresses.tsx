/**
 * `EcommerceStorefront/Account/Addresses`: the address book.
 *
 * The account shell around the page, whose own heading is the page's h1
 * (ecommerce-storefront-livewire's `pages/account/addresses`), in the storefront layout.
 *
 * @since 1.0.0
 */

import type { AccountAddressesPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { AccountShell } from '../../account/AccountShell';
import { AccountAddresses } from '../../account/AccountAddresses';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * The page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function AccountAddressesPage({
  shell,
  ...rest
}: AccountAddressesPageProps): ReactElement {
  return (
    <AccountShell shell={shell}>
      <AccountAddresses {...rest} showTitle />
    </AccountShell>
  );
}

AccountAddressesPage.layout = storefrontLayout;
