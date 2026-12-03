---
title: Server-Side Rendering
menu_order: 30
meta_description: What the React storefront needs to render on Inertia's SSR server and hydrate in the browser, on Inertia 2 and 3.
---

# Server-Side Rendering

Server-side rendering (SSR) is optional. Every storefront page works without it, and the root view prints each page's search-engine tags either way. With SSR, Inertia's SSR server renders the page body to HTML too, and the browser hydrates that markup.

This page covers the two React entries. The server half (the `--ssr` install flag, the Vite `ssr` option, starting the SSR server, `INERTIA_SSR_ENABLED` and keeping the storefront client-rendered) is in the -inertia [Server-Side Rendering](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/installation/server-side-rendering) guide. Run `php artisan ecommerce-storefront-inertia:install --stack=react --ssr` to print both entries.

## The client entry

With SSR, the client entry hydrates the server's markup with `hydrateRoot()` instead of rendering from scratch with `createRoot()`:

```tsx
import '@artisanpack-ui/css';
import '@artisanpack-ui/ecommerce-storefront-core/storefront.css';
import { loadTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import { resolveEcommerceStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-react';
import { createInertiaApp } from '@inertiajs/react';
import { hydrateRoot } from 'react-dom/client';

loadTranslations();

createInertiaApp({
  resolve: (name) => resolveEcommerceStorefrontPage(name),
  setup({ el, App, props }) {
    hydrateRoot(el, <App {...props} />);
  },
});
```

`loadTranslations()` runs once, at the top: in the browser it reads the translations element the root view embeds.

## The SSR entry

The SSR server runs a second entry, `resources/js/ecommerce-storefront-ssr.tsx`:

```tsx
import { loadPageTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import { resolveEcommerceStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-react';
import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import ReactDOMServer from 'react-dom/server';

createServer((page) =>
  createInertiaApp({
    page,
    render: (app) => {
      loadPageTranslations(page);

      return ReactDOMServer.renderToString(app);
    },
    resolve: (name) => resolveEcommerceStorefrontPage(name),
    setup: ({ App, props }) => <App {...props} />,
  }),
);
```

It imports no stylesheet: the browser loads the styles from the client entry.

### Load translations in `render`

The SSR server has no document, so `loadTranslations()` can't read the translations element. Instead, a page the SSR server may render carries its locale's strings in the `ecommerceStorefront.translations` prop, and [`loadPageTranslations(page)`](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript#loadpagetranslations) reads them from there.

Call it inside `render`, right before `renderToString()`, not in `setup`. One SSR process renders many requests in many locales, and `-core` keeps one set of translations per process. Inertia awaits between `setup` and `render`, so another request could load its own language in that gap. `renderToString()` is synchronous, so nothing runs between loading a page's strings and rendering it, and a page with no translations falls back to English rather than keeping the last page's.

If your app already has an SSR entry, resolve the storefront's pages in it with `isEcommerceStorefrontPage()`, as in [Combining it with your own pages](entry-and-resolver.md#combining-it-with-your-own-pages), and call `loadPageTranslations(page)` in its `render`, right before `renderToString()`. It is harmless on your own pages.

## What the pages do on the server

The package's test suite renders every page story through the real `@inertiajs/react` with no `window` or `document`, then hydrates the result in a browser environment and checks that React reports no mismatch. That holds for you as long as your own components follow the same rules:

- **No browser globals while rendering.** The pages and layouts don't touch `window`, `document` or `localStorage` while rendering on the server: they read them in effects and event handlers, or check that they exist first.
- **Theme after hydration.** The design system's theme toggle reads a shopper's saved theme in an effect, so a shopper who saved the dark theme still hydrates the server's light markup without a mismatch, then switches.
- **Head tags from the layout.** The storefront layout renders the shared `ecommerceStorefront.seo` prop with Inertia's `<Head>`: the title, description, canonical URL, robots rule, Open Graph tags and JSON-LD, each keyed so the head manager replaces the root view's copy instead of adding a second one. A page without a title gets "Shop".

Components you register in the [client registries](../extending/client-registries.md) render on the server too, so they need to follow the first rule.

## Inertia 2 and 3

The entries above work on both. What differs is the markup the SSR server returns:

| | Inertia 3 (React 19) | Inertia 2 (React 18) |
| --- | --- | --- |
| Head element keys | `data-inertia="description"`, and `data-inertia=""` on the title | `inertia="description"`, and a bare `inertia` on the title |
| App element | Marked `data-server-rendered="true"` | Not marked |

The root view prints the keyed tags in a form both head managers replace, so you don't need to do anything about the difference. It only matters if you test the SSR output yourself. See [Testing](../advanced/testing.md#server-rendering).

Keep `@inertiajs/react` on the same major version as `inertiajs/inertia-laravel`, and use Inertia 2 with React 18. See [Requirements](requirements.md#react-and-inertia-versions).
