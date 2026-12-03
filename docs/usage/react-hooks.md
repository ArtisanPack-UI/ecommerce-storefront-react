---
title: React Hooks
menu_order: 20
meta_description: The React hooks that read the storefront page, its shared props, validation errors, the cart drawer's contents and the template.
---

# React Hooks

The storefront's components read the page through these hooks rather than through Inertia's `usePage()`. Use them in your own components too: a component you register in a [client registry](../extending/client-registries.md) then works on a storefront page and inside a [commerce block](../extending/visual-editor-blocks.md), where the page it reads may not be Inertia's.

```tsx
import { useStorefront } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function AccountLink(): ReactElement | null {
  const { account } = useStorefront();

  return null === account ? null : <a href={account.url}>{account.label}</a>;
}
```

## `useStorefrontPage()`

Returns the current page as a `StorefrontPageSnapshot`: `{ component, props, url }`.

On a storefront page that is Inertia's page. Inside a commerce block it is the block's own page when one is in effect: an island hydrated in a React root of its own, or a block whose props aren't the page's (a Single Product block on a landing page). Outside Inertia and outside a block it throws, as `usePage()` does.

```tsx
import { useStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-react';

const { component, props, url } = useStorefrontPage();
```

See [`useStorefrontPage()`](../reference/functions.md#usestorefrontpage).

## `useStorefront()`

Returns the `ecommerceStorefront` shared prop, typed as `EcommerceStorefrontSharedProps`: the locale and direction, the store, navigation, footer, header actions, account, auth, search and cart links, the SEO tags, the route groups and the queued toasts. The keys are described in the [ecommerce-storefront-inertia shared props](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/frontend/shared-props).

```tsx
import { useStorefront } from '@artisanpack-ui/ecommerce-storefront-react';

const { cart, locale, routes } = useStorefront();
```

See [`useStorefront()`](../reference/functions.md#usestorefront).

## `useStorefrontCart()`

Returns the optional `ecommerceStorefrontCart` shared prop (the cart drawer's lines and totals, `StorefrontCartDrawer`), or `null` until the drawer asks for it with a partial reload. Most components only need `useStorefront().cart`, which always carries the cart page's URL and the item count. See [Cart Drawer](cart-drawer.md).

See [`useStorefrontCart()`](../reference/functions.md#usestorefrontcart).

## `useStorefrontTemplate()`

Returns the `ecommerceStorefrontTemplate` shared prop (`StorefrontTemplate`): the visual-editor template the page renders through, or `null`. The page wrapper uses it to decide whether to draw the template's block tree. See [Visual-Editor Blocks](../extending/visual-editor-blocks.md#templated-pages).

See [`useStorefrontTemplate()`](../reference/functions.md#usestorefronttemplate).

## `usePageErrors()`

Returns the page's validation errors (Inertia's `errors` prop) keyed by field, or `{}` when there are none.

```tsx
import { usePageErrors } from '@artisanpack-ui/ecommerce-storefront-react';

const errors = usePageErrors();
const emailError = errors.email ?? null;
```

The purchase forms and reviews post with named error bags. To read one bag, use [`useErrorBag()`](../reference/functions.md#useerrorbag) with `PURCHASE_ERROR_BAG` or `REVIEW_ERROR_BAG`.

See [`usePageErrors()`](../reference/functions.md#usepageerrors).

## `useCartDrawer()`

Returns the cart drawer's state (`CartDrawerState`) from the nearest `CartDrawerProvider`: whether it is open, whether a drawer is on the page, and functions to open and close it. The storefront layout provides it on every page. See [Cart Drawer](cart-drawer.md#opening-the-drawer-from-your-own-button).

```tsx
import { useCartDrawer } from '@artisanpack-ui/ecommerce-storefront-react';

const { available, openFrom } = useCartDrawer();
```

See [`useCartDrawer()`](../reference/functions.md#usecartdrawer).

## `useRegisterCartDrawer()`

Marks a cart drawer as on the page while the calling component is mounted, so header buttons open it instead of following their link to the cart page. `CartDrawer` calls it itself. Call it only in a drawer of your own. See [Cart Drawer](cart-drawer.md#replacing-the-drawer).

See [`useRegisterCartDrawer()`](../reference/functions.md#useregistercartdrawer).

## Other hooks

These hooks belong to a single part of the storefront. They are covered with the components that use them.

| Hook | Use it for | Covered in |
| --- | --- | --- |
| `usePurchaseFormContext()` | A purchase form reading the product page around it (the product's name and URL, the variant, the last add's announcement). | [Product components](../components/product.md), [`usePurchaseFormContext()`](../reference/functions.md#usepurchaseformcontext) |
| `useStorefrontPost()` | Posting a storefront form with an error bag and a processing flag. | [`useStorefrontPost()`](../reference/functions.md#usestorefrontpost) |
| `useErrorBag()` | Reading one named error bag. | [`useErrorBag()`](../reference/functions.md#useerrorbag) |
| `useQuickAdd()` | A product card's "Add to cart". | [Catalog components](../components/catalog.md), [`useQuickAdd()`](../reference/functions.md#usequickadd) |
| `useFocusAfterChange()` | Moving focus after a cart change. | [Cart components](../components/cart.md), [`useFocusAfterChange()`](../reference/functions.md#usefocusafterchange) |
| `useCheckout()` | A checkout step reading and posting the checkout. | [Checkout components](../components/checkout.md), [`useCheckout()`](../reference/functions.md#usecheckout) |
| `usePaymentDriver()` | A payment driver's component wrapping its driver. | [Payment Drivers](../extending/payment-drivers.md#usepaymentdriver) |
| `useBlockPresentation()` | A block renderer loading a block's props. | [Visual-Editor Blocks](../extending/visual-editor-blocks.md#renderers-in-a-block-tree) |
