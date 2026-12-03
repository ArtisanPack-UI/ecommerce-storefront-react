/**
 * `EcommerceStorefront/Order/Lookup`: the guest order lookup.
 *
 * The lookup with "Find your order" as its title
 * (ecommerce-storefront-livewire's `pages/lookup`), in the storefront
 * layout.
 *
 * @since 1.0.0
 */

import type { OrderLookupPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { storefrontLayout } from '../../layout/StorefrontLayout';
import { OrderLookup } from '../../order/OrderLookup';

/**
 * The page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function OrderLookupPage(props: OrderLookupPageProps): ReactElement {
  return <OrderLookup {...props} showTitle />;
}

OrderLookupPage.layout = storefrontLayout;
