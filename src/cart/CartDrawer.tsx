/**
 * The slide-out cart drawer, rendered once by the layout.
 *
 * Mirrors ecommerce-storefront-livewire's `Cart/Drawer`: the design
 * system's Drawer, a modal dialog on the end side, titled "Your cart" and
 * described by the item count. The header cart button opens it, and so does
 * the server right after an add (`ecommerceStorefront.cart.open`). Its
 * lines come in the optional `ecommerceStorefrontCart` prop, asked for with
 * a partial reload when it opens; every change made in it reloads the same
 * props, so the redirect back brings it up to date.
 *
 * The body holds the free-shipping meter and the lines (a 64px thumbnail,
 * the name, options, the stepper and "Remove", the line total); a free gift
 * shows a "Free gift" badge and no stepper. The footer holds the subtotal,
 * the note about shipping and tax, and "View cart" beside "Checkout".
 *
 * Focus moves back to the control that opened it on close or, when the
 * drawer opened from the server, to the last control focused outside it.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type StorefrontCartDrawer,
  type StorefrontCartLine,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge, Button, Drawer, Icon, Progress } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactElement } from 'react';

import { EmptyState } from '../components/EmptyState';
import { Money } from '../components/Money';
import {
  usePageErrors,
  useStorefront,
  useStorefrontCart,
  useStorefrontPage,
} from '../useStorefront';
import { CART_DRAWER_ONLY, cartActionUrl, cartWriteOnly } from './cartRoutes';
import { useCartDrawer, useRegisterCartDrawer } from './cartDrawerState';
import { LineControls } from './LineControls';
import { useFocusAfterChange } from './useFocusAfterChange';

/**
 * The drawer panel's id, which the header cart button controls.
 *
 * @since 1.0.0
 */
export const CART_DRAWER_CONTENT_ID = 'ecommerce-cart-drawer-content';

/**
 * Props for one drawer line.
 */
interface DrawerLineProps {
  line: StorefrontCartLine;
  cartUrl: string | null;
  error: string | null;
  removing: boolean;
  onRemove: (line: StorefrontCartLine) => void;
}

/**
 * One line in the drawer.
 *
 * @param props - The line and its callbacks.
 * @returns The line.
 */
function DrawerLine({ line, cartUrl, error, removing, onRemove }: DrawerLineProps): ReactElement {
  const writeOnly = cartWriteOnly(useStorefrontPage().component);
  const remove = (
    <Button
      variant="link"
      color="neutral"
      size="sm"
      aria-label={__('Remove :name', { name: line.name })}
      disabled={removing}
      onClick={() => onRemove(line)}
      data-cart-line-remove=""
    >
      {__('Remove')}
    </Button>
  );

  return (
    <li className="ec-cart-line" data-cart-line={line.id}>
      <span className="ec-cart-line__thumb">
        {null !== line.image ? (
          <img
            src={line.image.url}
            {...(null !== line.image.srcset ? { srcSet: line.image.srcset, sizes: '64px' } : {})}
            width={64}
            height={64}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : null}
      </span>

      <div className="ec-cart-line__body">
        <div className="ec-cart-line__head">
          <h3 className="ec-cart-line__name">
            {null !== line.url ? <a href={line.url}>{line.name}</a> : line.name}
          </h3>

          {line.free ? (
            <span className="ec-cart-line__total" data-cart-line-total="">
              {__('Free')}
            </span>
          ) : (
            <Money money={line.total} className="ec-cart-line__total" data-cart-line-total="" />
          )}
        </div>

        {line.options.length > 0 ? (
          <p className="ec-cart-line__options">{line.options.join(' · ')}</p>
        ) : null}

        {null !== line.unsellable ? (
          <p
            className="ec-cart-line__problem"
            data-cart-line-unsellable=""
            {...(line.short ? { 'data-cart-line-short': '' } : {})}
          >
            {line.unsellable}
          </p>
        ) : null}

        {line.free ? (
          <Badge variant="soft" color="success" size="sm" leadingIcon="gift" data-cart-line-free="">
            {__('Free gift')}
          </Badge>
        ) : null === line.unsellable || line.short ? (
          <LineControls
            id={`ec-drawer-quantity-${line.id}`}
            itemName={line.name}
            size="xs"
            quantity={line.quantity}
            max={line.maxQuantity}
            error={error}
            onCommit={(quantity) => {
              if (null === cartUrl) {
                return;
              }

              router.patch(
                cartActionUrl(cartUrl, `lines/${line.id}`),
                { quantity },
                { only: writeOnly, preserveScroll: true, preserveState: true },
              );
            }}
          >
            {remove}
          </LineControls>
        ) : (
          <div className="ec-cart-line__controls">{remove}</div>
        )}
      </div>
    </li>
  );
}

/**
 * The drawer's footer.
 *
 * @param props - The cart.
 * @returns The footer.
 */
function DrawerFooter({ cart }: { cart: StorefrontCartDrawer }): ReactElement {
  const blocked = cart.checkoutBlocked;

  return (
    <div className="ec-cart-drawer__footer">
      <div className="ec-cart-drawer__subtotal">
        <span>{__('Subtotal')}</span>
        <Money money={cart.totals?.subtotal ?? null} data-cart-subtotal="" />
      </div>
      <p className="ec-cart-drawer__note">{__('Shipping and tax are calculated at checkout.')}</p>

      {null !== blocked ? (
        <p className="ec-cart-drawer__blocked" data-cart-drawer-blocked="">
          {'short' === blocked
            ? __('Lower the quantities marked to check out.')
            : __("Remove the items that can't be bought to check out.")}
        </p>
      ) : null}

      <div className="ec-cart-drawer__actions">
        {null !== cart.urls.cart ? (
          <Button variant="outline" color="neutral" href={cart.urls.cart} data-cart-drawer-view="">
            {__('View cart')}
          </Button>
        ) : null}

        {null === blocked && null !== cart.urls.checkout ? (
          <Button href={cart.urls.checkout} color="primary" data-cart-drawer-checkout="">
            {__('Checkout')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The cart drawer.
 *
 * @since 1.0.0
 *
 * @returns The drawer.
 */
export function CartDrawer(): ReactElement {
  useRegisterCartDrawer();

  const shared = useStorefront();
  const cart = useStorefrontCart();
  const errors = usePageErrors();
  const { open, setOpen, opener: openerRef } = useCartDrawer();
  const panel = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [removing, setRemoving] = useState<number | null>(null);
  const [undoing, setUndoing] = useState(false);
  const count = null === cart ? shared.cart.count : cart.count;
  const cartUrl = cart?.urls.cart ?? shared.cart.url;
  const catalogUrl = cart?.urls.catalog ?? shared.routes.storefront.base;
  const feedback = cart?.feedback ?? null;
  // On the cart page a drawer change reloads the page's cart too.
  const writeOnly = cartWriteOnly(useStorefrontPage().component);

  useFocusAfterChange(panel, feedback, `#${CART_DRAWER_CONTENT_ID}`);

  // The lines are listed once the drawer opens: ask for them when they
  // didn't come with the page.
  useEffect(() => {
    if (open && null === cart) {
      router.reload({ only: CART_DRAWER_ONLY });
    }
  }, [open, cart]);

  // The last control focused outside the drawer, for when it opened from the
  // server and nothing opened it.
  useEffect(() => {
    const remember = (event: FocusEvent): void => {
      const target = event.target;

      if (
        target instanceof HTMLElement &&
        !document.getElementById(CART_DRAWER_CONTENT_ID)?.contains(target)
      ) {
        returnTo.current = target;
      }
    };

    window.addEventListener('focusin', remember);

    return () => window.removeEventListener('focusin', remember);
  }, []);

  const close = (): void => {
    setOpen(false);

    const target = openerRef.current ?? returnTo.current;

    openerRef.current = null;

    setTimeout(() => {
      if (
        null !== target &&
        target.isConnected &&
        (null === document.activeElement ||
          document.activeElement === document.body ||
          document.getElementById(CART_DRAWER_CONTENT_ID)?.contains(document.activeElement))
      ) {
        target.focus();
      }
    }, 50);
  };

  const onRemove = (line: StorefrontCartLine): void => {
    if (null === cartUrl) {
      return;
    }

    setRemoving(line.id);
    router.delete(cartActionUrl(cartUrl, `lines/${line.id}`), {
      only: writeOnly,
      preserveScroll: true,
      preserveState: true,
      onFinish: () => setRemoving(null),
    });
  };

  const undo = (): void => {
    if (null === cartUrl) {
      return;
    }

    setUndoing(true);
    router.post(
      cartActionUrl(cartUrl, 'undo'),
      {},
      {
        only: writeOnly,
        preserveScroll: true,
        preserveState: true,
        onFinish: () => setUndoing(false),
      },
    );
  };

  const lines = cart?.lines ?? [];
  const loaded = null !== cart;

  let body: ReactElement;

  if (!loaded && count > 0) {
    body = (
      <div className="ec-cart-drawer__loading" aria-busy="true" data-cart-loading="">
        <p>{__('Loading…')}</p>
      </div>
    );
  } else if (0 === lines.length) {
    body = (
      <EmptyState
        icon="shopping-bag"
        title={__('Your cart is empty')}
        size="sm"
        headingLevel={3}
        className="ec-cart-drawer__empty"
        live
        data-cart-empty=""
      >
        {null !== catalogUrl ? (
          <Button variant="outline" color="neutral" size="sm" href={catalogUrl}>
            {__('Continue shopping')}
          </Button>
        ) : null}
      </EmptyState>
    );
  } else {
    body = (
      <>
        {null !== cart && null !== cart.freeShipping ? (
          <div
            className="ec-cart-drawer__shipping"
            data-cart-free-shipping=""
            {...(cart.freeShipping.unlocked ? { 'data-unlocked': '' } : {})}
          >
            <p id="ecommerce-cart-drawer-shipping" className="ec-cart-drawer__shipping-text">
              <Icon name="truck" />
              <span>
                {cart.freeShipping.unlocked
                  ? __("You've unlocked free shipping")
                  : __('Add :amount more for free shipping', {
                      amount: cart.freeShipping.remaining ?? '',
                    })}
              </span>
            </p>
            <Progress
              value={cart.freeShipping.percent}
              color="success"
              size="sm"
              aria-labelledby="ecommerce-cart-drawer-shipping"
            />
          </div>
        ) : null}

        <ul className="ec-cart-drawer__lines" data-cart-lines="">
          {lines.map((line) => (
            <DrawerLine
              key={line.id}
              line={line}
              cartUrl={cartUrl}
              error={errors[`quantities.${line.id}`] ?? null}
              removing={removing === line.id}
              onRemove={onRemove}
            />
          ))}
        </ul>
      </>
    );
  }

  return (
    <div data-ecommerce-cart-drawer="">
      <Drawer
        id={CART_DRAWER_CONTENT_ID}
        side="end"
        className="ec-cart-drawer"
        title={__('Your cart')}
        description={trans_choice(':count item|:count items', count, { count })}
        closeLabel={__('Close cart')}
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
        footer={
          loaded && lines.length > 0 && null !== cart ? <DrawerFooter cart={cart} /> : undefined
        }
      >
        <div id="ecommerce-cart-drawer-panel" className="ec-cart-drawer__panel" ref={panel}>
          <p className="apui-sr-only" role="status" aria-live="polite" aria-atomic="true">
            {feedback?.announcement ?? ''}
          </p>

          {null !== feedback && null !== feedback.removedLine && feedback.removedLine.undoable ? (
            <div className="ec-cart-drawer__undo" data-cart-undo="">
              <span>
                {__(':name was removed from your cart.', { name: feedback.removedLine.name })}
              </span>
              <Button
                variant="outline"
                color="neutral"
                size="sm"
                disabled={undoing}
                onClick={undo}
                data-cart-undo-button=""
              >
                {__('Undo')}
              </Button>
            </div>
          ) : null}

          {body}
        </div>
      </Drawer>
    </div>
  );
}
