---
title: Entry and Resolver
menu_order: 20
meta_description: The storefront's Inertia entry file, its stylesheets, the page resolver and its fallback, and resolving your own pages beside the storefront's.
---

# Entry and Resolver

The storefront boots from an Inertia entry file that imports the styles, loads the translations and hands page names to this package's resolver. This page covers that file and the resolver API.

## The entry file

`php artisan ecommerce-storefront-inertia:install --stack=react` prints the entry. Create it at `resources/js/ecommerce-storefront.tsx`, the path the config's `inertia.entry` names by default:

```tsx
import '@artisanpack-ui/css';
import '@artisanpack-ui/ecommerce-storefront-core/storefront.css';
import { loadTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import { resolveEcommerceStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-react';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

loadTranslations();

createInertiaApp({
  resolve: (name) => resolveEcommerceStorefrontPage(name),
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
```

Line by line:

- **`import '@artisanpack-ui/css'`** loads the design system's styles and `--apui-*` tokens. The design-system components the pages use are unstyled without it.
- **`import '@artisanpack-ui/ecommerce-storefront-core/storefront.css'`** loads the storefront's own `ec-*` styles, the same ones as ecommerce-storefront-livewire 2.0. They read the design system's tokens, so import them after `@artisanpack-ui/css`.
- **`loadTranslations()`** reads the current locale's strings from the element the root view embeds. Call it before the first page renders. See [`loadTranslations()`](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript#loadtranslations).
- **`resolveEcommerceStorefrontPage`** turns an `EcommerceStorefront/…` page name into its page component.

Import each stylesheet once, in the entry. The pages set their own layouts (header, footer, cart drawer and toaster), so the entry needs nothing else.

Then add the entry and `@vitejs/plugin-react` to `vite.config.js` and build. Those steps are in the -inertia [React](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/installation/react#4-add-the-plugin-and-the-entry-to-vite) guide.

> **Tip:** To render pages on the server, the client entry uses `hydrateRoot()` instead of `createRoot()`, and a second entry runs on the SSR server. See [Server-Side Rendering](server-side-rendering.md).

## How a page is resolved

The server renders each storefront page by name, such as `EcommerceStorefront/Product/Show`. The resolver strips nothing and guesses nothing: it looks the name up in [`PAGES`](#pages), loads that page's module on demand and returns its default export, wrapped by `withStorefrontPage()`.

The wrapper:

- registers the built-in client components and fires the `ap.ecommerceStorefront.register` client hook, once;
- passes the page's props through the `ap.ecommerceStorefront.pageProps` filter before the page renders;
- draws a visual-editor template's blocks in place of the page's own content when the page has a template and a template renderer is set;
- keeps the page's persistent `layout`.

The resolver keeps each wrapped page, so a name resolves to the same component every time and Inertia's persistent layouts stay mounted between visits. See [Pages and Layouts](../usage/pages-and-layouts.md) for the pages, their layouts and `withStorefrontPage()`, and [Client Hooks](../reference/hooks.md) for the hooks.

## `resolveEcommerceStorefrontPage()`

```ts
const resolveEcommerceStorefrontPage: (name: string) => Promise<StorefrontPageComponent>;
```

Resolves an `EcommerceStorefront/…` page name to its wrapped page component. Hand it to `createInertiaApp({ resolve })`. It is `createEcommerceStorefrontResolver()` with no options.

| Parameter | Type | Description |
| --- | --- | --- |
| `name` | `string` | The page name Inertia asks for, such as `EcommerceStorefront/Cart/Index`. |

**Returns:** `Promise<StorefrontPageComponent>`. It rejects with `EcommerceStorefrontPageNotFoundError` (from `-core`) for a name it has no page for, including any name without the `EcommerceStorefront/` prefix.

**Since:** 1.0.0

```tsx
import { resolveEcommerceStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-react';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

createInertiaApp({
  resolve: (name) => resolveEcommerceStorefrontPage(name),
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
```

## `createEcommerceStorefrontResolver()`

```ts
function createEcommerceStorefrontResolver(
  options?: EcommerceStorefrontResolverOptions,
): (name: string) => Promise<StorefrontPageComponent>;
```

Builds a page resolver of your own. Use it when you need a fallback for page names this package has no page for, for example a page your app adds to the storefront. To replace one of the package's own pages, see [Replacing a built-in page](#replacing-a-built-in-page): the fallback never runs for a name the package has.

| Parameter | Type | Description |
| --- | --- | --- |
| `options` | `EcommerceStorefrontResolverOptions` | The resolver options. Defaults to `{}`. |

**Returns:** `(name: string) => Promise<StorefrontPageComponent>`. Without a `fallback`, an unknown name rejects with `EcommerceStorefrontPageNotFoundError`.

**Since:** 1.0.0

### `EcommerceStorefrontResolverOptions`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `fallback` | `(name: string) => StorefrontPageComponent \| Promise<StorefrontPageComponent>` | none | Draws a page name the package has no page for, instead of rejecting. It receives the full name, prefix included. |

The fallback only runs when the name isn't in `PAGES`. Any other error, such as a page module that fails to load, still rejects. A page the fallback returns is wrapped by `withStorefrontPage()` like the built-in ones, so it gets the `pageProps` filter and the registries, and the resolver keeps it for later visits.

```tsx
import {
  createEcommerceStorefrontResolver,
  storefrontLayout,
  type StorefrontPageComponent,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

const ownPages = import.meta.glob<{ default: StorefrontPageComponent }>('./storefront/**/*.tsx');

const resolveStorefrontPage = createEcommerceStorefrontResolver({
  fallback: async (name) => {
    const load = ownPages[`./storefront/${name.replace('EcommerceStorefront/', '')}.tsx`];

    if (undefined === load) {
      throw new Error(`No page for ${name}`);
    }

    const page = (await load()).default;

    page.layout ??= storefrontLayout;

    return page;
  },
});

createInertiaApp({
  resolve: (name) => resolveStorefrontPage(name),
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
```

> **Warning:** A page's `layout` must be a one-argument arrow function, like `storefrontLayout` and `checkoutLayout`. Inertia 3 treats a `function` declaration as a layout component and passes it the page's props instead of the page element. See [Troubleshooting](../troubleshooting.md#a-page-of-your-own-renders-without-the-storefront-layout-or-crashes).

### Replacing a built-in page

The resolver finds every name in `PAGES` itself, so a fallback can't replace `EcommerceStorefront/Product/Show` or any other built-in page. Look up your own replacements first, wrap them with [`withStorefrontPage()`](../reference/functions.md#withstorefrontpage) (the resolver only wraps the pages it returns), and send every other name to the storefront's resolver:

```tsx
import {
  resolveEcommerceStorefrontPage,
  storefrontLayout,
  withStorefrontPage,
  type StorefrontPageComponent,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

import ProductPage from './storefront/Product/Show';

ProductPage.layout ??= storefrontLayout;

const replacements: Record<string, StorefrontPageComponent> = {
  'EcommerceStorefront/Product/Show': withStorefrontPage('EcommerceStorefront/Product/Show', ProductPage),
};

createInertiaApp({
  resolve: (name) => replacements[name] ?? resolveEcommerceStorefrontPage(name),
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
```

## `PAGES`

```ts
const PAGES: Record<string, PageLoader<StorefrontPageComponent>>;
```

Every page this package draws, keyed by page name without the `EcommerceStorefront/` prefix. Each loader imports its page module on demand. The resolver is built from it with `-core`'s [`createPageResolver()`](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript#createpageresolver).

| Key | Page name |
| --- | --- |
| `Catalog/Index` | `EcommerceStorefront/Catalog/Index` |
| `Catalog/CategoryShow` | `EcommerceStorefront/Catalog/CategoryShow` |
| `Catalog/TagShow` | `EcommerceStorefront/Catalog/TagShow` |
| `Search/Index` | `EcommerceStorefront/Search/Index` |
| `Product/Show` | `EcommerceStorefront/Product/Show` |
| `Cart/Index` | `EcommerceStorefront/Cart/Index` |
| `Checkout/Index` | `EcommerceStorefront/Checkout/Index` |
| `Order/Confirmation` | `EcommerceStorefront/Order/Confirmation` |
| `Order/Lookup` | `EcommerceStorefront/Order/Lookup` |
| `Account/OrderShow` | `EcommerceStorefront/Account/OrderShow` |
| `Account/Dashboard` | `EcommerceStorefront/Account/Dashboard` |
| `Account/Orders` | `EcommerceStorefront/Account/Orders` |
| `Account/Addresses` | `EcommerceStorefront/Account/Addresses` |
| `Account/Downloads` | `EcommerceStorefront/Account/Downloads` |
| `Account/Profile` | `EcommerceStorefront/Account/Profile` |
| `Account/Claim` | `EcommerceStorefront/Account/Claim` |

Which controller renders each name, and with which props, is in the -inertia [Pages](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/frontend/pages#every-page) docs.

**Since:** 1.0.0

```ts
import { PAGES } from '@artisanpack-ui/ecommerce-storefront-react';

const hasPage = (path: string): boolean => path in PAGES;

hasPage('Product/Show'); // true
```

## Combining it with your own pages

To serve your app's own Inertia pages from the same entry, send storefront names to the storefront's resolver and every other name to yours. `isEcommerceStorefrontPage()` from `-core` tells them apart: it is true for a name that starts with `EcommerceStorefront/`.

```tsx
import '@artisanpack-ui/css';
import '@artisanpack-ui/ecommerce-storefront-core/storefront.css';
import { isEcommerceStorefrontPage, loadTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import { resolveEcommerceStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-react';
import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

const appPages = import.meta.glob<{ default: ComponentType }>('./Pages/**/*.tsx');

async function resolveAppPage(name: string): Promise<ComponentType> {
  const load = appPages[`./Pages/${name}.tsx`];

  if (undefined === load) {
    throw new Error(`No page for ${name}`);
  }

  return (await load()).default;
}

loadTranslations();

createInertiaApp({
  resolve: (name) =>
    isEcommerceStorefrontPage(name) ? resolveEcommerceStorefrontPage(name) : resolveAppPage(name),
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
```

Keep your own pages out of the storefront's resolver. A page the storefront's resolver returns is wrapped for the storefront, and a fallback that served every unknown name would wrap your app's pages too.

Serving the storefront from your app's root view also needs a few elements in that view: the translations element, the storefront's head tags and the `ec-storefront` body class. See [Your Own Inertia Entry](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/installation/own-inertia-entry) in the -inertia docs.
