---
title: Functions
menu_order: 10
meta_description: Every function, hook and constant exported by @artisanpack-ui/ecommerce-storefront-react, with parameters, return values and examples.
---

# Functions

Every function, hook and constant the package exports, grouped by area. Components are documented on the [Components](../components.md) pages, and types in [TypeScript](typescript.md). Everything here is imported from the package root:

```ts
import { useStorefront, registerStorefrontIcons } from '@artisanpack-ui/ecommerce-storefront-react';
```

Hooks (`use…`) follow React's rules of hooks: call them from a component or another hook. Functions documented as "for tests" reset module state and aren't meant for app code.

## Pages and resolver

### `createEcommerceStorefrontResolver()`

Builds an Inertia page resolver for the storefront's pages. Each resolved page is wrapped with [`withStorefrontPage()`](#withstorefrontpage) and cached by name.

| Parameter | Type | Description |
|---|---|---|
| `options` | `EcommerceStorefrontResolverOptions` | Optional. `fallback(name)` draws a storefront page name this package has no page for, instead of rejecting. |

**Returns:** `(name: string) => Promise<StorefrontPageComponent>`. It rejects with `EcommerceStorefrontPageNotFoundError` (from `-core`) for an unknown name when there is no fallback.

**Since:** 1.0.0

```tsx
import { createEcommerceStorefrontResolver } from '@artisanpack-ui/ecommerce-storefront-react';

import MyWishlistPage from './Pages/Wishlist';

const resolve = createEcommerceStorefrontResolver({
  fallback: (name) => {
    if ('EcommerceStorefront/Wishlist/Index' === name) {
      return MyWishlistPage;
    }

    throw new Error(`Unknown page ${name}`);
  },
});
```

See [Entry and resolver](../installation/entry-and-resolver.md).

### `resolveEcommerceStorefrontPage()`

Resolves an `EcommerceStorefront/…` page name to its page component. It is `createEcommerceStorefrontResolver()` with no options. Hand it to `createInertiaApp({ resolve })`.

| Parameter | Type | Description |
|---|---|---|
| `name` | `string` | The page name Inertia asks for. |

**Returns:** `Promise<StorefrontPageComponent>`. Unknown names reject with `EcommerceStorefrontPageNotFoundError`.

**Since:** 1.0.0

```tsx
import { createInertiaApp } from '@inertiajs/react';
import { resolveEcommerceStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-react';
import { createRoot } from 'react-dom/client';

createInertiaApp({
  resolve: (name) => resolveEcommerceStorefrontPage(name),
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
```

See [Entry and resolver](../installation/entry-and-resolver.md).

### `PAGES`

Every page this package draws, keyed by the page name without the `EcommerceStorefront/` prefix. Each value loads the page module on demand, so a host only downloads the screens a shopper visits.

**Type:** `Record<string, PageLoader<StorefrontPageComponent>>`

The keys are `Catalog/Index`, `Catalog/CategoryShow`, `Catalog/TagShow`, `Search/Index`, `Product/Show`, `Cart/Index`, `Checkout/Index`, `Order/Confirmation`, `Order/Lookup`, `Account/OrderShow`, `Account/Dashboard`, `Account/Orders`, `Account/Addresses`, `Account/Downloads`, `Account/Profile` and `Account/Claim`.

**Since:** 1.0.0

See [Entry and resolver](../installation/entry-and-resolver.md) and [Pages and layouts](../usage/pages-and-layouts.md).

### `withStorefrontPage()`

Wraps a page so it creates the client registries (firing `ap.ecommerceStorefront.register` once, after the built-ins are added) and passes its props through the `ap.ecommerceStorefront.pageProps` filter before it renders. A page rendered through a visual-editor template draws the template's block tree instead, once a template renderer is set. The wrapper keeps the page's `layout`.

| Parameter | Type | Description |
|---|---|---|
| `pageName` | `string` | The page name the wrapper serves. |
| `Page` | `StorefrontPageComponent<TProps>` | The page component. |

**Returns:** `StorefrontPageComponent<TProps>`, the wrapped page.

**Since:** 1.0.0

See [Pages and layouts](../usage/pages-and-layouts.md).

### `filterPageProps()`

Applies the `ap.ecommerceStorefront.pageProps` filter to a page's props. A filter that returns something other than an object is ignored, so a broken callback can't blank the page.

| Parameter | Type | Description |
|---|---|---|
| `props` | `TProps` | The page's props. |
| `pageName` | `string` | The page name, such as `EcommerceStorefront/Product/Show`. |

**Returns:** `TProps`, the filtered props.

**Since:** 1.0.0

See [Pages and layouts](../usage/pages-and-layouts.md).

### `storefrontLayout()`

The persistent layout storefront pages assign: `Page.layout = storefrontLayout`. It is an arrow function on purpose: Inertia 3 treats a layout with a `prototype` as a layout component and passes it the page props, while a one-argument arrow function is called with the page element, as Inertia 2 always does.

| Parameter | Type | Description |
|---|---|---|
| `page` | `ReactNode` | The page element. |

**Returns:** `ReactElement`, the page in the storefront layout.

**Since:** 1.0.0

```tsx
import { storefrontLayout } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export default function StoreLocator(): ReactElement {
  return <h1>Find a store</h1>;
}

StoreLocator.layout = storefrontLayout;
```

See [Pages and layouts](../usage/pages-and-layouts.md).

### `checkoutLayout()`

The checkout's persistent layout: the slim secure header and no footer. An arrow function for the same reason as [`storefrontLayout()`](#storefrontlayout).

| Parameter | Type | Description |
|---|---|---|
| `page` | `ReactNode` | The page element. |

**Returns:** `ReactElement`, the page in the checkout layout.

**Since:** 1.0.0

See [Pages and layouts](../usage/pages-and-layouts.md).

## Shared props hooks

### `useStorefront()`

The `ecommerceStorefront` shared prop every storefront page receives: the locale, routes, cart count, toasts and the rest.

**Returns:** `EcommerceStorefrontSharedProps` (from `-core`).

**Since:** 1.0.0

```tsx
import { useStorefront } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function CartCount(): ReactElement {
  const { cart } = useStorefront();

  return <span>{cart.count}</span>;
}
```

See [React hooks](../usage/react-hooks.md).

### `useStorefrontCart()`

The optional `ecommerceStorefrontCart` shared prop (the cart drawer's contents), or `null` until the drawer asks for it.

**Returns:** `StorefrontCartDrawer | null`

**Since:** 1.0.0

See [React hooks](../usage/react-hooks.md).

### `useStorefrontTemplate()`

The `ecommerceStorefrontTemplate` shared prop: the visual-editor template the page renders through.

**Returns:** `StorefrontTemplate | null`

**Since:** 1.0.0

See [React hooks](../usage/react-hooks.md).

### `useStorefrontPage()`

The current page: a commerce block's own page when one is in effect (an island, or a block whose props aren't the page's), else Inertia's. Storefront components read the page through this hook rather than `usePage()`, so they also work inside a block.

**Returns:** `StorefrontPageSnapshot`, the page's component name, props and URL.

**Since:** 1.0.0

See [React hooks](../usage/react-hooks.md).

### `usePageErrors()`

The page's validation errors (Inertia's `errors` prop), keyed by field.

**Returns:** `Record<string, string>`

**Since:** 1.0.0

See [React hooks](../usage/react-hooks.md).

## Registries and built-ins

### `getRegistries()`

The client registries. The first call registers the storefront icons, creates the registries, adds every built-in registration, then fires `ap.ecommerceStorefront.register` with them. Later calls return the same registries.

**Returns:** `ReactStorefrontRegistries`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md).

### `addBuiltInRegistration()`

Adds a built-in registration. The storefront's own modules call this when they load. Added after the registries exist, it fills only the keys nothing has taken, so it never replaces a satellite's component.

| Parameter | Type | Description |
|---|---|---|
| `register` | `(registries: ReactStorefrontRegistries) => void` | Registers the built-in components. |

**Returns:** `void`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md).

### `resetRegistries()`

Forgets the registries, so the next [`getRegistries()`](#getregistries) call builds and registers them again. For tests.

**Returns:** `void`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md).

### `registerBuiltIns()`

Adds every built-in client registration (once each): the header actions, the product forms and sections, the cart's sections and the core payment drivers. [`withStorefrontPage()`](#withstorefrontpage) calls it before the first page renders, so a satellite's `ap.ecommerceStorefront.register` callback can replace, wrap or remove any built-in whichever page the shopper starts on.

**Returns:** `void`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md).

### `registerCartBuiltIns()`

Adds the cart's built-in registration once: the related-products row as the cart's cross-sells (`cartSections` key `related-products`, position 10).

**Returns:** `void`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md).

### `registerHeaderActionBuiltIns()`

Adds the built-in header actions once, through [`registerHeaderActions()`](#registerheaderactions).

**Returns:** `void`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md).

### `registerHeaderActions()`

Registers the built-in header actions in `headerActions`: `currency` (`CurrencyAction`, position 10), `account` (`AccountAction`, position 20) and `cart` (`CartHeaderButton`, position 30).

| Parameter | Type | Description |
|---|---|---|
| `registries` | `ReactStorefrontRegistries` | The registries. |

**Returns:** `void`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md) and [Layout](../components/layout.md).

### `registerProductBuiltIns()`

Adds the product page's built-in registrations once: the core purchase forms (`productForms`) and the built-in sections and sold-out notice (`productSections`).

**Returns:** `void`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md).

### `registerProductForms()`

Registers the core purchase forms from [`CORE_PRODUCT_FORMS`](#core_product_forms) in `productForms`, at positions 10, 20 and on.

| Parameter | Type | Description |
|---|---|---|
| `registries` | `ReactStorefrontRegistries` | The client registries. |

**Returns:** `void`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md) and [Product](../components/product.md).

### `CORE_PRODUCT_FORMS`

The core purchase forms, by the product type keys the server's `ProductFormRegistry` uses.

**Type:** `{ simple: typeof SimpleForm; variable: typeof VariableForm; grouped: typeof GroupedForm; bundled: typeof BundledForm; digital: typeof DigitalForm; options: typeof OptionsForm }` (read-only)

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md) and [Product](../components/product.md).

### `registerProductSections()`

Registers `reviews`, `related-products`, `recently-viewed` and `sold-out` in `productSections`.

| Parameter | Type | Description |
|---|---|---|
| `registries` | `ReactStorefrontRegistries` | The client registries. |

**Returns:** `void`

**Since:** 1.0.0

See [Client registries](../extending/client-registries.md) and [Product](../components/product.md).

## Toasts

### `showStorefrontToast()`

Shows a storefront toast, after the `ap.ecommerceStorefront.toast` filter. A toast with an action stays until the shopper dismisses it. A toast with the id of one still showing replaces it.

| Parameter | Type | Description |
|---|---|---|
| `toast` | `StorefrontToast` | The toast (`title`, `description`, `color`, and the optional `variant`, `id`, `icon` and `action`). |

**Returns:** `string | null`, the toast's id, or `null` when the filter dropped it.

**Since:** 1.0.0

```ts
import { showStorefrontToast } from '@artisanpack-ui/ecommerce-storefront-react';

showStorefrontToast({ title: 'Saved', description: 'Your wishlist was updated.', color: 'success' });
```

See [Toasts](../usage/toasts.md).

### `showResponseToasts()`

Shows the toasts a JSON answer carried (a throttled 429's `toasts` key).

| Parameter | Type | Description |
|---|---|---|
| `body` | `unknown` | The parsed JSON body. |

**Returns:** `void`

**Since:** 1.0.0

See [Toasts](../usage/toasts.md).

### `getStorefrontToaster()`

The design-system toaster the storefront shows its toasts on, created on first use.

**Returns:** `StorefrontToaster`

**Since:** 1.0.0

See [Toasts](../usage/toasts.md).

### `resetStorefrontToaster()`

Forgets the toaster. For tests.

**Returns:** `void`

**Since:** 1.0.0

See [Toasts](../usage/toasts.md).

### `runToastAction()`

Runs a toast's action. A `post` action sends an Inertia POST visit to a root-relative URL on this site; any other opens an http(s) or root-relative URL. A URL with a backslash or a control character is refused, since browsers read `/\evil.test` as `//evil.test`, another site.

| Parameter | Type | Description |
|---|---|---|
| `action` | `NonNullable<StorefrontToast['action']>` | The toast's action. |

**Returns:** `void`

**Since:** 1.0.0

See [Toasts](../usage/toasts.md).

## Icons

### `STOREFRONT_ICONS`

The Lucide icons the storefront uses that the design system's icon registry doesn't ship, as ecommerce-storefront-livewire registers them: icon name to inner SVG markup. The names are `circle-x`, `clock`, `credit-card`, `folder`, `funnel`, `gift`, `map-pin`, `menu`, `package`, `shield`, `shopping-bag`, `sliders-horizontal`, `tag`, `truck` and `zoom-in`.

**Type:** `Readonly<Record<string, string>>`

**Since:** 1.0.0

See [Icons](../extending/icons.md).

### `registerStorefrontIcons()`

Registers the storefront's icons with the design system's icon registry. A name the host already registered keeps the host's icon. Safe to call more than once. [`getRegistries()`](#getregistries) calls it before the first page renders.

**Returns:** `void`

**Since:** 1.0.0

See [Icons](../extending/icons.md).

## Cart

### `useCartDrawer()`

The cart drawer's state: whether it is open, whether a drawer is on the page, and the functions that open it.

**Returns:** `CartDrawerState`

**Since:** 1.0.0

```tsx
import { useCartDrawer } from '@artisanpack-ui/ecommerce-storefront-react';
import type { MouseEvent, ReactElement } from 'react';

export function OpenCartLink(): ReactElement {
  const { available, openFrom } = useCartDrawer();

  const open = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (available) {
      event.preventDefault();
      openFrom(event.currentTarget);
    }
  };

  return (
    <a href="/shop/cart" onClick={open}>
      View cart
    </a>
  );
}
```

See [Cart drawer](../usage/cart-drawer.md).

### `useRegisterCartDrawer()`

Marks a cart drawer as on the page while the calling component is mounted. [`CartDrawer`](../components/cart.md#cartdrawer) calls it.

**Returns:** `void`

**Since:** 1.0.0

See [Cart drawer](../usage/cart-drawer.md).

### `CART_DRAWER_CONTENT_ID`

The drawer panel's id, which the header cart button controls: `'ecommerce-cart-drawer-content'`.

**Type:** `string`

**Since:** 1.0.0

See [Cart](../components/cart.md#cartdrawer).

### `CART_DRAWER_ONLY`

The props a drawer change reloads: the header count, the toasts and the drawer's own contents, `['ecommerceStorefront', 'ecommerceStorefrontCart']`.

**Type:** `string[]`

**Since:** 1.0.0

```ts
import { CART_DRAWER_ONLY } from '@artisanpack-ui/ecommerce-storefront-react';
import { router } from '@inertiajs/react';

router.reload({ only: CART_DRAWER_ONLY });
```

See [Cart](../components/cart.md#cartdrawer).

### `cartActionUrl()`

A cart write route's URL, root-relative so it stays on this site. The cart props carry the cart page's URL but not the URLs of the changes made from it, which sit under it (`lines/{line}`, `undo`, `coupon`, `shipping-rates`, `shipping`).

| Parameter | Type | Description |
|---|---|---|
| `cartUrl` | `string` | The cart page's URL (`ecommerceStorefront.cart.url`). |
| `path` | `string` | The route under it, such as `lines/4` or `undo`. |

**Returns:** `string`, the URL.

**Since:** 1.0.0

```ts
import { cartActionUrl } from '@artisanpack-ui/ecommerce-storefront-react';

cartActionUrl('https://example.test/shop/cart', 'lines/4'); // '/shop/cart/lines/4'
```

See [Cart](../components/cart.md).

### `postJson()`

Posts JSON and reads the JSON answer, for routes that change nothing and answer JSON instead of redirecting (the shipping quote). It sends the CSRF header only to this site.

| Parameter | Type | Description |
|---|---|---|
| `url` | `string` | The route. |
| `data` | `Record<string, unknown>` | The body. |

**Returns:** `Promise<JsonAnswer<TBody>>`, the status (0 when the request failed) and the body (`null` when it wasn't JSON).

**Since:** 1.0.0

See [Cart](../components/cart.md#shippingestimate).

### `QUANTITY_COMMIT_DELAY`

How long a changed cart quantity waits before it is sent, in milliseconds: `500`.

**Type:** `number`

**Since:** 1.0.0

See [Cart](../components/cart.md#linecontrols).

### `MERGE_PRIMARY_ID`

The cart merge prompt's primary choice id, focused when the prompt opens: `'ecommerce-cart-merge-primary'`.

**Type:** `string`

**Since:** 1.0.0

See [Cart](../components/cart.md#mergeprompt).

### `useFocusAfterChange()`

Moves focus after a cart line is removed or put back, when the control that had it is gone: to the restored line's "Remove", else to "Undo", else to `fallback`. It runs once per change (each redirect back brings a new `feedback`), and only when focus was lost.

| Parameter | Type | Description |
|---|---|---|
| `root` | `RefObject<HTMLElement \| null>` | The cart's container. |
| `feedback` | `StorefrontCartFeedback \| null` | What the last change did. |
| `fallback` | `string` | A selector for the last resort, searched in the root then the document. |

**Returns:** `void`

**Since:** 1.0.0

See [Cart](../components/cart.md#cart).

## Catalog and search

### `buildQuery()`

The query string for a listing's state, matching the server's `CatalogListing::url()` (PHP's `http_build_query()`).

| Parameter | Type | Description |
|---|---|---|
| `query` | `ListingQuery` | The state, with an optional page. |

**Returns:** `string`, the query string without `?`.

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `listingUrl()`

A listing URL for a state.

| Parameter | Type | Description |
|---|---|---|
| `base` | `string` | The page's URL without a query string. |
| `query` | `ListingQuery` | The state. |

**Returns:** `string`, the URL.

**Since:** 1.0.0

```ts
import { listingUrl } from '@artisanpack-ui/ecommerce-storefront-react';
import type { StorefrontListingState } from '@artisanpack-ui/ecommerce-storefront-core';

declare const state: StorefrontListingState;

const page2 = listingUrl('/shop', { ...state, page: 2 });
```

See [Catalog](../components/catalog.md).

### `choiceValue()`

The value a single-choice filter group has in the state.

| Parameter | Type | Description |
|---|---|---|
| `state` | `StorefrontListingState` | The state. |
| `group` | `StorefrontFilterGroup` | The group. |

**Returns:** `string`, the chosen value; `''` (or `'0'` for the rating) for "All".

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `optionValues()`

The values a multi-choice filter group has in the state.

| Parameter | Type | Description |
|---|---|---|
| `state` | `StorefrontListingState` | The state. |
| `group` | `StorefrontFilterGroup` | The group. |

**Returns:** `string[]`

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `toggleValue()`

Whether a toggle filter group is on in the state.

| Parameter | Type | Description |
|---|---|---|
| `state` | `StorefrontListingState` | The state. |
| `group` | `StorefrontFilterGroup` | The group. |

**Returns:** `boolean`

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `withChoice()`

The state with a single-choice group set. `''` or `'0'` clears it.

| Parameter | Type | Description |
|---|---|---|
| `state` | `StorefrontListingState` | The state. |
| `group` | `StorefrontFilterGroup` | The group. |
| `value` | `string` | The chosen value. |

**Returns:** `StorefrontListingState`, the new state.

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `withOption()`

The state with one option of a multi-choice group turned on or off.

| Parameter | Type | Description |
|---|---|---|
| `state` | `StorefrontListingState` | The state. |
| `group` | `StorefrontFilterGroup` | The group. |
| `value` | `string` | The option. |
| `checked` | `boolean` | Whether it is now on. |

**Returns:** `StorefrontListingState`, the new state.

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `withToggle()`

The state with a toggle group turned on or off.

| Parameter | Type | Description |
|---|---|---|
| `state` | `StorefrontListingState` | The state. |
| `group` | `StorefrontFilterGroup` | The group. |
| `on` | `boolean` | Whether it is now on. |

**Returns:** `StorefrontListingState`, the new state.

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `withPrice()`

The state with the price bounds set, in minor units. `null` leaves an end open.

| Parameter | Type | Description |
|---|---|---|
| `state` | `StorefrontListingState` | The state. |
| `from` | `number \| null` | The lowest price, or `null`. |
| `to` | `number \| null` | The highest price, or `null`. |
| `currency` | `string` | The listing's currency. |

**Returns:** `StorefrontListingState`, the new state.

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `priceRangeFor()`

A price filter group as the price range component takes it.

| Parameter | Type | Description |
|---|---|---|
| `group` | `StorefrontPriceFilterGroup` | The price group. |
| `locale` | `string` | Optional. The storefront locale, for the currency symbol. |

**Returns:** `StorefrontPriceRange`, the range.

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `useQuickAdd()`

A product card's quick add. It posts the product to the listing's `addToCartUrl`; the server answers with a redirect back, a toast, the new cart count, and `cart.open` when the drawer should open. The card's button is disabled while its add is on its way.

| Parameter | Type | Description |
|---|---|---|
| `url` | `string \| null` | Where the add posts, or `null` when adding isn't available. |

**Returns:** `QuickAdd`, the id of the product being added and `add(card)`.

**Since:** 1.0.0

See [Catalog](../components/catalog.md).

### `suggestionsUrl()`

The header search's suggestions route: the search page's URL plus `/suggest`.

| Parameter | Type | Description |
|---|---|---|
| `searchUrl` | `string` | The search page's URL. |

**Returns:** `string`, the suggestions URL.

**Since:** 1.0.0

See [Layout](../components/layout.md).

### `GALLERY_SHOW_EVENT`

The event that brings up a gallery image by URL: `'ecommerce-gallery-show'`.

**Type:** `string`

**Since:** 1.0.0

See [Shared components](../components/shared.md).

## Product

### `PurchaseFormContext`

The React context a purchase form reads its page context from. The product page provides it; outside a product page the defaults apply.

**Type:** `Context<PurchaseFormContextValue>`

**Since:** 1.0.0

See [Product](../components/product.md).

### `usePurchaseFormContext()`

Reads the purchase form's page context: the product's name, URL and variant, the last announcement, whether a "Notify me" signup just succeeded, and the Add-to-Cart block's button text.

**Returns:** `PurchaseFormContextValue`

**Since:** 1.0.0

See [Product](../components/product.md).

### `PURCHASE_ERROR_BAG`

The Inertia error bag the purchase form and the "Notify me" signup post with: `'purchase'`. Inertia shares one `errors` prop per page, so the product page's forms each post with an error bag and read only their own.

**Type:** `string`

**Since:** 1.0.0

See [Product](../components/product.md).

### `REVIEW_ERROR_BAG`

The Inertia error bag the review form posts with: `'review'`.

**Type:** `string`

**Since:** 1.0.0

See [Product](../components/product.md).

### `PURCHASE_RELOAD`

The props a write on the product page reloads: `['ecommerceStorefront', 'ecommerceStorefrontCart', 'feedback', 'stock', 'soldOut']`. Not the purchase form, so a write that fails validation keeps what the shopper chose and typed.

**Type:** `string[]`

**Since:** 1.0.0

See [Product](../components/product.md).

### `PURCHASE_SUCCESS_RELOAD`

The props reloaded after a product page write that worked: `['form']`, the purchase form presented again for the stock and cart the add left.

**Type:** `string[]`

**Since:** 1.0.0

See [Product](../components/product.md).

### `VARIANT_RELOAD`

The page props a variant change reloads: `['variantId', 'product', 'gallery', 'price', 'stock', 'soldOut']`.

**Type:** `string[]`

**Since:** 1.0.0

See [Product](../components/product.md).

### `REVIEW_RATING_QUERY`

The query parameter the reviews' rating filter uses: `'review-rating'`.

**Type:** `string`

**Since:** 1.0.0

See [Product](../components/product.md).

### `useErrorBag()`

The errors in one error bag of the page's `errors` prop.

| Parameter | Type | Description |
|---|---|---|
| `bag` | `string` | The bag's name. |

**Returns:** `Record<string, string>`, the bag's errors keyed by field.

**Since:** 1.0.0

```tsx
import { PURCHASE_ERROR_BAG, useErrorBag } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function QuantityError(): ReactElement | null {
  const errors = useErrorBag(PURCHASE_ERROR_BAG);

  return undefined === errors.quantity ? null : <p role="alert">{errors.quantity}</p>;
}
```

See [Product](../components/product.md).

### `useStorefrontPost()`

Posts a write from the product page with Inertia, in an error bag, keeping the page's state and scroll.

| Parameter | Type | Description |
|---|---|---|
| `bag` | `string` | The error bag. |

**Returns:** `{ post: (url: string, data: Record<string, unknown>, only?: string[], onSuccess?: () => void) => void; processing: boolean }`

**Since:** 1.0.0

See [Product](../components/product.md).

### `requestJson()`

Sends a JSON request to one of the storefront's JSON routes. A throttled answer (429) shows the toasts it carries and resolves `null`, as does any other failure.

| Parameter | Type | Description |
|---|---|---|
| `url` | `string` | The route's URL. |
| `body` | `unknown` | Optional. The JSON body for a POST; leave it out for a GET. |
| `signal` | `AbortSignal` | Optional. Aborts the request. |

**Returns:** `Promise<T | null>`, the decoded JSON, or `null`.

**Since:** 1.0.0

See [Product](../components/product.md).

### `visitWithQuery()`

Visits the current page again with changed query parameters, reloading only some props (the reviews filter and page).

| Parameter | Type | Description |
|---|---|---|
| `currentUrl` | `string` | The page's URL, as Inertia has it. |
| `query` | `Record<string, string \| number \| null>` | Parameters to set. `null` removes one. |
| `only` | `string[]` | The props to reload. |
| `visits` | `StorefrontRouter` | Optional. The router to visit with; Inertia's by default. |

**Returns:** `void`

**Since:** 1.0.0

See [Product](../components/product.md).

### `linePrice()`

A unit price times a quantity, formatted in the shopper's locale.

| Parameter | Type | Description |
|---|---|---|
| `unit` | `StorefrontMoney \| null` | One unit's price. |
| `quantity` | `number \| null` | How many. |
| `locale` | `string` | The locale. |

**Returns:** `string | null`, the line price, or `null` without a price or a quantity.

**Since:** 1.0.0

See [Product](../components/product.md).

### `groupedSummary()`

The item count and total of the quantities chosen in a grouped purchase form.

| Parameter | Type | Description |
|---|---|---|
| `rows` | `StorefrontGroupedRow[]` | The form's rows. |
| `quantities` | `Record<string, number \| null>` | Row id to quantity. |
| `locale` | `string` | The shopper's locale. |

**Returns:** `{ count: number; total: string | null }`. The total is `null` when no row is chosen (there is no currency yet) or a chosen row has no unit price.

**Since:** 1.0.0

See [Product](../components/product.md).

### `optionValue()`

Reads a value by its dot-notation field name, from flat or nested values (the options purchase form).

| Parameter | Type | Description |
|---|---|---|
| `values` | `Record<string, unknown>` | The values. |
| `name` | `string` | The field name, such as `engraving.text`. |

**Returns:** `unknown`, the value, or `undefined`.

**Since:** 1.0.0

See [Product](../components/product.md).

### `withOptionValue()`

Sets a value by its dot-notation field name, nesting as Laravel reads `options.{name}`.

| Parameter | Type | Description |
|---|---|---|
| `values` | `Record<string, unknown>` | The nested values. |
| `name` | `string` | The field name. |
| `value` | `unknown` | The value. |

**Returns:** `Record<string, unknown>`, a copy with the value set.

**Since:** 1.0.0

```ts
import { optionValue, withOptionValue } from '@artisanpack-ui/ecommerce-storefront-react';

const values = withOptionValue({}, 'engraving.text', 'For Sam'); // { engraving: { text: 'For Sam' } }

optionValue(values, 'engraving.text'); // 'For Sam'
```

See [Product](../components/product.md).

### `relatedHeading()`

The heading a related-products section shows before its suggestions load.

| Parameter | Type | Description |
|---|---|---|
| `type` | `string \| undefined` | The suggestion type. |
| `onCart` | `boolean` | Whether the section is below the cart. |

**Returns:** `string`, the heading.

**Since:** 1.0.0

See [Product](../components/product.md).

## Checkout

### `useCheckout()`

The checkout context: the checkout's props, the merged errors, `post()` and `goTo()`, the request in progress and the last payment failure. Call it inside [`Checkout`](../components/checkout.md#checkout); outside one it throws `useCheckout() must be used inside the checkout.`

**Returns:** `CheckoutContextValue`

**Since:** 1.0.0

```tsx
import { useCheckout } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function BackToAddress(): ReactElement {
  const { goTo } = useCheckout();

  return <button type="button" onClick={() => goTo('address')}>Change address</button>;
}
```

See [Checkout](../components/checkout.md).

### `stepUrl()`

The checkout URL with `?step=`. It is root-relative when the checkout is on this site.

| Parameter | Type | Description |
|---|---|---|
| `urls` | `StorefrontCheckoutUrls` | The checkout's URLs. |
| `step` | `string` | The step key. |

**Returns:** `string | null`, the URL, or `null` without a checkout route.

**Since:** 1.0.0

See [Checkout](../components/checkout.md).

### `requestStepFocus()`

Asks the next checkout render to move focus to the open step's title (or the placement's heading). The checkout calls it after a step posts successfully and when `goTo()` opens a step.

**Returns:** `void`

**Since:** 1.0.0

See [Checkout](../components/checkout.md).

### `addressLines()`

An address as display lines, matching the server's `AddressPresenter`: the name, the company, the street lines, "City, Region Postcode" and the country's name. The finished address step draws the cart's addresses with it, naming the country and region from the address form's options.

| Parameter | Type | Description |
|---|---|---|
| `values` | `StorefrontAddressValues` | The address's fields. |
| `form` | `StorefrontAddressForm \| null` | Optional. The address form, for the country and region names. Defaults to `null`. |

**Returns:** `string[]`, the lines without empty ones.

**Since:** 1.0.0

See [Checkout](../components/checkout.md#checkoutstepsummary).

### `shipToLine()`

An address on one line, as the shipping step's "Shipping to …" shows it: the street, the city, then the region and postcode.

| Parameter | Type | Description |
|---|---|---|
| `values` | `StorefrontAddressValues` | The address's fields. |

**Returns:** `string`, the line, or `''` when there is nothing to show.

**Since:** 1.0.0

```ts
import { shipToLine } from '@artisanpack-ui/ecommerce-storefront-react';

shipToLine({ address1: '1 Main St', city: 'Springfield', region_code: 'IL', postal_code: '62701' });
// '1 Main St, Springfield, IL 62701'
```

See [Checkout](../components/checkout.md#shippingstep).

## Payment drivers

### `usePaymentDriver()`

Wraps a `-core` `PaymentDriver` for a React component: it mounts the driver once its element is in the page, confirms it when the shopper pays, hands the result to the checkout and shows the failures the checkout learns of. A driver may add `report: false` to a failed result for a failure the shopper fixes in its own form; it is shown but not reported. Only a failure gives the shopper "Pay" back.

| Parameter | Type | Description |
|---|---|---|
| `driver` | `PaymentDriver<TProps>` | The driver. Keep the same object for the component's life. |
| `props` | `PaymentDriverComponentProps<TProps>` | The props the checkout gave the component (`context`, `report`, `failure`). |

**Returns:** `UsePaymentDriver`: the element ref, `pay()`, the status, the error and its id.

**Since:** 1.0.0

See [Payment drivers](../extending/payment-drivers.md).

### `createStripePaymentElementDriver()`

Creates the Stripe Payment Element driver. It mounts Stripe's form in the component's element, keeps its look in step with light, dark and theme switches, and confirms with `redirect: 'if_required'`, so 3-D Secure runs in the page and methods that must redirect come back through the return route. No card data passes through the storefront.

| Parameter | Type | Description |
|---|---|---|
| `callbacks` | `StripeDriverCallbacks` | `onReady()` and `onLoadError(message)`. |
| `loader` | `StripeLoader` | Optional. Loads Stripe.js; `@stripe/stripe-js`'s `loadStripe()` by default. |

**Returns:** `PaymentDriver<StripePaymentElementDriverProps>`, the driver.

**Since:** 1.0.0

See [Payment drivers](../extending/payment-drivers.md).

### `stripeAppearance()`

Stripe's appearance built from the `--apui-*` tokens, so its fields match the design system's Input: the field radius, border, text, placeholder and error colors, and the focus ring. The gateway's own `appearance` goes on top.

| Parameter | Type | Description |
|---|---|---|
| `root` | `HTMLElement` | An element inside the storefront, to read the tokens from. |
| `custom` | `Record<string, unknown>` | The gateway's appearance. |

**Returns:** `Appearance`, Stripe's appearance object.

**Since:** 1.0.0

See [Payment drivers](../extending/payment-drivers.md).

### `registerPaymentDrivers()`

Adds the core payment drivers (`stripe-payment-element` and `redirect`) to the `paymentDrivers` registry. A satellite that registered its own component under one of these keys first keeps it.

**Returns:** `void`

**Since:** 1.0.0

See [Payment drivers](../extending/payment-drivers.md).

### `CORE_PAYMENT_DRIVERS`

The core payment driver components, by `paymentDrivers` registry key.

**Type:** `{ 'stripe-payment-element': typeof StripePayment; redirect: typeof RedirectPayment }` (read-only)

**Since:** 1.0.0

See [Payment drivers](../extending/payment-drivers.md).

## Visual-editor blocks

### `STOREFRONT_BLOCK_PREFIX`

The prefix every commerce block name starts with: `'artisanpack-commerce/'`.

**Type:** `string`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `STOREFRONT_BLOCKS`

The storefront's own block components, by name: `product-grid`, `category-grid`, `related-products`, `recently-viewed`, `single-product`, `product-gallery`, `product-price`, `add-to-cart`, `product-reviews`, `product-catalog`, `cart-contents` and `checkout-steps`, each prefixed with `artisanpack-commerce/`.

**Type:** `Readonly<Record<StorefrontBlockName, StorefrontBlockComponent>>`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `registerStorefrontBlock()`

Draws a commerce block of your own (one added on the server with the `ap.ecommerceStorefrontInertia.blocks` filter), or replaces a built-in block's component.

| Parameter | Type | Description |
|---|---|---|
| `name` | `string` | The block's full name (`artisanpack-commerce/{slug}`). |
| `component` | `StorefrontBlockComponent` | The component, which gets `{ props, attributes }`. |

**Returns:** `void`

**Since:** 1.0.0

```tsx
import {
  registerStorefrontBlock,
  type StorefrontBlockComponentProps,
} from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

function GiftCardBlock({ props }: StorefrontBlockComponentProps<{ title: string }>): ReactElement {
  return <section>{props.title}</section>;
}

registerStorefrontBlock('artisanpack-commerce/gift-card', GiftCardBlock);
```

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `getStorefrontBlock()`

The component a block name draws with: one you registered, else the built-in one.

| Parameter | Type | Description |
|---|---|---|
| `name` | `string` | The block's full name. |

**Returns:** `StorefrontBlockComponent | undefined`, `undefined` for a name nothing draws.

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `storefrontBlockNames()`

Every commerce block name a component is known for, built-in ones first.

**Returns:** `string[]`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `storefrontBlockSlug()`

A block name's slug: `artisanpack-commerce/product-grid` becomes `product-grid`.

| Parameter | Type | Description |
|---|---|---|
| `name` | `string` | The block's full name. |

**Returns:** `string`, the slug.

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `resetStorefrontBlocks()`

Forgets the blocks registered with [`registerStorefrontBlock()`](#registerstorefrontblock). For tests.

**Returns:** `void`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `configureStorefrontBlocks()`

Sets how commerce blocks reach the storefront from pages it didn't render (a CMS page, or an island in a Blade page): the storefront's URL, the `blocks.props` route and the locale.

| Parameter | Type | Description |
|---|---|---|
| `next` | `StorefrontBlockSettings` | The settings. Omitted keys keep their values. |

**Returns:** `void`

**Since:** 1.0.0

```ts
import { configureStorefrontBlocks } from '@artisanpack-ui/ecommerce-storefront-react';

configureStorefrontBlocks({ storefrontUrl: '/shop' });
```

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `storefrontBlockSettings()`

The current block settings.

**Returns:** `StorefrontBlockSettings`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `resetStorefrontBlockSettings()`

Forgets the block settings. For tests.

**Returns:** `void`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `fallbackSharedProps()`

Stand-in `ecommerceStorefront` props for a page the storefront didn't render: the locale and direction from the document, and the storefront's routes from [`configureStorefrontBlocks()`](#configurestorefrontblocks). Nothing in it is the shopper's (an empty cart count, no account).

**Returns:** `EcommerceStorefrontSharedProps`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `CHECKOUT_PAGE`

The checkout page's name: `'EcommerceStorefront/Checkout/Index'`.

**Type:** `string`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `BLOCK_ATTRIBUTES_MAX_BYTES`

The longest attributes JSON the `blocks.props` route reads, in bytes: `4096`.

**Type:** `number`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `blockPropsEndpoint()`

The `blocks.props` route's URL for the current page: the configured one, else the storefront's home URL followed by `/blocks/props`.

| Parameter | Type | Description |
|---|---|---|
| `storefrontBase` | `string \| null \| undefined` | The storefront's home URL from the shared props. |

**Returns:** `string | null`, the URL, or `null` when it can't be built.

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `blockPropsUrl()`

The `blocks.props` URL for one block.

| Parameter | Type | Description |
|---|---|---|
| `endpoint` | `string \| null` | The route's URL (`{storefront}/blocks/props`). |
| `name` | `string` | The block's name. |
| `attributes` | `Record<string, unknown>` | The block's attributes. |
| `productId` | `number \| null` | Optional. The page's product, for product blocks that follow the page. |
| `query` | `Record<string, string>` | Optional. More query parameters the block reads (a listing's filters, a review page). |

**Returns:** `string | null`, the URL, or `null` without an endpoint or when the attributes are longer than [`BLOCK_ATTRIBUTES_MAX_BYTES`](#block_attributes_max_bytes).

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `fetchBlockPresentation()`

Fetches a block's presentation from the `blocks.props` route.

| Parameter | Type | Description |
|---|---|---|
| `url` | `string` | The route's URL for the block, from [`blockPropsUrl()`](#blockpropsurl). |
| `signal` | `AbortSignal` | Optional. Aborts the request. |

**Returns:** `Promise<StorefrontBlockPresentation | null>`, `null` when the block has nothing to show. It throws when the request fails or the answer isn't the route's.

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `publicBlockAttributes()`

A block's saved attributes without the private keys renderers stamp on them (`_ecClientId`, and visual-editor's `_ve…` keys).

| Parameter | Type | Description |
|---|---|---|
| `attributes` | `Record<string, unknown>` | The attributes. |

**Returns:** `Record<string, unknown>`, the block's own attributes.

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `useBlockPresentation()`

A block's presentation: from the templated page's `blockProps` when the block is in the template, else fetched from the `blocks.props` route.

| Parameter | Type | Description |
|---|---|---|
| `name` | `string` | The block's name. |
| `attributes` | `Record<string, unknown>` | The block's attributes, as the renderer gives them. |

**Returns:** `BlockPresentationState`, `loading`, `ready` (with the presentation) or `error`.

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `registerStorefrontBlockRenderers()`

Registers `StorefrontBlockRenderer` for every commerce block with a renderer registry, such as visual-editor's `registerBlockRenderer`.

| Parameter | Type | Description |
|---|---|---|
| `register` | `(name: string, renderer: ComponentType<StorefrontBlockRendererProps>) => void` | The registry's register function. |
| `names` | `string[]` | Optional. The block names; every built-in and registered block by default. |

**Returns:** `void`

**Since:** 1.0.0

```tsx
import { registerBlockRenderer } from '@artisanpack-ui/visual-editor-renderer-react';
import { registerStorefrontBlockRenderers } from '@artisanpack-ui/ecommerce-storefront-react';

registerStorefrontBlockRenderers(registerBlockRenderer);
```

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `BLOCK_ISLAND_SELECTOR`

The selector for a commerce block island the server printed: `'[data-ec-block]'`.

**Type:** `string`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `BLOCK_ISLAND_HYDRATED`

The attribute a hydrated island carries, so it isn't hydrated twice: `'data-ec-block-hydrated'`.

**Type:** `string`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `BLOCK_ISLAND_NAME`

The pattern an island's block name must match: `/^artisanpack-commerce\/[a-z0-9-]{1,64}$/`.

**Type:** `RegExp`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `readBlockIsland()`

Reads an island's name, attributes and interactive flag from its data attributes. `data-ec-block-props` is ignored.

| Parameter | Type | Description |
|---|---|---|
| `element` | `HTMLElement` | The `[data-ec-block]` element. |

**Returns:** `StorefrontBlockIsland | null`, `null` when the element isn't a commerce block island this package draws.

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `hydrateStorefrontBlocks()`

Hydrates the commerce block islands under `root` that aren't hydrated yet. Each island's props come from the `blocks.props` route, never from its markup; only the name, the attributes (which the server clamps) and the interactive flag are read from the page. The fallback HTML stays until the props arrive, and stays for good when the request fails, the block has nothing to show, or the storefront's URL isn't known.

| Parameter | Type | Description |
|---|---|---|
| `root` | `ParentNode` | Optional. Where to look; the document by default. |
| `options` | `HydrateStorefrontBlocksOptions` | Optional. The page the islands sit on, and whether to hydrate only interactive islands. |

**Returns:** `() => void`. It stops pending requests and unmounts the islands this call hydrated.

**Since:** 1.0.0

```ts
import {
  configureStorefrontBlocks,
  hydrateStorefrontBlocks,
} from '@artisanpack-ui/ecommerce-storefront-react';

configureStorefrontBlocks({ storefrontUrl: '/shop' });

const stop = hydrateStorefrontBlocks(document);
```

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `BLOCK_CLIENT_ID_ATTRIBUTE`

The attribute a commerce block in a template tree carries its `clientId` in, since visual-editor's renderer hands a block renderer its attributes but not its `clientId`: `'_ecClientId'`.

**Type:** `string`

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `setStorefrontTemplateRenderer()`

Sets what draws a templated page's block tree, or `null` to draw pages' own content again. The renderer isn't a dependency of this package, so the host hands it over.

| Parameter | Type | Description |
|---|---|---|
| `next` | `StorefrontTemplateRenderer \| null` | The renderer. |

**Returns:** `void`

**Since:** 1.0.0

```tsx
import { BlockTree, registerBlockRenderer } from '@artisanpack-ui/visual-editor-renderer-react';
import {
  registerStorefrontBlockRenderers,
  setStorefrontTemplateRenderer,
} from '@artisanpack-ui/ecommerce-storefront-react';

registerStorefrontBlockRenderers(registerBlockRenderer);
setStorefrontTemplateRenderer((tree) => <BlockTree tree={tree} />);
```

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `getStorefrontTemplateRenderer()`

The template renderer.

**Returns:** `StorefrontTemplateRenderer | null`, `null` when none is set.

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `storefrontTemplateTree()`

A template's block tree with each commerce block's `clientId` copied into its [`BLOCK_CLIENT_ID_ATTRIBUTE`](#block_client_id_attribute) attribute, so its renderer can find its props in the template's `blockProps`.

| Parameter | Type | Description |
|---|---|---|
| `blocks` | `StorefrontTemplateBlock[]` | The template's blocks. |

**Returns:** `StorefrontTemplateBlock[]`, the stamped blocks.

**Since:** 1.0.0

See [Visual-editor blocks](../extending/visual-editor-blocks.md).
