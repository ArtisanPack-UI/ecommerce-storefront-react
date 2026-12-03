---
title: Toasts
menu_order: 30
meta_description: How server toasts reach the React storefront, the Toaster component, showing your own toasts and changing them with the toast filter.
---

# Toasts

The storefront shows its messages ("Added to your cart", "Coupon applied", errors) as toasts on one design-system toaster. The server queues them; this package shows them. How the server queues a toast and every toast option are covered in the [ecommerce-storefront-inertia toasts docs](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/frontend/toasts).

## How toasts reach the page

Toasts arrive two ways, and both end in `showStorefrontToast()`:

- **In the shared props.** After a form post redirects back, `ecommerceStorefront.toasts` holds the queued toasts. The layout shows them once per fresh response. Props that Inertia restores from history on Back or Forward are only marked as seen, so a toast never shows twice.
- **In a JSON answer.** A throttled JSON route answers `429` with a `toasts` key. The component that called the route passes the body to `showResponseToasts()`.

Every toast goes through the `ap.ecommerceStorefront.toast` filter before it shows.

## The `Toaster` component

`Toaster` is the storefront's toast region, matching the Livewire storefront's `<x-artisanpack-ec-toaster>`. The layout renders it once, so you only render it yourself when you draw storefront components outside the layout (a story, a test, a page without the storefront layout).

It wraps the design-system `Toaster` around the storefront's toaster (`getStorefrontToaster()`):

- placed at the top end of the screen from 768px, and along the bottom on smaller screens (`TOASTER_PLACEMENTS` from `-core`); the viewport is measured once, and the server and hydration start from the top-end placement,
- at most five toasts, 8px apart,
- labeled "Notifications", with "Dismiss notification" on each close button.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| None | | | `Toaster` takes no props. |

```tsx
import { Toaster } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function StandaloneCart(): ReactElement {
  return (
    <>
      {/* … storefront components … */}
      <Toaster />
    </>
  );
}
```

## Showing a toast

Call [`showStorefrontToast()`](../reference/functions.md#showstorefronttoast) with a `StorefrontToast` from `-core`. It applies the toast filter, then shows the result. It returns the toast's id, or `null` when the filter dropped it.

```tsx
import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { showStorefrontToast } from '@artisanpack-ui/ecommerce-storefront-react';

showStorefrontToast({
  title: __('Saved to your wishlist'),
  description: null,
  color: 'success',
});
```

How long a toast stays:

- A toast without an `action` closes after 5 seconds.
- A toast with an `action` stays until the shopper dismisses it.
- A toast with the `id` of one still showing replaces it.

## Toasts from JSON answers

When you call a storefront JSON route yourself, pass the parsed body to [`showResponseToasts()`](../reference/functions.md#showresponsetoasts). It shows each entry of the body's `toasts` array that has a string `title`, and ignores a body without one:

```ts
import { showResponseToasts } from '@artisanpack-ui/ecommerce-storefront-react';

const response = await fetch(url, { headers: { Accept: 'application/json' } });
const body: unknown = await response.json();

if (429 === response.status) {
  showResponseToasts(body);
}
```

The storefront's own JSON helper, [`postJson()`](../reference/functions.md#postjson), is documented with the cart components.

## Toast actions

A toast's `action` draws one button. [`runToastAction()`](../reference/functions.md#runtoastaction) runs it when pressed:

| `action.method` | What happens |
| --- | --- |
| `'post'` | An Inertia POST visit to `action.url`, keeping the scroll position, as the cart's "Undo" does. Only a root-relative URL on the same origin is posted to. |
| Not set | The browser opens `action.url`: a root-relative URL on the same origin, or any `http(s)` URL. |

A URL with a backslash or a control character is refused in both cases, because browsers read `/\evil.test` as `//evil.test`, another site. Any other URL does nothing.

## Changing toasts in the browser

Add a callback to the `ap.ecommerceStorefront.toast` filter (`HOOKS.toast` from `-core`) to change a toast or drop it. Return the toast, a changed copy, or `null` to drop it. A callback that returns anything other than an object drops the toast too.

```ts
// resources/js/ecommerce-storefront-extensions.ts
import { addFilter } from '@artisanpack-ui/hooks-js';
import { HOOKS, type StorefrontToast } from '@artisanpack-ui/ecommerce-storefront-core';

addFilter(HOOKS.toast, (toast: StorefrontToast): StorefrontToast | null => {
  if ('info' === toast.color) {
    return null;
  }

  return toast;
});
```

Import the module before the storefront renders. See [Client Registries](../extending/client-registries.md#where-to-register) and [Hooks](../reference/hooks.md#apecommercestorefronttoast).

## The toaster itself

[`getStorefrontToaster()`](../reference/functions.md#getstorefronttoaster) returns the design-system toaster the storefront shows its toasts on (`StorefrontToaster`, the return type of `createToaster()` from `@artisanpack-ui/react`). It is created on first use with at most five toasts, an 8px gap and a 5-second duration. Use it to dismiss toasts or to render your own `Toaster` from `@artisanpack-ui/react` around it.

[`resetStorefrontToaster()`](../reference/functions.md#resetstorefronttoaster) forgets the toaster so the next call creates a new one. It is meant for tests.
