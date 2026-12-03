---
title: Cart Drawer
menu_order: 40
meta_description: How the React storefront's cart drawer opens, loads its lines and returns focus, and how to open it from your own button or draw it outside the layout.
---

# Cart Drawer

The cart drawer slides in from the end side with the shopper's cart. The layout renders it once, with the provider that holds its open state, so the drawer stays open across visits and any button on the page can open it. What shoppers see in the drawer is described in the [ecommerce-storefront-inertia cart docs](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/usage/cart). The `CartDrawer` and `CartHeaderButton` components are documented in [Cart components](../components/cart.md).

## How it works

- **The provider.** `StorefrontLayout` wraps the page in `CartDrawerProvider`, which keeps the open state and the element that opened the drawer.
- **The drawer registers itself.** `CartDrawer` calls `useRegisterCartDrawer()`, which marks a drawer as available while it is mounted.
- **The header button.** `CartHeaderButton` is a link to the cart page. When a drawer is available it opens the drawer instead, and remembers itself as the opener.
- **After an add.** When a response's `ecommerceStorefront.cart.open` is `true` (the server sends it after an add to cart that asks for it), the layout opens the drawer. Props restored from history don't reopen it.
- **Lines load on open.** The page's props carry only the cart's URL and item count. When the drawer opens without its lines, it asks for them with a partial reload of `ecommerceStorefront` and `ecommerceStorefrontCart` (`CART_DRAWER_ONLY`). Every change made in the drawer reloads the same props; on the cart page it reloads the cart page's props too.
- **Focus.** On close, focus goes back to the element that opened the drawer. When the server opened it, focus goes back to the last control focused outside the drawer.

## Opening the drawer from your own button

Read the drawer's state with [`useCartDrawer()`](../reference/functions.md#usecartdrawer). Call `openFrom()` with your button, so focus returns to it on close. Keep a link to the cart page as the fallback for when no drawer is on the page:

```tsx
import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  CART_DRAWER_CONTENT_ID,
  useCartDrawer,
  useStorefront,
} from '@artisanpack-ui/ecommerce-storefront-react';
import type { MouseEvent, ReactElement } from 'react';

export function MiniCartLink(): ReactElement | null {
  const { cart } = useStorefront();
  const drawer = useCartDrawer();

  if (null === cart.url) {
    return null;
  }

  const onClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (!drawer.available) {
      return;
    }

    event.preventDefault();
    drawer.openFrom(event.currentTarget);
  };

  return (
    <a href={cart.url} aria-haspopup="dialog" aria-controls={CART_DRAWER_CONTENT_ID} onClick={onClick}>
      {__('Cart')}
    </a>
  );
}
```

`CART_DRAWER_CONTENT_ID` is the drawer panel's id, `ecommerce-cart-drawer-content`.

### `CartDrawerState`

| Key | Type | Description |
| --- | --- | --- |
| `open` | `boolean` | Whether the drawer is open. |
| `setOpen` | `(open: boolean) => void` | Opens or closes the drawer. |
| `available` | `boolean` | Whether a drawer is on the page to open. |
| `setAvailable` | `(available: boolean) => void` | Marks a drawer as on the page, or gone. `useRegisterCartDrawer()` calls it. |
| `opener` | `RefObject<HTMLElement \| null>` | The element that opened the drawer, for focus to go back to. |
| `openFrom` | `(opener: HTMLElement \| null) => void` | Opens the drawer and remembers the element that opened it. |

Outside a `CartDrawerProvider` the hook returns a closed, unavailable state whose functions do nothing.

## `CartDrawerProvider`

Provides the drawer's state to everything inside it. The layout renders it, so you only need it when you draw `CartDrawer`, `CartHeaderButton` or your own drawer outside the layout: in a story, a test or a block.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | Required | The content that reads the drawer's state. |
| `openRequested` | `boolean` | `false` | Starts the drawer open, and opens it again whenever it turns `true`. For a drawer drawn on its own. Inside the layout, leave it out: the layout opens the drawer itself for each fresh `cart.open`. |

```tsx
import {
  CartDrawer,
  CartDrawerProvider,
  CartHeaderButton,
  Toaster,
} from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function HeaderCart(): ReactElement {
  return (
    <CartDrawerProvider>
      <CartHeaderButton />
      <CartDrawer />
      <Toaster />
    </CartDrawerProvider>
  );
}
```

The drawer and the button read the storefront's shared props, so this still has to render on a page that shares them, or inside a `StorefrontBlockRoot` (see [Visual-Editor Blocks](../extending/visual-editor-blocks.md#storefrontblockroot)).

## Replacing the drawer

The storefront layout always renders `CartDrawer`. To change the header's cart button, register your own component under the `cart` key of the `headerActions` registry (see [Client Registries](../extending/client-registries.md#headeractions)).

Outside the layout (a page with its own layout, or a block), you can render a drawer of your own inside a `CartDrawerProvider`. Call [`useRegisterCartDrawer()`](../reference/functions.md#useregistercartdrawer) in it so header buttons open it, and read `open` and `setOpen` from `useCartDrawer()`. Load its lines with a partial reload of `CART_DRAWER_ONLY` and read them with `useStorefrontCart()`:

```tsx
import { __, trans_choice } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  CART_DRAWER_CONTENT_ID,
  CART_DRAWER_ONLY,
  useCartDrawer,
  useRegisterCartDrawer,
  useStorefrontCart,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { Button, Drawer, Loading } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';

export function SlimCartDrawer(): ReactElement {
  useRegisterCartDrawer();

  const { open, setOpen, opener } = useCartDrawer();
  const cart = useStorefrontCart();
  const [tried, setTried] = useState(false);
  const focusedBefore = useRef<HTMLElement | null>(null);

  const load = useCallback(() => {
    setTried(false);
    router.reload({ only: CART_DRAWER_ONLY, onFinish: () => setTried(true) });
  }, []);

  useEffect(() => {
    if (open && null === cart) {
      load();
    }
  }, [open, cart, load]);

  // Return focus when the drawer closes: to the button that opened it with
  // openFrom(), or else to what had focus when it opened (from the server).
  useEffect(() => {
    if (open) {
      const active = document.activeElement;
      const inDrawer = document.getElementById(CART_DRAWER_CONTENT_ID)?.contains(active) ?? false;

      focusedBefore.current = active instanceof HTMLElement && !inDrawer ? active : null;

      return;
    }

    const target = opener.current ?? focusedBefore.current;

    opener.current = null;
    focusedBefore.current = null;

    if (null !== target && target.isConnected) {
      target.focus();
    }
  }, [open, opener]);

  return (
    <Drawer
      id={CART_DRAWER_CONTENT_ID}
      side="end"
      title={__('Your cart')}
      closeLabel={__('Close cart')}
      open={open}
      onOpenChange={setOpen}
    >
      {null !== cart ? (
        <p>{trans_choice(':count item|:count items', cart.count, { count: cart.count })}</p>
      ) : tried ? (
        <div role="alert">
          <p>{__("Your cart couldn't be loaded.")}</p>
          <Button variant="outline" size="sm" onClick={load}>
            {__('Try again')}
          </Button>
        </div>
      ) : (
        <Loading label={__('Loading your cart…')} />
      )}
    </Drawer>
  );
}
```

The design system's `Drawer` is a modal dialog: it traps focus while open and closes on Escape, the backdrop or its close button. A drawer opened through `open` rather than its own trigger doesn't know which control opened it, so the example returns focus itself when it closes: to the `opener` that header buttons record with `openFrom()`, or, for a drawer the server opened, to whatever had focus before it opened. Give it `CART_DRAWER_CONTENT_ID`, the id the header's cart buttons point `aria-controls` at.

A failed reload leaves `cart` empty and changes neither `open` nor `cart`, so the effect won't ask again by itself. `onFinish` runs after any reload, so a cart that's still missing then means it failed, and the drawer offers to try again.

> **Note:** Two drawers on one page share the same open state, so both open together. Draw your own drawer only where `CartDrawer` isn't rendered.
