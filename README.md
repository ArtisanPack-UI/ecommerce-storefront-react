# @artisanpack-ui/ecommerce-storefront-react

The React pages and components of the ArtisanPack UI ecommerce storefront on Inertia. They match [`ecommerce-storefront-livewire`](https://github.com/ArtisanPack-UI/ecommerce-storefront-livewire) v2.0.0 element for element, styled only by [`@artisanpack-ui/ecommerce-storefront-core`](https://github.com/ArtisanPack-UI/ecommerce-storefront-inertia/tree/main/packages/ecommerce-storefront-core)'s stylesheet and the [`@artisanpack-ui/react`](https://github.com/ArtisanPack-UI/react) design-system components.

This package is npm only. The server side (routes, controllers, the root view, the install command and the satellite descriptor) is the Composer package [`artisanpack-ui/ecommerce-storefront-inertia`](https://github.com/ArtisanPack-UI/ecommerce-storefront-inertia).

## Documentation

Read the docs at [docs.artisanpackui.dev/ecommerce-storefront-react](https://docs.artisanpackui.dev/ecommerce-storefront-react/home), or in the [`docs/`](https://github.com/ArtisanPack-UI/ecommerce-storefront-react/tree/main/docs) folder on GitHub.

## Installation

```bash
php artisan ecommerce-storefront-inertia:install --stack=react
npm install @artisanpack-ui/ecommerce-storefront-react @artisanpack-ui/ecommerce-storefront-core \
  @artisanpack-ui/react @artisanpack-ui/behavior @artisanpack-ui/css \
  @inertiajs/react react react-dom
npm install --save-dev @vitejs/plugin-react
```

| Peer | Version |
| --- | --- |
| `react`, `react-dom` | 18 or 19 |
| `@inertiajs/react` | 2 or 3 (Inertia 3 needs React 19) |
| `@artisanpack-ui/react` | ^2.1.0 |
| `@artisanpack-ui/behavior`, `@artisanpack-ui/css` | ^1.0.0 |
| `@artisanpack-ui/ecommerce-storefront-core` | The same major and minor version as this package |
| `@stripe/stripe-js` | ^10.0.0, optional: only for Stripe's Payment Element |

Then create the entry, `resources/js/ecommerce-storefront.tsx`:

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

See [Getting Started](https://docs.artisanpackui.dev/ecommerce-storefront-react/getting-started) for the Vite setup, [Entry and Resolver](https://docs.artisanpackui.dev/ecommerce-storefront-react/installation/entry-and-resolver) for serving your own pages beside the storefront's, and [Server-Side Rendering](https://docs.artisanpackui.dev/ecommerce-storefront-react/installation/server-side-rendering).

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
