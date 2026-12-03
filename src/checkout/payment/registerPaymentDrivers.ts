/**
 * The core payment drivers' registration.
 *
 * @since 1.0.0
 */

import { addBuiltInRegistration } from '../../registries';
import { RedirectPayment } from './RedirectPayment';
import { StripePayment } from './StripePayment';

/**
 * The core drivers, by `paymentDrivers` registry key.
 *
 * @since 1.0.0
 */
export const CORE_PAYMENT_DRIVERS = {
  'stripe-payment-element': StripePayment,
  redirect: RedirectPayment,
} as const;

let registered = false;

/**
 * Adds the core payment drivers (`stripe-payment-element` and `redirect`)
 * to the `paymentDrivers` registry. A satellite that registered its own
 * component under one of these keys first keeps it.
 *
 * @since 1.0.0
 */
export function registerPaymentDrivers(): void {
  if (registered) {
    return;
  }

  registered = true;
  addBuiltInRegistration((registries) => {
    let position = 10;

    for (const [key, component] of Object.entries(CORE_PAYMENT_DRIVERS)) {
      registries.paymentDrivers.register(key, component, { position });
      position += 10;
    }
  });
}
