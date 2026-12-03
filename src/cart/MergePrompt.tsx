/**
 * The prompt that merges a guest cart into the shopper's account cart after
 * sign-in, rendered once by the layout.
 *
 * Mirrors ecommerce-storefront-livewire's `Cart/MergePrompt`, from the
 * shared `ecommerceStorefront.cartMerge`: the design system's Dialog as an
 * alertdialog with its icon (the bag on a soft primary circle), title,
 * description and footer. The shopper must choose, so the backdrop doesn't
 * close it, there is no close button, and Escape is caught before the
 * dialog sees it. Each choice posts its value as `resolution` to the
 * prompt's `url`; once answered, `cartMerge` is null and the prompt closes.
 * Focus starts on the primary (solid) choice.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Dialog } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import { useEffect, useState, type ReactElement } from 'react';

import { useStorefront } from '../useStorefront';

/**
 * The primary choice's id, focused when the prompt opens.
 *
 * @since 1.0.0
 */
export const MERGE_PRIMARY_ID = 'ecommerce-cart-merge-primary';

/**
 * The cart merge prompt.
 *
 * @since 1.0.0
 *
 * @returns The prompt, inside its wrapper.
 */
export function MergePrompt(): ReactElement {
  const { cartMerge } = useStorefront();
  const [pending, setPending] = useState(false);
  const open = null !== cartMerge && undefined !== cartMerge;

  // The dialog focuses its first button; the primary action is focused once it has.
  useEffect(() => {
    if (!open) {
      return;
    }

    const timer = setTimeout(() => document.getElementById(MERGE_PRIMARY_ID)?.focus(), 80);

    return () => clearTimeout(timer);
  }, [open]);

  // Escape can't dismiss it: catch it before the dialog does.
  useEffect(() => {
    if (!open) {
      return;
    }

    const swallow = (event: KeyboardEvent): void => {
      if ('Escape' === event.key) {
        event.stopPropagation();
        event.preventDefault();
      }
    };

    window.addEventListener('keydown', swallow, true);

    return () => window.removeEventListener('keydown', swallow, true);
  }, [open]);

  const resolve = (resolution: string): void => {
    if (!open) {
      return;
    }

    setPending(true);
    router.post(
      cartMerge.url,
      { resolution },
      { preserveScroll: true, onFinish: () => setPending(false) },
    );
  };

  return (
    <div data-ecommerce-cart-merge-prompt="">
      {open ? (
        <Dialog
          id="ecommerce-cart-merge"
          open
          role="alertdialog"
          color="primary"
          icon="shopping-bag"
          hideClose
          className="ec-merge-prompt"
          title={__('Combine your carts?')}
          description={__(
            'The cart you filled before signing in is in :guest, but the cart saved to your account is in :account.',
            { guest: cartMerge.guestCurrency, account: cartMerge.accountCurrency },
          )}
          footer={cartMerge.choices.map((choice) => (
            <Button
              key={choice.value}
              variant={choice.variant}
              color={'solid' === choice.variant ? 'primary' : 'neutral'}
              id={'solid' === choice.variant ? MERGE_PRIMARY_ID : undefined}
              disabled={pending}
              onClick={() => resolve(choice.value)}
              data-merge-choice={choice.value}
            >
              {choice.label}
            </Button>
          ))}
        >
          <div id="ecommerce-cart-merge-details" className="ec-merge-prompt__details">
            <p>
              {__(
                'Choose the currency for your combined cart. Prices are worked out again in that currency.',
              )}
            </p>
            <p className="ec-merge-prompt__note">
              {__(
                "Don't merge keeps your saved cart and discards the items added before signing in.",
              )}
            </p>
          </div>
        </Dialog>
      ) : null}
    </div>
  );
}
