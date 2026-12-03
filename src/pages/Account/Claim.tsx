/**
 * `EcommerceStorefront/Account/Claim`: claiming guest orders.
 *
 * The account shell titled with the page's name, around the page
 * (ecommerce-storefront-livewire's `pages/account/claim`), in the storefront layout.
 *
 * @since 1.0.0
 */

import type { AccountClaimPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { AccountShell } from '../../account/AccountShell';
import { AccountClaim } from '../../account/AccountClaim';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * The page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function AccountClaimPage({ shell, ...rest }: AccountClaimPageProps): ReactElement {
  return (
    <AccountShell shell={shell} title={shell.title}>
      <AccountClaim {...rest} />
    </AccountShell>
  );
}

AccountClaimPage.layout = storefrontLayout;
