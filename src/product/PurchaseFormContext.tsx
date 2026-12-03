/**
 * What a purchase form needs from the page around it.
 *
 * Registered forms receive only their own props (`form.props`), as third-party
 * forms do. The product page adds the rest here: the previous request's
 * feedback (the "Added to your cart" announcement, a finished "Notify me"
 * signup) and the product's URL and variant, so the variable form can follow
 * the shopper's choice with `?variant=`. Outside a product page (a block, a
 * story) the defaults apply.
 *
 * @since 1.0.0
 */

import { createContext, useContext } from 'react';

/**
 * The purchase form's page context.
 *
 * @since 1.0.0
 */
export interface PurchaseFormContextValue {
  /** The product's name, for the steppers' labels. */
  productName: string | null;
  /** The product page's URL, without a query string. */
  productUrl: string | null;
  /** The variant in the page's `?variant=`. */
  variantId: number | null;
  /** "Added to your cart.", for the form's live region. */
  announcement: string | null;
  /** The "Notify me" signup just succeeded. */
  notifySubscribed: boolean;
  /**
   * The Add-to-Cart block's button text, replacing "Add to cart" (and the
   * grouped and bundled forms' own labels); null for the default.
   */
  buttonText?: string | null;
}

/**
 * The purchase form's page context.
 *
 * @since 1.0.0
 */
export const PurchaseFormContext = createContext<PurchaseFormContextValue>({
  productName: null,
  productUrl: null,
  variantId: null,
  announcement: null,
  notifySubscribed: false,
});

/**
 * Reads the purchase form's page context.
 *
 * @since 1.0.0
 *
 * @returns The context.
 */
export function usePurchaseFormContext(): PurchaseFormContextValue {
  return useContext(PurchaseFormContext);
}
