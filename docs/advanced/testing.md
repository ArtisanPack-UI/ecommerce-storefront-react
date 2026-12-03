---
title: Testing
menu_order: 10
meta_description: Test your own storefront components and registrations with Vitest, an Inertia stand-in, the demo fixtures, Storybook and server rendering.
---

# Testing

This page is for hosts and satellite packages that add components, registrations or pages to the React storefront and want to test them. It describes how this package tests itself, so you can set up the same way.

The pieces it uses live in the [package repository](https://github.com/ArtisanPack-UI/ecommerce-storefront-react), not in the npm package, which only ships `dist/`:

| Path | What it holds |
| --- | --- |
| `.storybook/inertia.tsx` | A stand-in for `@inertiajs/react`, for code that runs without an Inertia app |
| `.storybook/main.ts`, `.storybook/preview.tsx` | The Storybook setup |
| `tests/support/render.tsx` | `renderWithPage()`, which renders an element as part of an Inertia page |
| `tests/setup.ts` | The Vitest setup: jsdom gaps and per-test resets |
| `tests/ssr/support.tsx` | Server rendering through the real `@inertiajs/react` |
| `fixtures/` | Demo props for every page and component |

Copy the files you need into your own project. They are MIT licensed like the package.

## The Inertia stand-in

Storefront components read the page with Inertia's `usePage()` and post with its `router`, `Link` and `useForm`. Those need a running Inertia app. `.storybook/inertia.tsx` replaces `@inertiajs/react` with a module that has the same exports and works without one. Storybook and the unit tests alias `@inertiajs/react` to it.

| Export | What it does |
| --- | --- |
| `StoryPageContext` | A React context holding the page: `{ component, props, url }`. Provide it to set what `usePage()` returns. |
| `StoryPage` | The type of that page. |
| `usePage()` | Returns the `StoryPageContext` value. |
| `router` | `visit`, `get`, `post`, `put`, `patch`, `delete` and `reload` are plain functions that log the call with `console.info` (silent under Vitest's `test` mode), so tests can spy on them. `on()` returns a no-op unsubscribe. |
| `Link` | Renders an `<a>` and drops Inertia's own props (`method`, `data`, `only`, `preserveScroll`, `preserveState`, `prefetch`, `as`). |
| `Head` | Renders its children into a hidden `<div data-inertia-head>` with the title in `data-title`, so tests can read the head tags. |
| `Deferred` | Renders its children once every key in `data` is in the page's props, else the `fallback`. |
| `WhenVisible` | Renders its children straight away. |
| `useForm(initial)` | Returns the initial data, no errors and `processing: false`. `post`, `patch`, `put` and `delete` log; `setData`, `reset` and `clearErrors` do nothing. |

### Aliasing it in Vitest

```ts
// vitest.config.ts
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^@inertiajs\/react$/,
        replacement: fileURLToPath(new URL('./tests/support/inertia.tsx', import.meta.url)),
      },
    ],
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['tests/setup.ts'],
    server: {
      deps: {
        inline: ['@artisanpack-ui/ecommerce-storefront-react'],
      },
    },
  },
});
```

`tests/support/inertia.tsx` is your copy of `.storybook/inertia.tsx`. The `inline` entry makes Vitest run the storefront package through Vite, so the package's own `@inertiajs/react` imports get the alias too. Without it, the storefront's components would load the real Inertia and `usePage()` would throw.

## The test setup

`tests/setup.ts` fills two gaps in jsdom and resets the package's state before each test:

```ts
// tests/setup.ts
import '@testing-library/jest-dom/vitest';

import { setTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  registerStorefrontIcons,
  resetRegistries,
  resetStorefrontToaster,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

registerStorefrontIcons();

// jsdom has no matchMedia; the toaster and theme toggle read it.
if ('function' !== typeof window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// jsdom has no ResizeObserver; the overlays' positioning reads it.
if ('undefined' === typeof globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof ResizeObserver;
}

beforeEach(() => {
  setTranslations({}, 'en');
  resetRegistries();
  resetStorefrontToaster();
});

afterEach(() => {
  cleanup();
});
```

- `setTranslations({}, 'en')` from `-core` clears the strings, so every test sees the English keys.
- `resetRegistries()` forgets the client registries, so the next page that renders builds them again and fires `ap.ecommerceStorefront.register` again.
- `resetStorefrontToaster()` forgets the toaster.
- `registerStorefrontIcons()` registers the storefront's icons, which the storefront layout otherwise does when it renders.

The package's own setup also matches the `(min-width: 48rem)` media query, so components render their wide-screen layout.

## Rendering inside a page

`tests/support/render.tsx` exports `renderWithPage(ui, page?)`. It renders `ui` with Testing Library inside `StoryPageContext`, so storefront hooks such as `useStorefront()` read the page you give.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `ui` | `ReactElement` | | The element to render. |
| `page.props` | `Record<string, unknown>` | `{}` | The page's props, merged over `pageProps()` from the fixtures, so `ecommerceStorefront` and `errors` default to the demo store's. |
| `page.url` | `string` | `'/shop'` | The page URL. |
| `page.component` | `string` | `'EcommerceStorefront/Test'` | The page name. |

It returns Testing Library's result plus `rerenderWithPage(next, nextPage?)`, which renders a new element and page in the same container.

```tsx
// tests/CartCount.test.tsx
import { useStorefront } from '@artisanpack-ui/ecommerce-storefront-react';
import { screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { expect, it } from 'vitest';

import { sharedProps } from '../fixtures';
import { renderWithPage } from './support/render';

function CartCount(): ReactElement {
  return <span>{useStorefront().cart.count} items</span>;
}

it('shows the cart count from the shared prop', () => {
  renderWithPage(<CartCount />, {
    props: { ecommerceStorefront: sharedProps({ cart: { url: '/shop/cart', count: 2, open: false } }) },
  });

  expect(screen.getByText('2 items')).toBeInTheDocument();
});
```

## Testing a registration

Registrations happen when the `ap.ecommerceStorefront.register` hook fires, which is the first time a storefront page renders after `resetRegistries()`. To test yours, add the action, render any page wrapped with `withStorefrontPage()`, then read the registries:

```tsx
// tests/registration.test.tsx
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  getRegistries,
  withStorefrontPage,
  type ReactStorefrontRegistries,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { addAction, removeAllActions } from '@artisanpack-ui/hooks-js';
import { afterEach, expect, it } from 'vitest';

import { SizeGuide } from '../src/SizeGuide';
import { renderWithPage } from './support/render';

afterEach(() => {
  removeAllActions(HOOKS.register);
});

it('adds the size guide section', () => {
  addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
    registries.productSections.register('size-guide', SizeGuide);
  });

  const Page = withStorefrontPage('EcommerceStorefront/Test', () => <p>Page</p>);

  renderWithPage(<Page />);

  expect(getRegistries().productSections.get('size-guide')?.component).toBe(SizeGuide);
});
```

`SizeGuide` stands for your own component. The built-in registrations are in place when the hook fires, so your action can replace, wrap or remove them. See [Client Registries](../extending/client-registries.md).

## Fixtures

`fixtures/` holds demo props in the shapes the -inertia presenters send, for a store called Northwind Goods at `https://shop.test`. `fixtures/index.ts` re-exports every file. Most exports are functions that take overrides for any key.

| File | What it holds |
| --- | --- |
| `shared.ts` | `SHOP` and `ACCOUNT` base URLs, `seo`, `sharedProps()` (the `ecommerceStorefront` shared prop: a signed-in shopper, two currencies, an empty cart), sample `toasts`, and `pageProps()`, which wraps a page's own props with `errors` and the shared prop |
| `catalog.ts` | `placeholderImage()` and `image()` (inline SVGs, so nothing hits the network), prices, stock states, ratings, product cards, category tiles, gallery items, swatch and choice options, a price range and an address form |
| `listing.ts` | Filter groups, catalog, category, tag and search listings (including no-results and idle search), a product grid and header search results |
| `product.ts` | The product page's props (`productShow()`), every purchase form (simple, variable, grouped, bundled, digital, options), reviews, related and recently viewed products |
| `cart.ts` | `money()`, cart lines, totals and summaries, the cart drawer, the cart page's props, shipping rates and the cart merge prompt |
| `checkout.ts` | Checkout steps, a shopper address, Stripe and redirect payment setups, the checkout URLs, an unpaid order and `checkoutProps()` for each step and layout |
| `order.ts` | Order lines, totals and details, the confirmation (signed-in and guest), lookup and order pages' props, and order rows |
| `account.ts` | The account shell and each account page's props: dashboard, orders, addresses, downloads, profile and claim |
| `blocks.ts` | Every commerce block's props, `presentation()` for a block presentation, and a product template |

The prop types come from `-core`. See [TypeScript](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript#prop-types).

## Storybook

The package's Storybook (`.storybook/`) renders every component and page story under `src/**/*.stories.tsx` with the same stand-in. You can use the same setup for your own components' stories.

`main.ts`:

- loads `@storybook/addon-docs` and `@storybook/addon-a11y`, on `@storybook/react-vite`;
- aliases `@inertiajs/react` to `inertia.tsx`;
- dedupes `react` and `react-dom`.

`preview.tsx`:

- imports `@artisanpack-ui/css` and the storefront stylesheet, and calls `registerStorefrontIcons()`;
- adds a **Theme** toolbar (`light`, `dark`, `high-contrast`), set as `data-theme` on `<html>`, as the root view does;
- adds a **Direction** toolbar (left to right, right to left), set as `dir` on `<html>`, to check right-to-left layouts;
- adds the `ec-storefront` class to `<body>`;
- provides the page from a story's `inertiaPage` parameter (`{ component?, props?, url? }`) through `StoryPageContext`;
- fails a story on any accessibility violation (`a11y: { test: 'error' }`).

A page story, like the package's own `src/pages/Cart/Index.stories.tsx`, draws the page inside its layout, with the same props as its page context:

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';

import { cartPageProps, pageProps } from '../../../fixtures';
import CartIndex from './Index';

const props = pageProps({ ...cartPageProps() });

const meta: Meta<typeof CartIndex> = {
  title: 'Pages/Cart/Index',
  component: CartIndex,
  parameters: { layout: 'fullscreen', inertiaPage: { props } },
  args: props,
  render: (args) => CartIndex.layout(<CartIndex {...args} />),
};

export default meta;

export const Populated: StoryObj<typeof CartIndex> = {};
```

## Server rendering

The unit tests run with the stand-in and jsdom. Server rendering is tested separately, in Node with no DOM and the real `@inertiajs/react`, as an SSR entry runs. In this package's `vitest.config.ts` that is a second Vitest project (`ssr`) with `environment: 'node'` and no alias.

`tests/ssr/support.tsx` exports:

| Export | What it does |
| --- | --- |
| `serverRender(page)` | Renders an Inertia page the way the SSR entry in [Server-Side Rendering](../installation/server-side-rendering.md#the-ssr-entry) does, calling `loadPageTranslations(page)` in `render`, and returns `{ head, body }`: the head elements as strings and the body HTML. |
| `inertiaPage(component, props, url?)` | Builds an Inertia page object, with `errors: {}` added to the props and `url` defaulting to `'/shop'`. |
| `INERTIA_MAJOR` | The installed `@inertiajs/react` major version. |
| `headElement(element)` | Turns an expected head element written with Inertia 3's `data-inertia` key into the installed version's form. Inertia 2 uses a bare `inertia` attribute instead. |
| `pageStories()` | Every page story as `[story id, page]`, so each page story doubles as an SSR fixture. |

```tsx
// tests/ssr/product.test.tsx
import { expect, it } from 'vitest';

import { pageProps, productShow } from '../../fixtures';
import { headElement, inertiaPage, serverRender } from './support';

it('renders the product page on the server', async () => {
  const { head, body } = await serverRender(
    inertiaPage('EcommerceStorefront/Product/Show', pageProps({ ...productShow() })),
  );

  expect(body).toContain('id="ecommerce-storefront-content"');
  expect(head).toContain(headElement('<title data-inertia="">Shop · Northwind Goods</title>'));
});
```

The package's `tests/ssr/hydrate.test.tsx` goes one step further: it renders each page story to a string with no DOM, puts the markup in jsdom, hydrates it with `hydrateRoot()` through the real `createInertiaApp()`, and fails on any recoverable error or hydration warning. Copy it to check that your own components hydrate cleanly.

> **Note:** Under Inertia 3, which needs React 19, the server's output differs from Inertia 2's. Run your suite on the pair your app uses. See [Server-Side Rendering](../installation/server-side-rendering.md#inertia-2-and-3).
