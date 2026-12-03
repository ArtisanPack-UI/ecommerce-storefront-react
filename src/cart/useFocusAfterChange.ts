/**
 * Moves focus after a cart line is removed or put back, when the control
 * that had it is gone.
 *
 * Mirrors ecommerce-storefront-livewire's `cart/partials/focus-after-change`:
 * to the restored line's "Remove", else to "Undo", else to `fallback`. It
 * runs once per change (each redirect back brings a new `feedback`), and
 * only when focus was lost, never taking it from a control the shopper has
 * since moved to.
 *
 * @since 1.0.0
 */

import type { StorefrontCartFeedback } from '@artisanpack-ui/ecommerce-storefront-core';
import { useEffect, useRef, type RefObject } from 'react';

/**
 * Whether focus is lost: on the body, or nowhere.
 *
 * @returns True when nothing has focus.
 */
function focusLost(): boolean {
  return null === document.activeElement || document.activeElement === document.body;
}

/**
 * Moves focus after a line change.
 *
 * @since 1.0.0
 *
 * @param root - The cart's container.
 * @param feedback - What the last change did.
 * @param fallback - A selector for the last resort, searched in the root then the document.
 */
export function useFocusAfterChange(
  root: RefObject<HTMLElement | null>,
  feedback: StorefrontCartFeedback | null,
  fallback: string,
): void {
  const handled = useRef<StorefrontCartFeedback | null>(null);

  useEffect(() => {
    if (
      null === feedback ||
      handled.current === feedback ||
      (null === feedback.removedLine && null === feedback.restoredLineId)
    ) {
      return;
    }

    handled.current = feedback;

    const timer = setTimeout(() => {
      if (!focusLost()) {
        return;
      }

      const scope: ParentNode = root.current ?? document;
      const target =
        (null === feedback.restoredLineId
          ? null
          : scope.querySelector<HTMLElement>(
              `[data-cart-line="${feedback.restoredLineId}"] [data-cart-line-remove]`,
            )) ??
        scope.querySelector<HTMLElement>('[data-cart-undo-button]') ??
        scope.querySelector<HTMLElement>(fallback) ??
        document.querySelector<HTMLElement>(fallback);

      target?.focus();
    });

    return () => clearTimeout(timer);
  }, [feedback, root, fallback]);
}
