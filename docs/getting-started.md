---
title: Getting Started
menu_order: 10
meta_description: Get the React ecommerce storefront running in a Laravel app in a few minutes, from the install command to a working shop.
---

# Getting Started

This gets the React storefront running in a Laravel app that already has the ecommerce engine installed and migrated.

## 1. Install the Composer package

```bash
composer require artisanpack-ui/ecommerce-storefront-inertia
php artisan ecommerce-storefront-inertia:install --stack=react
```

The install command publishes the config and the root view, then prints the npm packages, the entry file and the Vite lines to add. See [React](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/installation/react) in the -inertia docs for what it does on the server.

## 2. Install the npm packages

```bash
npm install @artisanpack-ui/ecommerce-storefront-react @artisanpack-ui/ecommerce-storefront-core \
  @artisanpack-ui/react @artisanpack-ui/behavior @artisanpack-ui/css \
  @inertiajs/react react react-dom
npm install --save-dev @vitejs/plugin-react
```

Keep `@inertiajs/react` on the same major version as `inertiajs/inertia-laravel`. Inertia 3 needs React 19; with React 18, use Inertia 2.

## 3. Create the entry file

Create `resources/js/ecommerce-storefront.tsx`:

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

## 4. Add the entry to Vite and build

Add `@vitejs/plugin-react` and the entry to `vite.config.js`, as [React](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/installation/react#4-add-the-plugin-and-the-entry-to-vite) shows, then build:

```bash
npm run build
```

Open `/shop`. With no products yet, run `php artisan ecommerce:seed-demo` against a development database.

## Next steps

- [Entry and Resolver](installation/entry-and-resolver.md): what the entry does, and serving your own pages beside the storefront's.
- [Server-Side Rendering](installation/server-side-rendering.md): render pages on the server.
- [Pages and Layouts](usage/pages-and-layouts.md): every page and the layout it uses.
- [Client Registries](extending/client-registries.md): add or replace parts of a page.
