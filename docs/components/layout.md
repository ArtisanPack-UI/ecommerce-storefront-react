---
title: Layout
menu_order: 10
meta_description: StorefrontLayout and the header pieces it draws: the account and currency actions, the header search and the cart button.
---

# Layout

Every storefront page renders inside `StorefrontLayout`. Pages assign it as Inertia's persistent layout with `storefrontLayout` or `checkoutLayout`, so the cart drawer and the toaster stay mounted between visits. How pages pick a layout is covered in [Pages and Layouts](../usage/pages-and-layouts.md).

Everything the layout draws comes from the `ecommerceStorefront` shared prop: the store's name and mark, the navigation, the footer columns, the search route, the header actions, the currency switcher, the cart and the SEO tags. The keys are listed in [Shared Props](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/frontend/shared-props) in the -inertia docs.

## StorefrontLayout

The storefront layout. It mirrors ecommerce-storefront-livewire's `layouts/app` and draws, in order:

- the page's `<title>` and search-engine tags, through Inertia's `<Head>`
- a "Skip to content" link (`ec-skip-link`)
- the sticky store header (`ec-header`): the store's mark and name (`ec-brand`), the store navigation, the header search, and the header actions. Below 768px a menu button opens the navigation in a start-side drawer. With `chrome="checkout"` it draws the slim secure header (`ec-checkout-header`) instead: the brand, "Secure checkout" and "Back to cart".
- the page, inside `<main class="ec-main">`, in `#ecommerce-storefront-content`
- the footer (`ec-footer`): the brand and tagline, the link columns, the copyright, the currency switcher and the theme toggle. The checkout chrome has no footer.
- the [toaster](../usage/toasts.md), the [cart drawer](cart.md) and the cart merge prompt

It also adds the `ec-storefront` class to `<body>`, sets `data-storefront-chrome="checkout"` on `<body>` for the checkout chrome, and gives Inertia's root element `display: contents` so the header, content and footer lay out as in Livewire.

Each time a fresh `ecommerceStorefront` prop arrives, the layout shows its queued `toasts` and, when `cart.open` is `true` (sent after an add to cart), opens the cart drawer. Props restored from browser history do neither.

The header search shows only when the shared `search.url` is not `null`. The header actions come from the `headerActions` client registry, keyed by the `component` of each `ecommerceStorefront.headerActions` entry. An entry with no registered component draws nothing.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | | The page. |
| `chrome` | `StorefrontChrome` (`'default' \| 'checkout'`) | `'default'` | `checkout` draws the slim secure header and no navigation or footer. |

You rarely render it yourself. Assign one of the two layout functions instead:

```tsx
import { storefrontLayout } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export default function GiftCards(): ReactElement {
  return <h1>Gift cards</h1>;
}

GiftCards.layout = storefrontLayout;
```

`storefrontLayout` and `checkoutLayout` are arrow functions on purpose, so Inertia 2 and 3 both call them with the page element. See [Pages and Layouts](../usage/pages-and-layouts.md).

## Header actions

The header's action slots come from the `headerActions` [client registry](../extending/client-registries.md). The built-ins register under the keys the server names, `currency` (position 10), `account` (20) and `cart` (30). A satellite adds its own (a wishlist button, say) or replaces a built-in by registering under its key. Every header action receives one prop:

| Prop | Type | Default | Description |
|---|---|---|---|
| `action` | `StorefrontHeaderAction` | | The `{ key, component }` entry from `ecommerceStorefront.headerActions`. |

The type of these props is exported as `HeaderActionProps`. The server side of header actions is covered in [Navigation](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/navigation#header-actions) in the -inertia docs.

```tsx
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import type {
  HeaderActionProps,
  ReactStorefrontRegistries,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { addAction } from '@artisanpack-ui/hooks-js';
import { Button } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

function WishlistAction({ action }: HeaderActionProps): ReactElement {
  return (
    <Button
      variant="ghost"
      color="neutral"
      size="sm"
      iconOnly
      leadingIcon="heart"
      href="/wishlist"
      aria-label="Wishlist"
      data-header-action={action.key}
    />
  );
}

addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
  registries.headerActions.register('wishlist', WishlistAction, { position: 25 });
});
```

`registerHeaderActions()` and `registerHeaderActionBuiltIns()` add the built-ins. They're listed in [Functions](../reference/functions.md#registerheaderactions).

### AccountAction

The built-in `account` action: an icon-only ghost button with the `user` icon that links to the shopper's account when signed in, or to "Sign in" otherwise. It reads `account` (its `url` and `label`) from the shared props and draws nothing when `account` is `null`, which happens when neither route exists. It carries `data-header-action="account"`.

It takes no props of its own. The registry passes `action`, which it ignores.

### CurrencyAction

The built-in `currency` action: the [currency switcher](shared.md#currencyswitcher) with `placement="header"`. It takes no props of its own.

### CartHeaderButton

The built-in `cart` action, mirroring ecommerce-storefront-livewire's `Cart/HeaderButton`. It draws a `div.ec-cart-button` holding a link to the cart with the `shopping-bag` icon and, when the cart isn't empty, a count badge. Its spoken label is "Cart, 3 items".

When the page has a cart drawer, clicking it opens the drawer instead of following the link, and the drawer hands focus back to the button when it closes. It reads `cart.url` and `cart.count` from the shared props and draws only its wrapper when `cart.url` is `null`.

It takes no props of its own. See [Cart Drawer](../usage/cart-drawer.md) for the drawer it opens.

## HeaderSearch

The header search box, mirroring ecommerce-storefront-livewire's `Search/HeaderSearch`. It draws `div.ec-search`: a `role="search"` form that submits `q` to the search page, an ARIA 1.2 combobox input, and a popover listbox (`ec-search__popover`) of product suggestions, category suggestions and "See all N results".

From two characters, 300ms after the last key, it fetches suggestions from the `search.suggest` JSON route (the search page's URL plus `/suggest`; see [`suggestionsUrl()`](../reference/functions.md#suggestionsurl)). The arrow keys move the highlight, Enter opens the highlighted option or submits the form, and Escape closes the popover. A polite status announces the suggestion count, or that searching is throttled or unavailable. Pressing `/` outside a text field or widget focuses the box unless a modal is open. The shared `search.shortcut` (the `search.keyboard_shortcut` config key) turns the shortcut, its hint and `aria-keyshortcuts` off.

It reads `search.url` and `search.shortcut` from the shared props. When `search.url` is `null` it never looks anything up. The layout draws it through [SearchBox](shared.md#searchbox).

| Prop | Type | Default | Description |
|---|---|---|---|
| `inputId` | `string` | `'ecommerce-header-search'` | The input's id. The listbox's id is this plus `-results`. |
| `debounce` | `number` | `300` | How long typing waits before asking for suggestions, in ms. |
| `defaultQuery` | `string` | `''` | The term to start with. For stories and tests. |
| `defaultResults` | `StorefrontHeaderSearchResults` | | Suggestions to start with, in the shape the JSON route answers. For stories and tests. |
| `defaultOpen` | `boolean` | `false` | Starts with the popover open. For stories and tests. |
| `defaultLoading` | `boolean` | `false` | Starts in the loading state. For stories and tests. |

```tsx
import { HeaderSearch } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function SidebarSearch(): ReactElement {
  return <HeaderSearch inputId="sidebar-search" />;
}
```

> **Note:** Give each search box on a page its own `inputId`. The listbox and option ids are built from it.

## Breadcrumbs

The storefront's breadcrumbs are `StorefrontBreadcrumbs`, documented with the catalog components in [Catalog](catalog.md#storefrontbreadcrumbs).
