---
title: Hooks
menu_order: 30
meta_description: Every client hook the React storefront fires, its arguments and return value, and the browser event its components dispatch.
---

# Hooks

The React storefront fires its client hooks with `@artisanpack-ui/hooks-js`. The hook names are constants in `HOOKS`, exported by `@artisanpack-ui/ecommerce-storefront-core` and documented in its [TypeScript reference](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript). Add callbacks with `addAction()` and `addFilter()` from `@artisanpack-ui/hooks-js`. They take a priority as their third argument; lower runs first, and the default is 10.

The server's hooks (`ap.ecommerceStorefrontInertia.*`) are listed in the [ecommerce-storefront-inertia hooks reference](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/hooks).

## Hooks this package fires

| Hook | Constant | Kind | Fired from |
| --- | --- | --- | --- |
| `ap.ecommerceStorefront.register` | `HOOKS.register` | Action | `getRegistries()` |
| `ap.ecommerceStorefront.pageProps` | `HOOKS.pageProps` | Filter | `filterPageProps()`, which the page wrapper calls |
| `ap.ecommerceStorefront.toast` | `HOOKS.toast` | Filter | `showStorefrontToast()` |

The three names are defined by `-core` and shared with the Vue storefront, so a satellite's callbacks work in either stack as long as the components it registers are written for that stack.

### `ap.ecommerceStorefront.register`

Action. Fired once per page load, when the client registries are created: the first time a storefront page renders, or the first time a component outside a page (a commerce block) looks a component up. Every built-in registration is in place before it fires, so a callback can replace, wrap or remove a built-in. `resetRegistries()` lets it fire again (for tests).

| Argument | Type | Description |
| --- | --- | --- |
| `registries` | `ReactStorefrontRegistries` | The client registries: `productForms`, `paymentDrivers`, `headerActions`, `productCardActions`, `addToCartActions`, `productSections`, `cartSections` and `checkoutSteps`. |

**Returns:** Nothing.

**Since:** 1.0.0

```tsx
import { addAction } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactStorefrontRegistries } from '@artisanpack-ui/ecommerce-storefront-react';

import { WishlistButton } from './wishlist/WishlistButton';

addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
  registries.headerActions.register('wishlist', WishlistButton);
});
```

See [Client Registries](../extending/client-registries.md).

### `ap.ecommerceStorefront.pageProps`

Filter. Applied to every storefront page's props each time the page renders, before it draws. Under server-side rendering it runs on the server too.

| Argument | Type | Description |
| --- | --- | --- |
| `props` | `Record<string, unknown>` | The page's props. |
| `pageName` | `string` | The page name, such as `EcommerceStorefront/Product/Show`. |

**Returns:** The props, changed or not, as a plain object. Return a new object rather than changing the one you're given. `null`, an array or a value that isn't an object (a string, say) is ignored and the original props are used. Any other object, even a `Date` or a class instance, is used as the props.

**Since:** 1.0.0

```ts
import { addFilter } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';

addFilter(HOOKS.pageProps, (props: Record<string, unknown>, pageName: string) =>
  'EcommerceStorefront/Cart/Index' === pageName ? { ...props, showCoupon: false } : props,
);
```

See [Pages and Layouts](../usage/pages-and-layouts.md#the-page-wrapper).

### `ap.ecommerceStorefront.toast`

Filter. Applied to each toast before it shows: the toasts in a fresh `ecommerceStorefront.toasts`, the toasts in a JSON answer passed to `showResponseToasts()`, and any toast passed to `showStorefrontToast()`.

| Argument | Type | Description |
| --- | --- | --- |
| `toast` | `StorefrontToast` | `title`, `description`, `color`, and the optional `variant`, `id`, `icon` and `action`. |

**Returns:** The toast, a changed copy, or `null` to drop it. Any other value that isn't an object drops it too.

**Since:** 1.0.0

```ts
import { addFilter } from '@artisanpack-ui/hooks-js';
import { HOOKS, type StorefrontToast } from '@artisanpack-ui/ecommerce-storefront-core';

addFilter(HOOKS.toast, (toast: StorefrontToast): StorefrontToast => ({ ...toast, icon: 'shopping-bag' }));
```

See [Toasts](../usage/toasts.md#changing-toasts-in-the-browser).

## Browser events

### `ecommerce-gallery-show`

A `CustomEvent` on `window` that brings up a gallery image by URL. The name is exported as `GALLERY_SHOW_EVENT`. The product page dispatches it when a variant change reloads the gallery with another image active, as the Livewire product page dispatches `ecommerce-gallery-show`. Every mounted `Gallery` listens for it.

| `detail` key | Type | Description |
| --- | --- | --- |
| `url` | `string` | The image's `url` or `full` URL. A gallery with no image at that URL ignores the event. |
| `scope` | `string \| null` | Which gallery it's for. A gallery with a `scope` only reacts to events with the same `scope`; the product page uses `product-{id}`. A gallery without a `scope` reacts to every event. |

**Since:** 1.0.0

```ts
import { GALLERY_SHOW_EVENT } from '@artisanpack-ui/ecommerce-storefront-react';

window.dispatchEvent(
  new CustomEvent(GALLERY_SHOW_EVENT, {
    detail: { scope: 'product-42', url: '/storage/products/linen-shirt-blue.jpg' },
  }),
);
```

See [Shared components](../components/shared.md#gallery).
