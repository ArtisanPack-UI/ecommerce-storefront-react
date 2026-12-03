---
title: Pages and Layouts
menu_order: 10
meta_description: Every React page the storefront draws, the layout each one uses, the page wrapper, and how to reuse the layouts in your own pages.
---

# Pages and Layouts

The resolver turns an `EcommerceStorefront/…` page name into a page component from `PAGES`. Every page sets its own persistent layout, and the resolver wraps every page in the page wrapper, which sets up the client registries and filters the page's props. Setting up the resolver is covered in [Entry and Resolver](../installation/entry-and-resolver.md).

## Every page

`PAGES` maps each page path (the name without `EcommerceStorefront/`) to a loader for its module, so a page's code only downloads when a shopper visits it. Each module default-exports its page component.

| Page name | File | Layout | What it draws |
| --- | --- | --- | --- |
| `EcommerceStorefront/Catalog/Index` | `pages/Catalog/Index.tsx` | `storefrontLayout` | The page header (breadcrumbs, the "All products" title and the catalog description), then the product listing. |
| `EcommerceStorefront/Catalog/CategoryShow` | `pages/Catalog/CategoryShow.tsx` | `storefrontLayout` | The breadcrumbs, the category's header card (the "Category" eyebrow, name, description, sub-category chips and image), then the listing for the category. |
| `EcommerceStorefront/Catalog/TagShow` | `pages/Catalog/TagShow.tsx` | `storefrontLayout` | The breadcrumbs, a card with the "Tag" eyebrow and the tag's name, then the listing for the tag. |
| `EcommerceStorefront/Search/Index` | `pages/Search/Index.tsx` | `storefrontLayout` | The breadcrumbs, the title, a large search field and button (it also works without JavaScript), "Did you mean" links, then the results listing. Typing searches 500ms after the last key. |
| `EcommerceStorefront/Product/Show` | `pages/Product/Show.tsx` | `storefrontLayout` | The breadcrumbs, the gallery beside the summary (category, name, rating, price, short description, stock, SKU, the purchase form, the sold-out notice and the highlights), the "Product details" accordion, then the product's sections. |
| `EcommerceStorefront/Cart/Index` | `pages/Cart/Index.tsx` | `storefrontLayout` | The cart with its "Your cart" title. |
| `EcommerceStorefront/Checkout/Index` | `pages/Checkout/Index.tsx` | `checkoutLayout` | The checkout, multi-step or single page. |
| `EcommerceStorefront/Order/Confirmation` | `pages/Order/Confirmation.tsx` | `storefrontLayout` | The order confirmation, titled "Thank you for your order". |
| `EcommerceStorefront/Order/Lookup` | `pages/Order/Lookup.tsx` | `storefrontLayout` | The guest order lookup, titled "Find your order". |
| `EcommerceStorefront/Account/OrderShow` | `pages/Account/OrderShow.tsx` | `storefrontLayout` | One order. On the account route it sits in the account shell. The guest view a signed link opens has no shell and shows the order read-only. |
| `EcommerceStorefront/Account/Dashboard` | `pages/Account/Dashboard.tsx` | `storefrontLayout` | The account dashboard in the account shell. |
| `EcommerceStorefront/Account/Orders` | `pages/Account/Orders.tsx` | `storefrontLayout` | The order history in the account shell. |
| `EcommerceStorefront/Account/Addresses` | `pages/Account/Addresses.tsx` | `storefrontLayout` | The address book in the account shell. |
| `EcommerceStorefront/Account/Downloads` | `pages/Account/Downloads.tsx` | `storefrontLayout` | Downloads and license keys in the account shell. |
| `EcommerceStorefront/Account/Profile` | `pages/Account/Profile.tsx` | `storefrontLayout` | The profile and notification preferences in the account shell. |
| `EcommerceStorefront/Account/Claim` | `pages/Account/Claim.tsx` | `storefrontLayout` | Claiming guest orders, in the account shell. |

The route, controller and props type behind each page are listed in the [ecommerce-storefront-inertia page list](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/frontend/pages). The components the pages are built from are documented under [Components](../components.md).

The product page draws its purchase form from the `productForms` registry and its sections and sold-out notice from `productSections`. The cart draws its sections from `cartSections`, and the checkout draws payment and satellite steps from `paymentDrivers` and `checkoutSteps`. See [Client Registries](../extending/client-registries.md).

## The layouts

Every page sets Inertia's persistent `layout`, so the layout stays mounted between visits. The toaster, the cart drawer and its open state outlive each visit.

| Layout | Used by | Draws |
| --- | --- | --- |
| `storefrontLayout` | Every page except the checkout | "Skip to content", the sticky header (the store's mark and name, the store navigation, the header search and the header actions, with the navigation in a drawer below 768px), the page, the footer (link columns, copyright, the currency switcher and the theme toggle), then the toaster, the cart drawer and the cart merge prompt. |
| `checkoutLayout` | `Checkout/Index` | The slim secure header (the store's mark, "Secure checkout" and "Back to cart"), the page, no navigation and no footer, then the toaster, the cart drawer and the merge prompt. |

Both are `StorefrontLayout` with a different `chrome` (`default` or `checkout`). Both also:

- render the page's title and search-engine tags from `ecommerceStorefront.seo` with Inertia's `<Head>`,
- show each fresh response's queued toasts once (see [Toasts](toasts.md)),
- open the cart drawer when a response asks for it with `cart.open` (see [Cart Drawer](cart-drawer.md)),
- add the `ec-storefront` class to `<body>`, and set `data-storefront-chrome="checkout"` on it for the checkout.

`StorefrontLayout` and its props are documented in [Layout components](../components/layout.md#storefrontlayout).

### Reusing the layout in your own pages

A page of your own can sit in the storefront's layout, for example a page under `/shop` that the storefront doesn't draw. Assign the exported layout the same way the storefront's pages do:

```tsx
// resources/js/Pages/Shop/SizeGuide.tsx
import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { storefrontLayout } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export default function SizeGuide(): ReactElement {
  return <h1>{__('Size guide')}</h1>;
}

SizeGuide.layout = storefrontLayout;
```

The layout reads the `ecommerceStorefront` shared prop, so the page must be served by a route that shares it (the storefront's route groups do).

> **Warning:** Assign `storefrontLayout` or `checkoutLayout` itself, or another one-argument arrow function. Don't wrap it in a `function` declaration such as `function layout(page) { … }`. Inertia 3 treats a layout that has a `prototype` (any `function` declaration or class) as a layout component and passes it the page's props instead of the page element. A one-argument arrow function has no `prototype`, so Inertia 3 calls it with the page element, as Inertia 2 always does.

To change the layout around one page, write the arrow function yourself:

```tsx
import { StorefrontLayout } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactNode } from 'react';

SizeGuide.layout = (page: ReactNode) => <StorefrontLayout chrome="checkout">{page}</StorefrontLayout>;
```

## The page wrapper

`resolveEcommerceStorefrontPage()` and `createEcommerceStorefrontResolver()` hand Inertia each page wrapped with `withStorefrontPage()`. Pages from a resolver's `fallback` are wrapped too. Each time the wrapped page renders, the wrapper:

1. Adds every built-in registration (`registerBuiltIns()`), then creates the client registries. The first time, that fires `ap.ecommerceStorefront.register` with them. See [Client Registries](../extending/client-registries.md).
2. Passes the page's props through the `ap.ecommerceStorefront.pageProps` filter with `filterPageProps()`.
3. Draws the page. When the page renders through a visual-editor template (`ecommerceStorefrontTemplate` is set) and a template renderer was set with `setStorefrontTemplateRenderer()`, it draws the template's block tree instead. See [Visual-Editor Blocks](../extending/visual-editor-blocks.md#templated-pages).

The wrapper keeps the page's `layout`, so the persistent layout still works.

### Wrapping a page yourself

Wrap a page with [`withStorefrontPage()`](../reference/functions.md#withstorefrontpage) when your own resolver serves it under a storefront page name, so it gets the registries and the props filter like the storefront's own pages:

```tsx
import { withStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-react';

import WishlistPage from './Pages/Wishlist';

export const Wishlist = withStorefrontPage('EcommerceStorefront/Wishlist/Index', WishlistPage);
```

Don't wrap pages you hand to a resolver's `fallback`: the resolver wraps them already.

### Filtering props outside a page

[`filterPageProps()`](../reference/functions.md#filterpageprops) applies the `ap.ecommerceStorefront.pageProps` filter to any props, with a page name. When a filter returns `null`, an array or a value that isn't an object, it's ignored and the original props are used, so a broken callback can't blank the page. Any other object, even a `Date` or a class instance, is used as the props, so return a plain object.

```ts
import { filterPageProps } from '@artisanpack-ui/ecommerce-storefront-react';

const props = filterPageProps({ highlights: [] }, 'EcommerceStorefront/Product/Show');
```

Adding a `pageProps` filter is shown in [Client Registries](../extending/client-registries.md#filtering-page-props).

## The `StorefrontPageComponent` type

`StorefrontPageComponent<TProps>` is a React component type with Inertia's optional `layout`: a function that takes the page element and returns what to render. `PAGES`, the resolvers, the `fallback` option and `withStorefrontPage()` all use it, and it is typed so that `createInertiaApp({ resolve })` accepts the resolver in Inertia 2 and 3.

```ts
// The type as the package declares it.
import type { ComponentType, ReactNode } from 'react';

export type StorefrontPageComponent<TProps = any> = ComponentType<TProps> & {
  layout?: (page: ReactNode) => ReactNode;
};
```

See [TypeScript](../reference/typescript.md) for every exported type.
