/**
 * Every built-in client registration, added before the first page renders.
 *
 * `ap.ecommerceStorefront.register` fires once, when the first storefront
 * page renders, and satellites replace, wrap or remove built-ins there. Pages
 * load on demand, so built-ins added by a page's own chunk would arrive after
 * the hook when the shopper starts on another page: a satellite's
 * `unregister('reviews')` would be undone and `get('simple')` would find
 * nothing. So the page wrapper ({@link withStorefrontPage}) adds them all
 * first, at the cost of a bigger main chunk. The modules that draw the
 * registries still register themselves too (once), for stories, tests and
 * blocks that render them outside a page.
 *
 * @since 1.0.0
 */

import { registerCartBuiltIns } from './cart/builtIns';
// Checkout (#6)
import { registerPaymentDrivers } from './checkout/payment/registerPaymentDrivers';
import { registerHeaderActionBuiltIns } from './layout/headerActions';
import { registerProductBuiltIns } from './product/builtIns';

/**
 * Adds every built-in registration (once each).
 *
 * @since 1.0.0
 */
export function registerBuiltIns(): void {
  registerHeaderActionBuiltIns();
  registerProductBuiltIns();
  registerCartBuiltIns();
  // Checkout (#6)
  registerPaymentDrivers();
}
