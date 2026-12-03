---
title: Troubleshooting
menu_order: 99
meta_description: Symptoms, causes and fixes for common problems with the React storefront, from React and Inertia versions to styles, layouts, translations and SSR.
---

# Troubleshooting

Problems on the server side (routes, the root view, Vite manifest errors, payments, sessions) are covered in the -inertia [Troubleshooting](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/troubleshooting) page.

## Pages crash with an error that `use` is not a function

**Cause:** `@inertiajs/react` 3 is running on React 18. Inertia 3's `usePage()` calls React 19's `use()`, which React 18 doesn't have, so every storefront component that reads the page fails. It also happens when your bundler resolves `react` to a React 18 copy while the rest of the app has React 19.

**Fix:** Use React 19 with Inertia 3, or React 18 with Inertia 2 (and `inertiajs/inertia-laravel` 2). Make sure only one copy of React is bundled, for example with Vite's `resolve.dedupe: ['react', 'react-dom']`. See [Requirements](installation/requirements.md#react-and-inertia-versions).

## The page rejects with EcommerceStorefrontPageNotFoundError

The message reads `No ecommerce storefront page is registered as "…"`.

**Cause:** The resolver has no page under that name. Usually this package is on an older version than the Composer package, which renders a page the front end doesn't have yet. It also happens when your own resolver sends a non-storefront name to `resolveEcommerceStorefrontPage()`.

**Fix:** Install the same version of the Composer package, `-core` and this package. In a combined resolver, send only names for which `isEcommerceStorefrontPage()` is true to the storefront's resolver. To draw a storefront name yourself, use a `fallback`. See [Entry and Resolver](installation/entry-and-resolver.md).

## Buttons, inputs and dialogs are unstyled

**Cause:** The entry doesn't import `@artisanpack-ui/css`. The storefront stylesheet styles the `ec-*` elements, but the design-system components inside them need the design system's own styles and `--apui-*` tokens.

**Fix:** Import it at the top of the entry, before the storefront stylesheet, and rebuild:

```ts
import '@artisanpack-ui/css';
import '@artisanpack-ui/ecommerce-storefront-core/storefront.css';
```

## The whole storefront is unstyled

**Cause:** The entry doesn't import `@artisanpack-ui/ecommerce-storefront-core/storefront.css`, or a root view of your own is missing the `ec-storefront` class on `<body>`.

**Fix:** Import both stylesheets as above. With your own root view, add `ec-storefront` to `<body>` on storefront pages. See [Your Own Inertia Entry](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/installation/own-inertia-entry).

## A page of your own renders without the storefront layout, or crashes

**Cause:** The page's `layout` is a `function` declaration. Inertia 3 treats any layout with a `prototype` as a layout component and renders it with the page's props, not the page element. `storefrontLayout` and `checkoutLayout` are one-argument arrow functions for this reason.

**Fix:** Assign `storefrontLayout` or `checkoutLayout` directly, or write your layout as an arrow function that takes the page element:

```tsx
import { StorefrontLayout } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactNode } from 'react';

import { Banner } from './Banner';

const promoLayout = (page: ReactNode) => (
  <StorefrontLayout>
    <Banner />
    {page}
  </StorefrontLayout>
);

MyPage.layout = promoLayout;
```

See [Pages and Layouts](usage/pages-and-layouts.md).

## Strings show in English in another locale

**Cause:** One of these:

- The entry doesn't call `loadTranslations()` before the first page renders.
- With SSR, the SSR entry doesn't call `loadPageTranslations(page)` inside `render`.
- The string isn't in -inertia's catalog. `__()` and `trans_choice()` fall back to the English key without an error, so a string your own component translates, or a string from a newer version of this package, stays in English until -inertia's `lang/` files have the key.
- The locale changed during an Inertia visit. The catalog only arrives with a full page load.

**Fix:** Call `loadTranslations()` at the top of the client entry and `loadPageTranslations(page)` in the SSR entry's `render`, right before `renderToString()` (see [Server-Side Rendering](installation/server-side-rendering.md)). Keep the packages on the same version. Add your own strings to the catalogs on the server. See [Localization](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/localization).

## React warns about a hydration mismatch

**Cause:** The browser rendered something different from the SSR server. Common reasons:

- A component of yours reads `window`, `document`, `localStorage` or the current time while rendering.
- The SSR entry loads translations once at the top of the file, so the server rendered another request's language.

**Fix:** Read browser state in an effect, as the storefront's theme toggle does, and call `loadPageTranslations(page)` inside `render`. See [What the pages do on the server](installation/server-side-rendering.md#what-the-pages-do-on-the-server).

## A registration has no effect

**Cause:** The `ap.ecommerceStorefront.register` action was added after the first storefront page rendered. The hook fires once, the first time the registries are built.

**Fix:** Add your action before `createInertiaApp()` runs, for example by importing your registration module at the top of the entry. See [Client Registries](extending/client-registries.md).

## usePage() throws in tests or Storybook

**Cause:** The component rendered outside an Inertia app. Storefront components read the page with Inertia's `usePage()`.

**Fix:** Alias `@inertiajs/react` to a stand-in like the package's `.storybook/inertia.tsx`, and in Vitest inline this package with `server.deps.inline` so its own imports get the alias. See [Testing](advanced/testing.md#the-inertia-stand-in).

## Commerce blocks on other pages keep their plain-HTML fallback

**Cause:** `hydrateStorefrontBlocks()` leaves an island's fallback in place when:

- the request for its props to the `blocks.props` route fails, or the block has nothing to show;
- it can't work out the storefront's URL, which happens on pages Inertia didn't render;
- the island's name isn't a registered `artisanpack-commerce/…` block;
- `interactiveOnly` is set and the block is display-only.

**Fix:** On pages the storefront didn't render, call `configureStorefrontBlocks({ storefrontUrl: '/shop' })` (with your storefront's home URL) before hydrating. Check the browser's network panel for the `blocks.props` request. See [Visual Editor Blocks](extending/visual-editor-blocks.md).

## The Stripe payment form doesn't load

**Cause:** `@stripe/stripe-js` isn't installed. It is an optional peer that the Stripe driver imports only when its form mounts. Or the engine has no Stripe publishable key.

**Fix:** Run `npm install @stripe/stripe-js` and rebuild. For the keys, see [Payment Drivers](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/checkout/payment-drivers) in the -inertia docs.
