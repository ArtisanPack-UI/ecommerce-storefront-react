/**
 * `EcommerceStorefront/Order/Confirmation`: the order confirmation page.
 *
 * The confirmation with "Thank you for your order" as its title
 * (ecommerce-storefront-livewire's `pages/confirmation`), in the storefront
 * layout.
 *
 * @since 1.0.0
 */

import type { OrderConfirmationPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { storefrontLayout } from '../../layout/StorefrontLayout';
import { OrderConfirmation } from '../../order/OrderConfirmation';

/**
 * The page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function OrderConfirmationPage(props: OrderConfirmationPageProps): ReactElement {
  return <OrderConfirmation {...props} showTitle />;
}

OrderConfirmationPage.layout = storefrontLayout;
