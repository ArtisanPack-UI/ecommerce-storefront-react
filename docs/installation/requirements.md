---
title: Requirements
menu_order: 10
meta_description: The Node, React, Inertia and ArtisanPack UI packages the React storefront needs, and the versions each one must be on.
---

# Requirements

## Runtime

- **Node 20 or later**
- **Vite** with `laravel-vite-plugin` and `@vitejs/plugin-react`
- **An ESM build.** The package ships ES modules only, with TypeScript types.

## The server package

The pages draw the props that [`artisanpack-ui/ecommerce-storefront-inertia`](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/home) sends, so the Composer package has to be installed. Its server requirements (PHP, Laravel, the engine and `inertiajs/inertia-laravel`) are in the -inertia [Requirements](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/installation/requirements).

## Peer packages

Install these beside the package:

| Package | Version | Used for |
| --- | --- | --- |
| `react`, `react-dom` | `^18.0.0` or `^19.0.0` | React |
| `@inertiajs/react` | `^2.0.0` or `^3.0.0` | The Inertia client. Keep it on the same major version as `inertiajs/inertia-laravel`. |
| `@artisanpack-ui/ecommerce-storefront-core` | `^X.Y.0` for this package's `X.Y` | The storefront stylesheet, translations, money and SEO helpers, hook names, registry contracts and prop types |
| `@artisanpack-ui/react` | `^2.1.0` | The design-system components the pages are built from |
| `@artisanpack-ui/behavior` | `^1.0.0` | The icon registry and the gallery lightbox |
| `@artisanpack-ui/css` | `^1.0.0` | The design system's styles and `--apui-*` tokens, which the storefront stylesheet uses |
| `@stripe/stripe-js` | `^10.0.0` | Optional. Only the Stripe Payment Element driver loads it. See [Payment Drivers](../extending/payment-drivers.md). |

The package also depends on `@artisanpack-ui/hooks-js` `^1.0.0`, which npm installs with it. It fires and applies the client hooks through it. See [Client Hooks](../reference/hooks.md).

### React and Inertia versions

| React | `@inertiajs/react` |
| --- | --- |
| 19 | 2 or 3 |
| 18 | 2 only |

Inertia 3 reads the page with React 19's `use()`, which React 18 doesn't have. With React 18, stay on Inertia 2 (and `inertiajs/inertia-laravel` 2). The package's test suite runs on both pairs.

## One version for the storefront packages

The Composer package, `@artisanpack-ui/ecommerce-storefront-core`, this package and `@artisanpack-ui/ecommerce-storefront-vue` release together and share one version number. Install the same version of each.

This package's `-core` peer range is always `^X.Y.0` for its own `X.Y`, so patch releases of either side mix freely, and a minor or major release moves both. A front end that is behind the server usually shows up as `EcommerceStorefrontPageNotFoundError` for a page it doesn't have yet. See [Troubleshooting](../troubleshooting.md#the-page-rejects-with-ecommercestorefrontpagenotfounderror).

With 1.0, use the Composer package and `-core` 1.0.1 or later: 1.0.1 adds the toaster's "Dismiss notification" string to the catalogs and prints the SSR entry that loads translations in `render`.

## Translations

The package ships no language files. Its strings go through `__()` and `trans_choice()` from `-core`, which read the catalog the -inertia root view embeds. Languages, overrides and right-to-left layouts are set up on the server. See [Localization](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/localization).
