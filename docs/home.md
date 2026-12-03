---
title: Overview
menu_order: 0
meta_description: The React pages and components of the ArtisanPack UI ecommerce storefront on Inertia.
---

# Overview

`@artisanpack-ui/ecommerce-storefront-react` draws the ArtisanPack UI ecommerce storefront in React. It holds every storefront page, its layouts and its components, built on the [`@artisanpack-ui/react`](https://docs.artisanpackui.dev/react/home) design system and styled by the storefront stylesheet in `@artisanpack-ui/ecommerce-storefront-core`.

It matches [ecommerce-storefront-livewire](https://docs.artisanpackui.dev/ecommerce-storefront-livewire/home) 2.0.0 element for element.

This package is npm only. The server side (routes, controllers, props, the root view, the install command and the configuration) is the Composer package [`artisanpack-ui/ecommerce-storefront-inertia`](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/home). These docs cover the React side and link there for the rest.

## Features

- A React page for every storefront page name: the catalog, category and tag pages, search, product pages, the cart, checkout, order confirmation, guest order lookup and the customer account
- One resolver, `resolveEcommerceStorefrontPage()`, to hand to `createInertiaApp()`, with a fallback for page names you draw yourself
- Persistent layouts with the header, footer, cart drawer and toaster, and a slim checkout layout
- Pages that load on demand, so a shopper only downloads the screens they visit
- Client registries that hosts and satellite packages use to add or replace purchase forms, payment drivers, header actions, product sections, cart sections and checkout steps
- Stripe's Payment Element built in, plus a redirect driver for hosted payment pages
- Commerce blocks and editable templates for `artisanpack-ui/visual-editor`
- Server-side rendering with Inertia's SSR server, and right-to-left layouts

## Requirements

- Node 20 or later
- React 18 or 19 with `@inertiajs/react` 2 or 3 (Inertia 3 needs React 19)
- `artisanpack-ui/ecommerce-storefront-inertia` on the server, on the same version as this package

The full list is in [Requirements](installation/requirements.md).

## Quick install

```bash
php artisan ecommerce-storefront-inertia:install --stack=react
npm install @artisanpack-ui/ecommerce-storefront-react @artisanpack-ui/ecommerce-storefront-core \
  @artisanpack-ui/react @artisanpack-ui/behavior @artisanpack-ui/css \
  @inertiajs/react react react-dom
```

## Next steps

- [Getting Started](getting-started.md): the React storefront running in a few minutes.
- [Installation](installation.md): requirements, the entry file and resolver, and server-side rendering.
- [Usage](usage.md): pages and layouts, React hooks, toasts and the cart drawer.
- [Components](components.md): every exported component and its props.
- [Extending](extending.md): client registries, icons, payment drivers and visual-editor blocks.
- [Advanced](advanced.md): testing your own extensions against the package.
- [Reference](reference.md): every exported function, constant, type and client hook.
