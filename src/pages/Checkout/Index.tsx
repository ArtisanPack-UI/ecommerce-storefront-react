/**
 * `EcommerceStorefront/Checkout/Index`: the checkout, in both layouts.
 *
 * @since 1.0.0
 */

import type { CheckoutIndexProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { Checkout } from '../../checkout/Checkout';
import { registerPaymentDrivers } from '../../checkout/payment/registerPaymentDrivers';
import { checkoutLayout } from '../../layout/StorefrontLayout';

registerPaymentDrivers();

/**
 * The checkout page, in the slim checkout layout.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function CheckoutIndex(props: CheckoutIndexProps): ReactElement {
  return <Checkout {...props} />;
}

CheckoutIndex.layout = checkoutLayout;
