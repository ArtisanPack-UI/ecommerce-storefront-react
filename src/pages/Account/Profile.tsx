/**
 * `EcommerceStorefront/Account/Profile`: the profile and notification preferences.
 *
 * The account shell titled with the page's name, around the page
 * (ecommerce-storefront-livewire's `pages/account/profile`), in the storefront layout.
 *
 * @since 1.0.0
 */

import type { AccountProfilePageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { AccountShell } from '../../account/AccountShell';
import { AccountProfile } from '../../account/AccountProfile';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * The page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function AccountProfilePage({
  shell,
  ...rest
}: AccountProfilePageProps): ReactElement {
  return (
    <AccountShell shell={shell} title={shell.title}>
      <AccountProfile {...rest} />
    </AccountShell>
  );
}

AccountProfilePage.layout = storefrontLayout;
