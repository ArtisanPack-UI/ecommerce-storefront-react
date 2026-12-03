---
title: Cart
menu_order: 50
meta_description: The cart page, the cart drawer, the merge prompt, line controls, order totals and the shipping estimate, with every prop.
---

# Cart

The cart components draw the cart page, the slide-out drawer and the prompt that merges a guest cart after sign-in. They read the storefront's shared props with [`useStorefront()`](../reference/functions.md#usestorefront), so render them inside a storefront page or a commerce block. Every change is an Inertia visit to a cart route under the cart page's URL; the routes and the props the server sends are described in the [Inertia storefront's cart guide](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/usage/cart).

The header's cart button is [`CartHeaderButton`](layout.md), and the drawer's open state is covered in [Cart drawer](../usage/cart-drawer.md).

## `Cart`

The cart page's body, also used by the Cart Contents block. Its root is `.ec-cart` (`data-ecommerce-cart`).

With `showTitle`, "Your cart" and the item count come first. After a removal, a bar says what was removed and offers "Undo". The lines sit in a design-system Card: a thumbnail, the name, options, the price each, any notice, the quantity stepper ([`LineControls`](#linecontrols)) and an icon-only remove, with the line total at the end. "Continue shopping" follows the lines. Beside them is the sticky order summary: the coupon form and the applied coupon as a chip, the [shipping estimate](#shippingestimate), the [totals](#ordertotals) and "Checkout". When a line can't be bought, "Checkout" is disabled with a note saying why. An empty cart is an empty-state Card with "Continue shopping".

The sections the server lists (cross-sells by default) follow the cart. Each is drawn by the component registered under its `component` key in the `cartSections` registry; see [Client registries](../extending/client-registries.md).

Each change redirects back with a new `feedback` prop. Its announcement goes to a polite live region, and focus moves to the restored line or to "Undo" when the control that had it is gone (see [`useFocusAfterChange()`](../reference/functions.md#usefocusafterchange)).

### Props

`CartProps` is `CartIndexProps` from `-core`, the cart page's own props.

| Prop | Type | Default | Description |
|---|---|---|---|
| `cart` | `StorefrontCartSummary` | Required | The lines, count, coupon, totals and whether checkout is blocked. |
| `showTitle` | `boolean` | Required | Show "Your cart" as the page's h1, with the item count. |
| `showCoupon` | `boolean` | Required | Show the coupon form. |
| `estimate` | `StorefrontCartEstimate \| null` | Required | The shipping estimate's destination, chosen rate and address format. `null` when nothing in the cart ships. |
| `countries` | `StorefrontSelectOption[]` | Required | The countries the estimate offers. |
| `urls` | `{ catalog: string \| null; checkout: string \| null }` | Required | "Continue shopping" and "Checkout". A `null` URL hides its link. |
| `sections` | `StorefrontCartSection[]` | Required | The sections below the cart, each a `cartSections` key and its props. |
| `relatedProducts` | `Record<string, StorefrontRelatedProducts>` | `undefined` | Deferred related-product suggestions by section key, read by the `related-products` section. |
| `feedback` | `StorefrontCartFeedback` | Required | What the last change did: the announcement, a removed line and a restored line. |

The `-core` types are in the [Inertia storefront's TypeScript reference](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript#cart).

### Example

A page of your own that wraps the cart:

```tsx
import type { CartIndexPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Cart, storefrontLayout } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export default function CartPage(props: CartIndexPageProps): ReactElement {
  return (
    <div className="my-cart">
      <Cart {...props} />
    </div>
  );
}

CartPage.layout = storefrontLayout;
```

See [Entry and resolver](../installation/entry-and-resolver.md) for serving a page of your own in place of a storefront page.

## `CartDrawer`

The slide-out cart, rendered once by the storefront layout. It is the design system's Drawer, a modal dialog on the end side with the class `.ec-cart-drawer` and the id [`CART_DRAWER_CONTENT_ID`](../reference/functions.md#cart_drawer_content_id), inside a `data-ecommerce-cart-drawer` wrapper. It is titled "Your cart" and described by the item count.

The header cart button opens it, and so does the server right after an add (`ecommerceStorefront.cart.open`). Its lines come in the optional `ecommerceStorefrontCart` prop. When the drawer opens without them, it asks for them with a partial reload of [`CART_DRAWER_ONLY`](../reference/functions.md#cart_drawer_only). Every change made in it reloads the same props, so the redirect back brings it up to date. On the cart page a change also reloads the page's cart.

The body holds the free-shipping meter and the lines: a 64px thumbnail, the name, options, the stepper and "Remove", and the line total. A free gift shows a "Free gift" badge and no stepper. The footer holds the subtotal, a note about shipping and tax, and "View cart" beside "Checkout". On close, focus goes back to the control that opened the drawer or, when the server opened it, to the last control focused outside it.

### Props

`CartDrawer` takes no props. It registers itself with [`useRegisterCartDrawer()`](../reference/functions.md#useregistercartdrawer) and reads its state from [`useCartDrawer()`](../reference/functions.md#usecartdrawer), so it must sit inside a [`CartDrawerProvider`](../usage/cart-drawer.md). The storefront layout provides both.

## `MergePrompt`

The prompt that merges a guest cart into the shopper's account cart after sign-in, rendered once by the storefront layout. It shows while the shared `ecommerceStorefront.cartMerge` prop is set: the design system's Dialog as an `alertdialog` with the class `.ec-merge-prompt`, inside a `data-ecommerce-cart-merge-prompt` wrapper. It explains that the two carts are in different currencies and offers the server's choices.

The shopper must choose, so the backdrop doesn't close it, there is no close button, and Escape is caught before the dialog sees it. Each choice posts its value as `resolution` to the prompt's `url`. Once answered, `cartMerge` is `null` and the prompt closes. Focus starts on the primary (solid) choice, whose id is [`MERGE_PRIMARY_ID`](../reference/functions.md#merge_primary_id).

### Props

`MergePrompt` takes no props. It reads `cartMerge` (`StorefrontCartMerge`) from the shared props.

## `LineControls`

A cart line's controls (`.ec-cart-line__controls`): the quantity stepper, then whatever you pass as children (the line's "Remove"). The cart page and the drawer both use it.

A step or a typed value is sent [`QUANTITY_COMMIT_DELAY`](../reference/functions.md#quantity_commit_delay) (500ms) after the last change, and straight away when focus leaves the controls, so typing "12" doesn't send "1" first. A quantity above `max` is sent as `max`. When the `quantity` prop changes (after the redirect back), the stepper takes the server's value.

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | Required | The stepper's id. |
| `itemName` | `string` | Required | The line's name, for the stepper's accessible labels. |
| `size` | `'xs' \| 'sm'` | Required | The stepper's size. The drawer uses `xs`, the cart page `sm`. |
| `quantity` | `number` | Required | The line's quantity, as the server has it. |
| `max` | `number` | Required | The highest quantity allowed. The lowest is 1. |
| `error` | `string \| null` | Required | The line's quantity error, shown under the stepper. |
| `disabled` | `boolean` | `false` | Disables the stepper. |
| `onCommit` | `(quantity: number) => void` | Required | Sends the new quantity. Called only when it differs from `quantity`. |
| `children` | `ReactNode` | `undefined` | Drawn after the stepper, inside the controls. |

### Example

```tsx
import type { StorefrontCartLine } from '@artisanpack-ui/ecommerce-storefront-core';
import { LineControls, cartActionUrl } from '@artisanpack-ui/ecommerce-storefront-react';
import { Button } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import type { ReactElement } from 'react';

export function MyLineControls({
  cartUrl,
  line,
}: {
  cartUrl: string;
  line: StorefrontCartLine;
}): ReactElement {
  return (
    <LineControls
      id={`my-line-${line.id}`}
      itemName={line.name}
      size="sm"
      quantity={line.quantity}
      max={line.maxQuantity}
      error={null}
      onCommit={(quantity) =>
        router.patch(cartActionUrl(cartUrl, `lines/${line.id}`), { quantity }, { preserveScroll: true })
      }
    >
      <Button
        variant="link"
        size="sm"
        onClick={() => router.delete(cartActionUrl(cartUrl, `lines/${line.id}`))}
      >
        Remove
      </Button>
    </LineControls>
  );
}
```

Pass the line's current `quantity` from the page's props, not a fixed number: `LineControls` compares each commit with it, so a stale value would skip a commit back to it.

## `OrderTotals`

An order summary's totals (`.ec-totals`): the subtotal, each discount, shipping, tax, then a divider and the total. The cart page, the checkout's order summary and a placed order's summary share it.

Labels are muted and values sit at the end. A discount reads after a minus sign, announced as "Minus"; a discount of zero reads "Free shipping". Shipping is left out when its state is `none`, shows "Free" when free, the method and price when chosen, and the pending text otherwise. Tax reads "Tax" or "Included tax", with "(estimated)" while it is an estimate; an estimated tax of zero shows the pending text. A placed order's refunds follow the total.

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `totals` | `StorefrontCartTotals \| StorefrontOrderTotals` | Required | A cart's totals, or a placed order's (which may carry `refunded`). |
| `shippingPending` | `string \| null` | `null` | Replaces "Calculated at checkout" for a shipping cost that isn't known yet. |
| `taxPending` | `string \| null` | `null` | Replaces "Calculated at checkout" for tax that isn't known yet. |

### Example

```tsx
import { __, type StorefrontCartTotals } from '@artisanpack-ui/ecommerce-storefront-core';
import { OrderTotals } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function SummaryTotals({ totals }: { totals: StorefrontCartTotals }): ReactElement {
  return <OrderTotals totals={totals} shippingPending={__('Calculated at the shipping step')} />;
}
```

## `ShippingEstimate`

The cart page's "Estimate shipping" disclosure: a native `<details class="ec-disclosure">` holding a form (`.ec-cart-estimate`) with the country, region and postcode, "Get shipping rates", and the quoted rates as radio cards. It opens by itself once rates are quoted.

Changing the country fetches its address format from `formatUrl` for the region field. The quote is a JSON request ([`postJson()`](../reference/functions.md#postjson)) to `cart/shipping-rates` under the cart URL: bad input comes back as a 422 with field errors, and a 429 shows its toasts. Choosing a rate posts it with the destination to `cart/shipping`, so the totals pick it up and it carries into checkout. The quote's live-region message goes to `onAnnounce`.

[`Cart`](#cart) draws it when the cart ships and an estimate is set.

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `estimate` | `StorefrontCartEstimate` | Required | The destination and rate chosen earlier, and the country's address format. |
| `countries` | `StorefrontSelectOption[]` | Required | The countries to offer. |
| `cartUrl` | `string` | Required | The cart page's URL. The quote and choice routes sit under it. |
| `formatUrl` | `string \| null` | Required | The `address-format` JSON route, for a country's regions. `null` keeps the format given. |
| `errors` | `Record<string, string>` | Required | The page's errors (`rate` from choosing a rate). |
| `onAnnounce` | `(message: string) => void` | Required | Called with the quote's live-region message. |
