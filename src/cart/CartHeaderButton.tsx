/**
 * The header's cart button: a link to the cart with the item count, which
 * opens the cart drawer instead when the page has one.
 *
 * Mirrors ecommerce-storefront-livewire's `Cart/HeaderButton`. Opening
 * remembers the button, so the drawer hands focus back to it on close.
 *
 * @since 1.0.0
 */

import { trans_choice } from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge, Icon } from '@artisanpack-ui/react';
import type { MouseEvent, ReactElement } from 'react';

import { useStorefront } from '../useStorefront';
import { useCartDrawer } from './cartDrawerState';

/**
 * The header cart button.
 *
 * @since 1.0.0
 *
 * @returns The button.
 */
export function CartHeaderButton(): ReactElement {
  const { cart } = useStorefront();
  const drawer = useCartDrawer();

  const onClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (!drawer.available) {
      return;
    }

    event.preventDefault();
    drawer.openFrom(event.currentTarget);
  };

  return (
    <div className="ec-cart-button" data-ecommerce-cart-button="">
      {null !== cart.url ? (
        <a
          href={cart.url}
          className="apui-button"
          data-variant="ghost"
          data-color="neutral"
          data-size="sm"
          aria-label={trans_choice('Cart, :count item|Cart, :count items', cart.count, {
            count: cart.count,
          })}
          aria-haspopup="dialog"
          aria-controls="ecommerce-cart-drawer-content"
          onClick={onClick}
          data-header-action="cart"
        >
          <Icon name="shopping-bag" size="lg" />
          {cart.count > 0 ? (
            <Badge variant="solid" color="primary" size="sm" aria-hidden="true" data-cart-count="">
              {cart.count}
            </Badge>
          ) : null}
        </a>
      ) : null}
    </div>
  );
}
