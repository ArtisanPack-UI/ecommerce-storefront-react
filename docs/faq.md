---
title: FAQ
menu_order: 95
meta_description: "Short answers about the React storefront: the server package, React and Inertia versions, your own pages, styles, translations, SSR and Stripe."
---

# FAQ

## Do I need the Composer package too?

Yes. This package only draws the pages. The routes, controllers, props, root view and install command come from [`artisanpack-ui/ecommerce-storefront-inertia`](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/home), and the pages expect the props it sends.

## Can I use React 18?

Yes, with `@inertiajs/react` 2 (and `inertiajs/inertia-laravel` 2). Inertia 3 needs React 19. See [Requirements](installation/requirements.md#react-and-inertia-versions).

## Do the storefront packages need the same version?

Yes. The Composer package, `@artisanpack-ui/ecommerce-storefront-core` and this package release together and share one version number. A front end behind the server usually shows up as `EcommerceStorefrontPageNotFoundError`. See [Requirements](installation/requirements.md#one-version-for-the-storefront-packages).

## Is there a Vue version?

Yes: `@artisanpack-ui/ecommerce-storefront-vue`. An app uses one or the other, as the -inertia config's `inertia.stack` picks. See [Vue](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/installation/vue).

## Can I serve my own Inertia pages from the same entry?

Yes. Send names for which `isEcommerceStorefrontPage()` is true to `resolveEcommerceStorefrontPage()`, and the rest to your own resolver. See [Combining it with your own pages](installation/entry-and-resolver.md#combining-it-with-your-own-pages).

## Can I replace one of the storefront's pages?

To change part of a page, use the [client registries](extending/client-registries.md) or the `ap.ecommerceStorefront.pageProps` filter. To draw a whole page yourself, check the name in your resolver before the storefront's resolver sees it, and wrap your page with `withStorefrontPage()` so it still gets the registries and the props filter. See [Pages and Layouts](usage/pages-and-layouts.md).

A resolver's `fallback` only runs for names this package has no page for. See [`createEcommerceStorefrontResolver()`](installation/entry-and-resolver.md#createecommercestorefrontresolver).

## Does it need Tailwind or daisyUI?

No. The pages are built from `@artisanpack-ui/react` and styled by `@artisanpack-ui/css` and the storefront stylesheet from `-core`, which use the design system's `--apui-*` tokens.

## Where are the translations?

On the server. The package ships no language files: its strings go through `__()` and `trans_choice()` from `-core`, which read the catalog the -inertia root view embeds. To change or add a language, see [Localization](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/localization).

## Do I need server-side rendering?

No. Every page works without it, and the root view prints each page's search-engine tags either way. SSR adds the page body to the first response. See [Server-Side Rendering](installation/server-side-rendering.md).

## Do I need `@stripe/stripe-js`?

Only for Stripe's Payment Element. It is an optional peer that the Stripe driver imports when a Stripe payment form mounts, so a store without Stripe never loads it. See [Payment Drivers](extending/payment-drivers.md).

## Can my package add to a page?

Yes. Register React components in the client registries from an `ap.ecommerceStorefront.register` action, and filter page props and toasts with the other client hooks. On the server, use the -inertia PHP filters. See [Extending](extending.md) and [Client Hooks](reference/hooks.md).

## Do right-to-left languages work?

Yes. The server sets `dir` on `<html>` for right-to-left locales, and the storefront's styles follow it. The package's Storybook has a direction toolbar to check components in both directions. See [Testing](advanced/testing.md#storybook).

## Can I show commerce blocks outside the storefront?

Yes, with `artisanpack-ui/visual-editor`. Blocks the server prints as islands on other pages are hydrated by `hydrateStorefrontBlocks()`. See [Visual Editor Blocks](extending/visual-editor-blocks.md).

## Is it accessible?

It targets WCAG 2.2 AA, with the same markup as the Livewire storefront. Every Storybook story fails on an accessibility violation. See [Accessibility](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/accessibility) in the -inertia docs.
