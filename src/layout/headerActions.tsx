/**
 * The header's built-in action slots, registered in the `headerActions`
 * client registry under the keys the server names: `currency`, `account`
 * and `cart`. A satellite registers its own (a wishlist) the same way, and
 * replaces a built-in by registering under its key.
 *
 * Each action component gets `action`, the `{ key, component }` entry from
 * `ecommerceStorefront.headerActions`.
 *
 * @since 1.0.0
 */

import type { StorefrontHeaderAction } from '@artisanpack-ui/ecommerce-storefront-core';
import { Button } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { CartHeaderButton } from '../cart/CartHeaderButton';
import { CurrencySwitcher } from '../components/CurrencySwitcher';
import { addBuiltInRegistration, type ReactStorefrontRegistries } from '../registries';
import { useStorefront } from '../useStorefront';

/**
 * The props every header action receives.
 *
 * @since 1.0.0
 */
export interface HeaderActionProps {
  action: StorefrontHeaderAction;
}

/**
 * The account link for a signed-in shopper, else "Sign in"; nothing when
 * neither route exists.
 *
 * @since 1.0.0
 *
 * @returns The link.
 */
export function AccountAction(): ReactElement | null {
  const { account } = useStorefront();

  if (null === account) {
    return null;
  }

  return (
    <Button
      variant="ghost"
      color="neutral"
      size="sm"
      iconOnly
      leadingIcon="user"
      href={account.url}
      aria-label={account.label}
      data-header-action="account"
    />
  );
}

/**
 * The header's currency switcher.
 *
 * @since 1.0.0
 *
 * @returns The switcher.
 */
export function CurrencyAction(): ReactElement {
  return <CurrencySwitcher placement="header" />;
}

/**
 * Registers the built-in header actions, through
 * {@link registerHeaderActionBuiltIns}.
 *
 * @since 1.0.0
 *
 * @param registries - The registries.
 */
export function registerHeaderActions(registries: ReactStorefrontRegistries): void {
  registries.headerActions.register('currency', CurrencyAction, { position: 10 });
  registries.headerActions.register('account', AccountAction, { position: 20 });
  registries.headerActions.register('cart', CartHeaderButton, { position: 30 });
}

let headerActionsAdded = false;

/**
 * Adds the built-in header actions once.
 *
 * @since 1.0.0
 */
export function registerHeaderActionBuiltIns(): void {
  if (headerActionsAdded) {
    return;
  }

  headerActionsAdded = true;
  addBuiltInRegistration(registerHeaderActions);
}
