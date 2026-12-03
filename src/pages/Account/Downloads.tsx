/**
 * `EcommerceStorefront/Account/Downloads`: downloads and license keys.
 *
 * The account shell titled with the page's name, around the page
 * (ecommerce-storefront-livewire's `pages/account/downloads`), in the storefront layout.
 *
 * @since 1.0.0
 */

import type { AccountDownloadsPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { AccountShell } from '../../account/AccountShell';
import { AccountDownloads } from '../../account/AccountDownloads';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * The page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function AccountDownloadsPage({
  shell,
  ...rest
}: AccountDownloadsPageProps): ReactElement {
  return (
    <AccountShell shell={shell} title={shell.title}>
      <AccountDownloads {...rest} />
    </AccountShell>
  );
}

AccountDownloadsPage.layout = storefrontLayout;
