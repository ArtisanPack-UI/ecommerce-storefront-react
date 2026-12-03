/**
 * A product card's quick add, as Livewire's `AddsToCart::quickAdd()`.
 *
 * Posts the product to the listing's `addToCartUrl`. The server answers
 * with a redirect back, a toast, the new cart count, and `cart.open` when
 * `cart.after_add` opens the drawer. The card's button is disabled while
 * its add is on its way.
 *
 * @since 1.0.0
 */

import type { StorefrontProductCard } from '@artisanpack-ui/ecommerce-storefront-core';
import { useState } from 'react';

import { useStorefrontRouter } from '../internal/storefrontRouter';

/**
 * The quick add state.
 *
 * @since 1.0.0
 */
export interface QuickAdd {
  /** The id of the product being added, or null. */
  pending: number | null;
  /** Adds a card's product to the cart. */
  add: (card: StorefrontProductCard) => void;
}

/**
 * Quick add for a listing.
 *
 * @since 1.0.0
 *
 * @param url - Where the add posts, or null when adding isn't available.
 * @returns The quick add state.
 */
export function useQuickAdd(url: string | null): QuickAdd {
  const [pending, setPending] = useState<number | null>(null);
  const visits = useStorefrontRouter();

  return {
    pending,
    add: (card) => {
      if (null === url || null !== pending) {
        return;
      }

      visits.post(
        url,
        { product_id: card.id },
        {
          preserveScroll: true,
          preserveState: true,
          onStart: () => setPending(card.id),
          onFinish: () => setPending(null),
        },
      );
    },
  };
}
