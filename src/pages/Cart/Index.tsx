/**
 * `EcommerceStorefront/Cart/Index`: the cart page.
 *
 * The cart with its "Your cart" title (ecommerce-storefront-livewire's
 * `pages/cart`), in the storefront layout.
 *
 * @since 1.0.0
 */

import type { CartIndexPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { Cart } from '../../cart/Cart';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * The cart page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function CartIndex(props: CartIndexPageProps): ReactElement {
  return <Cart {...props} />;
}

CartIndex.layout = storefrontLayout;
