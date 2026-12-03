---
title: Extending
menu_order: 50
meta_description: Change the React storefront from your app or a satellite package with client registries, icons, payment drivers and visual-editor blocks.
---

# Extending

Hosts and satellite packages change the React storefront from JavaScript with `@artisanpack-ui/hooks-js`, the same way the `ap.ecommerceStorefrontInertia.*` filters change it on the server. The server side is covered in the [ecommerce-storefront-inertia extending docs](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending).

- [Client Registries](extending/client-registries.md): register the components that draw forms, sections, buttons and steps, replace, wrap or remove the built-in ones, and filter page props.
- [Icons](extending/icons.md): the icons the storefront adds, and replacing one with your own.
- [Payment Drivers](extending/payment-drivers.md): write a React payment driver with `usePaymentDriver()`, and the core redirect and Stripe drivers.
- [Visual-Editor Blocks](extending/visual-editor-blocks.md): draw commerce blocks in templated pages, block trees and islands, and add blocks of your own.
