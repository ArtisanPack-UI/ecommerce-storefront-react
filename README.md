# @artisanpack-ui/ecommerce-storefront-react

The React pages and components of the ArtisanPack UI ecommerce storefront on Inertia. They match [`ecommerce-storefront-livewire`](https://github.com/ArtisanPack-UI/ecommerce-storefront-livewire) v2.0.0 element for element, styled only by [`@artisanpack-ui/ecommerce-storefront-core`](https://github.com/ArtisanPack-UI/ecommerce-storefront-inertia/tree/main/packages/ecommerce-storefront-core)'s stylesheet and the [`@artisanpack-ui/react`](https://github.com/ArtisanPack-UI/react) design-system components.

This package is npm only. The server side (routes, controllers, the root view, the install command and the satellite descriptor) is the Composer package [`artisanpack-ui/ecommerce-storefront-inertia`](https://github.com/ArtisanPack-UI/ecommerce-storefront-inertia).

## Installation

```bash
php artisan ecommerce-storefront-inertia:install --stack=react
npm install @artisanpack-ui/ecommerce-storefront-react @artisanpack-ui/ecommerce-storefront-core \
  @artisanpack-ui/react @artisanpack-ui/react-laravel @artisanpack-ui/css \
  @inertiajs/react react react-dom
```

| Peer | Version |
| --- | --- |
| `react`, `react-dom` | 18 or 19 |
| `@inertiajs/react` | 2 or 3 |
| `@artisanpack-ui/react`, `@artisanpack-ui/react-laravel` | ^2.1.0 |
| `@artisanpack-ui/css` | ^1.0.0 |
| `@artisanpack-ui/ecommerce-storefront-core` | The same major and minor version as this package |

## Usage

The install command prints the entry file. It hands every storefront page name to `resolveEcommerceStorefrontPage()`:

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

To serve your own pages from the same entry, send storefront names to the storefront's resolver and the rest to yours:

```tsx
import { isEcommerceStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-core';

createInertiaApp({
  resolve: (name) =>
    isEcommerceStorefrontPage(name) ? resolveEcommerceStorefrontPage(name) : resolveAppPage(name),
  // ...
});
```

`createEcommerceStorefrontResolver({ fallback })` builds a resolver that draws a storefront page name this package has no page for with your own component instead of rejecting.

Satellites and hosts register components and filter props and toasts through `@artisanpack-ui/hooks-js` (`HOOKS.register`, `HOOKS.pageProps`, `HOOKS.toast` from `-core`). See [Client Hooks](https://github.com/ArtisanPack-UI/ecommerce-storefront-inertia/blob/main/docs/extending/client-hooks.md).

## Development

```bash
npm install
npm test               # Vitest and Testing Library
npm run lint           # ESLint
npm run type-check     # TypeScript
npm run build          # tsup
npm run storybook      # Storybook with the a11y addon
npm run version:check  # the package and -core peer versions match
```

`apui-gates.config.json` configures the design-system quality gates (visual, axe and parity) for the storefront components, from the manifests in `gates/manifests`.

## License

MIT
