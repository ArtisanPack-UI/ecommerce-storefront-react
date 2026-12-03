---
title: Components
menu_order: 40
meta_description: Every React component the storefront exports, grouped by where it appears, with its props and the ec-* element it draws.
---

# Components

The storefront pages are built from exported React components. You can use them in your own pages, in a satellite package, or in place of a built-in through the [client registries](extending/client-registries.md). Each one draws the same `ec-*` element as its ecommerce-storefront-livewire counterpart, so the storefront stylesheet styles it the same way.

Most components take data exactly as the server's presenters send it, typed by `@artisanpack-ui/ecommerce-storefront-core`. Those types are listed in [TypeScript](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript) in the -inertia docs.

- [Layout](components/layout.md): the storefront layout, the header actions, the header search and the header cart button.
- [Shared](components/shared.md): the building blocks every page uses, such as prices, money, fields, swatches, the gallery and the product card.
- [Catalog](components/catalog.md): the product listing with its filters, the fixed product grid and the breadcrumbs.
- [Product](components/product.md): the add-to-cart row, the six purchase forms and the product page sections (reviews, related and recently viewed products, the sold-out notice).
- [Cart](components/cart.md): the cart page, the cart drawer, the merge prompt, line controls, totals and the shipping estimate.
- [Checkout](components/checkout.md): the checkout, its steps, the order summary, placement and the payment driver components.
- [Orders and Account](components/orders-and-account.md): the order confirmation, order lookup and order details, and the customer account pages.
