---
title: Visual-Editor Blocks
menu_order: 40
meta_description: Drawing the storefront's commerce blocks in React, in templated pages, visual-editor block trees and server-printed islands, and adding blocks of your own.
---

# Visual-Editor Blocks

When `artisanpack-ui/visual-editor` is installed, the storefront offers commerce blocks (`artisanpack-commerce/*`) and editable templates. The server side (the block list, attributes, the `blocks.props` route, the island markup and the templates) is covered in the ecommerce-storefront-inertia [blocks](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/visual-editor/blocks) and [templates](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/visual-editor/templates) docs. This page covers how the React package draws them.

A block reaches the page in one of three ways:

| Where | How it draws | Set up with |
| --- | --- | --- |
| A storefront page that renders through a saved template | The page draws the template's block tree with visual-editor's React renderer. Each commerce block finds its props in the template. | [`setStorefrontTemplateRenderer()`](#templated-pages) |
| A block tree visual-editor's React renderer draws (a CMS page) | Each commerce block fetches its props from the `blocks.props` route. | [`registerStorefrontBlockRenderers()`](#renderers-in-a-block-tree) |
| An island the server printed (a block preview, a renderer's dynamic-block fallback) | Each island fetches its props from the `blocks.props` route and mounts in a React root of its own. | [`hydrateStorefrontBlocks()`](#islands) |

Every block draws the same components the storefront's pages draw, so a block looks and behaves like the page it comes from.

## The blocks

Each block name maps to a block component in `STOREFRONT_BLOCKS`:

| Block | Component | Props type (`-core`) | Draws |
| --- | --- | --- | --- |
| `artisanpack-commerce/product-grid` | `ProductGridBlock` | `StorefrontProductGrid` | The catalog's `ProductGrid` with quick add. Passes the `source` attribute to the grid. |
| `artisanpack-commerce/category-grid` | `CategoryGridBlock` | `StorefrontCategoryGrid` | `CategoryGrid`: category tiles. |
| `artisanpack-commerce/related-products` | `RelatedProductsBlock` | `StorefrontRelatedProducts` | `RelatedProductsRow`: related products, upsells or cross-sells. |
| `artisanpack-commerce/recently-viewed` | `RecentlyViewedBlock` | `StorefrontRecentlyViewed` | `RecentlyViewed`: the row its props carry, then loaded again from the `recently-viewed` route, so a page restored from history or a cache shows the shopper's history as it is now. Reads the `limit`, `columns` and `heading` attributes, and the page's product. |
| `artisanpack-commerce/single-product` | `SingleProductBlock` | `ProductShowProps` | The whole product page, inside a `BlockPage` so its sections read the block's props as the page's. |
| `artisanpack-commerce/product-gallery` | `ProductGalleryBlock` | `StorefrontGallery` | The product's `Gallery`. |
| `artisanpack-commerce/product-price` | `ProductPriceBlock` | `StorefrontProductPriceBlockProps` | The product's `Price` at the product page's size. |
| `artisanpack-commerce/add-to-cart` | `AddToCartBlock` | `StorefrontAddToCartBlockProps` | The product's purchase form from the `productForms` registry, with the block's button text. The block's `showQuantity` can hide the form's quantity stepper, never bring back one the form leaves out (the grouped form). A neutral notice when the product can't be bought online. |
| `artisanpack-commerce/product-reviews` | `ProductReviewsBlock` | `StorefrontProductReviewsBlockProps` | `Reviews`, with or without the review form (`showForm`). |
| `artisanpack-commerce/product-catalog` | `ProductCatalogBlock` | `StorefrontProductCatalogBlockProps` | The listing of the page it's on. On the catalog, a category, a tag or the search page it draws that page from the page's own props (a category or tag hero drops to `<h2>` under a template's heading). Anywhere else it draws the whole catalog from its own props. |
| `artisanpack-commerce/cart-contents` | `CartContentsBlock` | `StorefrontCartContentsBlockProps` | The cart page's `Cart` without its title, or `CartPreview` in an editor preview. |
| `artisanpack-commerce/checkout-steps` | `CheckoutStepsBlock` | `StorefrontCheckoutStepsBlockProps` | On the checkout page, the `Checkout` from the page's props in the block's layout. Anywhere else, `CheckoutPreview`. |

The components inside the blocks are documented under [Components](../components.md).

### Block component props

Every block component gets `StorefrontBlockComponentProps<TProps>`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `props` | `TProps` | Required | The block's props, as its presentation carries them. The props type for each block is in the table above. |
| `attributes` | `Record<string, unknown>` | Required | The block's attributes, clamped to its schema by the server. |

`StorefrontBlockComponent` is the type of any block component. You normally draw a block with `StorefrontBlock` rather than rendering a block component yourself.

### `CartPreview`

The Cart Contents block's editor preview: a "Sample cart" notice, the sample lines with their totals, an order summary with a disabled coupon field and "Checkout" button, and a note where cross-sells will appear. It is never saved.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `lines` | `StorefrontCartPreviewLine[]` | Required | The sample lines: `name`, `image`, `unit` and `total`. |
| `subtotal` | `StorefrontMoney` | Required | The lines' subtotal. |
| `showCrossSells` | `boolean` | Required | Shows the cross-sells note. |
| `showCoupon` | `boolean` | Required | Shows the disabled coupon field. |

### `CheckoutPreview`

The Checkout Steps block's preview: a notice naming the layout ("Single page" or "Multi-step"), then the steps. Single page shows each step as a numbered card. Multi-step shows a steps bar and the first step's card with placeholder fields.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `layout` | `'multi_step' \| 'single_page'` | Required | The layout to preview. |
| `steps` | `Array<{ key: string; label: string }>` | Required | The core steps, in order. |

`CHECKOUT_PAGE` is the checkout page's name, `EcommerceStorefront/Checkout/Index`, which `CheckoutStepsBlock` compares the current page against.

## `StorefrontBlock`

Draws a block from its presentation (`StorefrontBlockPresentation`: `name`, `attributes`, `sample`, `interactive` and `props`) inside a `div.ec-commerce-block` with `data-commerce-block` set to the block's slug, as the Livewire storefront's block wrapper does. It draws nothing when the presentation is `null` or no component is known for its name.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `presentation` | `StorefrontBlockPresentation \| null` | Required | The block's presentation; `null` when it has nothing to show. |
| `className` | `string` | None | Extra classes for the wrapper. |

```tsx
import type { StorefrontBlockPresentation } from '@artisanpack-ui/ecommerce-storefront-core';
import { StorefrontBlock } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function FeaturedProducts({
  presentation,
}: {
  presentation: StorefrontBlockPresentation | null;
}): ReactElement | null {
  return <StorefrontBlock presentation={presentation} className="my-featured" />;
}
```

### `StorefrontBlockBody`

The block's content without the wrapper: the sample notice when `presentation.sample` is `true`, then the block's component. An island draws this inside its own element, which is already the wrapper. It adds the built-in client registrations first, so the block's forms and sections are registered even when no storefront page has rendered.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `presentation` | `StorefrontBlockPresentation \| null` | Required | The block's presentation. Draws nothing for `null` or a name with no component. |

### `BlockSampleNotice`

The dashed "Sample product" notice over a block whose editor preview fell back to the newest product. It says that on a product page the block shows that page's product, and that a product ID in the block settings always shows one product.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| None | | | `BlockSampleNotice` takes no props. |

## Templated pages

When a storefront page renders through a saved template, its `ecommerceStorefrontTemplate` shared prop carries the template's block tree, and each commerce block's presentation in `blockProps`, keyed by the block's `clientId`. The page wrapper then draws the tree in place of the page's own content, once you hand it a renderer. visual-editor's renderer isn't a dependency of this package, so set it in your entry:

```tsx
// resources/js/ecommerce-storefront-extensions.tsx
import {
  registerStorefrontBlockRenderers,
  setStorefrontTemplateRenderer,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { BlockTree, registerBlockRenderer } from '@artisanpack-ui/visual-editor-renderer-react';

registerStorefrontBlockRenderers(registerBlockRenderer);
setStorefrontTemplateRenderer((tree) => <BlockTree tree={tree} />);
```

Without a renderer, or when a page has no template, pages draw their own content.

- [`setStorefrontTemplateRenderer(renderer)`](../reference/functions.md#setstorefronttemplaterenderer) sets the function that draws a template's tree: `(tree, template) => ReactNode` (`StorefrontTemplateRenderer`). Pass `null` to draw pages' own content again.
- [`getStorefrontTemplateRenderer()`](../reference/functions.md#getstorefronttemplaterenderer) returns the renderer, or `null`.
- [`storefrontTemplateTree(blocks)`](../reference/functions.md#storefronttemplatetree) copies each block's `clientId` into its `_ecClientId` attribute (`BLOCK_CLIENT_ID_ATTRIBUTE`), through every level of `innerBlocks`. visual-editor's renderer hands a block renderer its attributes but not its `clientId`, so this is how a commerce block finds its props in `blockProps`.

### `StorefrontTemplateContent`

A templated page's content: the stamped tree drawn by the renderer, inside a `div` with `data-storefront-template` set to the template's slug. The template's own group block (`.ec-template`) lays it out. The page wrapper renders it for you.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `template` | `StorefrontTemplate` | Required | The page's template: `slug`, `theme`, `blocks` and `blockProps`. |
| `render` | `StorefrontTemplateRenderer` | Required | What draws the tree. |

## Renderers in a block tree

visual-editor's React renderer draws a block tree by asking a registry for each block name's renderer: a component that gets the block's `name` and `attributes`. [`registerStorefrontBlockRenderers(register, names?)`](../reference/functions.md#registerstorefrontblockrenderers) registers `StorefrontBlockRenderer` for every commerce block with that registry:

```tsx
import { registerStorefrontBlockRenderers } from '@artisanpack-ui/ecommerce-storefront-react';
import { registerBlockRenderer } from '@artisanpack-ui/visual-editor-renderer-react';

registerStorefrontBlockRenderers(registerBlockRenderer);
```

`names` defaults to `storefrontBlockNames()` at the time of the call: every built-in block and every block registered with `registerStorefrontBlock()` so far. Register your own blocks first.

### `StorefrontBlockRenderer`

Draws one commerce block in a block tree. It finds the block's presentation with `useBlockPresentation()`: in the templated page's `blockProps` when the block is in the template, else fetched from the `blocks.props` route with the block's attributes and the page's product.

- While the props load, it draws an empty `.ec-commerce-block` wrapper with `aria-busy="true"`.
- A block with nothing to show, or whose props failed to load, draws nothing, as the server-rendered block does.
- On a page with no `ecommerceStorefront` prop (a CMS page), it gives the block stand-in shared props (see [`StorefrontBlockRoot`](#storefrontblockroot)) and a host that fetches the block's props again after each of its requests, carrying a GET's query (a filter, a review page) along.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | Required | The block's name. |
| `attributes` | `Record<string, unknown>` | Required | The block's saved attributes, as the renderer gives them. |

### Loading a block's props yourself

These are the pieces `StorefrontBlockRenderer` is built from. Use them in a renderer of your own:

| Function | What it does |
| --- | --- |
| [`useBlockPresentation(name, attributes)`](../reference/functions.md#useblockpresentation) | Returns the block's `BlockPresentationState`: `{ status: 'loading' }`, `{ status: 'ready', presentation }` or `{ status: 'error' }`. Reads the template's `blockProps` first, else fetches. |
| [`fetchBlockPresentation(url, signal?)`](../reference/functions.md#fetchblockpresentation) | Fetches a presentation from the `blocks.props` route. Throws for a URL on another origin, a failed request or an answer that isn't the route's. |
| [`blockPropsUrl(endpoint, name, attributes, productId?, query?)`](../reference/functions.md#blockpropsurl) | Builds a block's `blocks.props` URL. Returns `null` without an endpoint, or when the attributes' JSON is longer than `BLOCK_ATTRIBUTES_MAX_BYTES` (4,096 bytes). |
| [`blockPropsEndpoint(storefrontBase)`](../reference/functions.md#blockpropsendpoint) | The route's URL: the configured `propsUrl`, else the storefront's home URL followed by `/blocks/props`. |
| [`publicBlockAttributes(attributes)`](../reference/functions.md#publicblockattributes) | Drops the private keys renderers stamp on attributes (every key starting with `_`, such as `_ecClientId`). |

## Islands

When visual-editor renders a commerce block on the server, the block prints an island: a `[data-ec-block]` element with the block's name, attributes and props around a plain-HTML fallback. [`hydrateStorefrontBlocks(root?, options?)`](../reference/functions.md#hydratestorefrontblocks) finds the islands under `root` (the document by default) that aren't hydrated yet, fetches each one's props from the `blocks.props` route, and mounts the block in a React root of its own, replacing the fallback. It returns a function that stops pending requests and unmounts the islands this call hydrated.

On a page Inertia rendered, pass the page so the blocks read its `ecommerceStorefront` props:

```tsx
import { hydrateStorefrontBlocks } from '@artisanpack-ui/ecommerce-storefront-react';
import { usePage } from '@inertiajs/react';
import { useEffect, useRef, type ReactElement } from 'react';

export function CmsContent({ html }: { html: string }): ReactElement {
  const page = usePage();
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (null === content.current) {
      return;
    }

    return hydrateStorefrontBlocks(content.current, { page });
  }, [html, page]);

  return <div ref={content} dangerouslySetInnerHTML={{ __html: html }} />;
}
```

On a page Inertia didn't render (a Blade page), tell the blocks where the storefront is first:

```ts
import {
  configureStorefrontBlocks,
  hydrateStorefrontBlocks,
} from '@artisanpack-ui/ecommerce-storefront-react';

configureStorefrontBlocks({ storefrontUrl: '/shop' });
hydrateStorefrontBlocks();
```

### Options

`HydrateStorefrontBlocksOptions`:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `page` | `StorefrontPageSnapshot \| null` | `null` | The page the islands sit on: `{ component, props, url }`, such as `usePage()`'s or the page object from `createInertiaApp()`. Leave it out on a page Inertia didn't render: the blocks get stand-in shared props. |
| `interactiveOnly` | `boolean` | `false` | Hydrate only the islands marked `data-ec-block-interactive`, leaving display blocks as their fallback. |

### What an island is trusted with

From the markup, only three things are read, with [`readBlockIsland()`](../reference/functions.md#readblockisland):

- the name in `data-ec-block`, which must match `BLOCK_ISLAND_NAME` (`artisanpack-commerce/` and a slug of up to 64 lowercase letters, digits and hyphens) and be a block this package draws,
- the attributes in `data-ec-block-attributes`, which the `blocks.props` route clamps to the block's schema again,
- whether `data-ec-block-interactive` is present.

`data-ec-block-props` is ignored. Anything that can put markup on the page (a content author's rich text, a sanitizer that keeps `data-*` attributes) could print an island of its own, and several blocks' props hold HTML (product descriptions) and URLs the block posts to. So the props always come from the `blocks.props` route, which answers for the name and attributes as it would for the server's own island. An answer for a different block name is ignored.

The fallback stays until the props arrive, and stays for good when the request fails, the block has nothing to show, or the storefront's URL isn't known.

A hydrated island gets `data-ec-block-hydrated` (`BLOCK_ISLAND_HYDRATED`), so calling `hydrateStorefrontBlocks()` again skips it. `BLOCK_ISLAND_SELECTOR` is `[data-ec-block]`. `StorefrontBlockIsland` is the type `readBlockIsland()` returns: `{ name, attributes, interactive }`, or `null` for an element that isn't an island this package draws.

On a page without storefront props, a hydrated island's block gets a host that fetches its props again after each of its requests: through Inertia when you passed a `page`, else with JSON requests.

## Pages the storefront didn't render

The block components read the `ecommerceStorefront` shared prop: the locale, the storefront's routes, the cart's URL. On a CMS page or a Blade page there is none, so blocks get stand-in shared props.

### `configureStorefrontBlocks()`

[`configureStorefrontBlocks(settings)`](../reference/functions.md#configurestorefrontblocks) sets how blocks reach the storefront from pages it didn't render. Keys you leave out keep their values. `StorefrontBlockSettings`:

| Setting | Type | Default | Description |
| --- | --- | --- | --- |
| `storefrontUrl` | `string \| null` | None | The storefront's home URL (the catalog, `/shop` by default). The blocks build the `blocks.props` route, the cart and quick add from it. Storefront pages send it themselves. |
| `propsUrl` | `string \| null` | `{storefrontUrl}/blocks/props` | The `blocks.props` route's URL, when it isn't the default. |
| `locale` | `string` | The document's `lang` | The locale, such as `pt_BR`, when the document's `lang` isn't it. |

[`storefrontBlockSettings()`](../reference/functions.md#storefrontblocksettings) returns the current settings, and [`resetStorefrontBlockSettings()`](../reference/functions.md#resetstorefrontblocksettings) forgets them (for tests).

[`fallbackSharedProps()`](../reference/functions.md#fallbacksharedprops) builds the stand-in props: the locale and direction from the document (or the settings), the storefront's routes, search and cart URLs from `storefrontUrl`, and the document's title as the store name. Nothing in it is the shopper's: the cart count is 0 and there is no account, so blocks only read their own props for that.

### `StorefrontBlockRoot`

Gives a block the page it sits on, with stand-in shared props when that page has no `ecommerceStorefront` prop, and an empty `errors` when it has none. Storefront components read the page through `useStorefrontPage()`, so everything inside sees this page instead of Inertia's.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `page` | `StorefrontPageSnapshot \| null` | None | The page the block sits on. Leave it out to use an empty page at the current URL. On a page Inertia renders you don't need the root at all. |
| `children` | `ReactNode` | Required | The block. |

```tsx
import type { StorefrontBlockPresentation } from '@artisanpack-ui/ecommerce-storefront-core';
import { StorefrontBlock, StorefrontBlockRoot } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function StandaloneBlock({
  presentation,
}: {
  presentation: StorefrontBlockPresentation;
}): ReactElement {
  return (
    <StorefrontBlockRoot>
      <StorefrontBlock presentation={presentation} />
    </StorefrontBlockRoot>
  );
}
```

### `BlockPage`

Lays `props` over the current page's props for its children. The Single Product block uses it so the product page's sections (reviews, related products) read the block's props as they read the product page's.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `props` | `Record<string, unknown>` | Required | Props laid over the current page's. |
| `children` | `ReactNode` | Required | The components that read them. |

## Adding or replacing a block component

A block of your own is a `StorefrontBlock` subclass on the server, added with the `ap.ecommerceStorefrontInertia.blocks` filter (see [Removing or adding blocks](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/visual-editor/blocks#removing-or-adding-blocks)). On the client, register the component that draws it with [`registerStorefrontBlock(name, component)`](../reference/functions.md#registerstorefrontblock). The same call replaces a built-in block's component:

```tsx
// resources/js/ecommerce-storefront-extensions.tsx
import {
  registerStorefrontBlock,
  registerStorefrontBlockRenderers,
  type StorefrontBlockComponentProps,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { registerBlockRenderer } from '@artisanpack-ui/visual-editor-renderer-react';
import type { ReactElement } from 'react';

interface StoreHoursProps {
  heading: string;
  lines: string[];
}

function StoreHoursBlock({ props }: StorefrontBlockComponentProps<StoreHoursProps>): ReactElement {
  return (
    <section>
      <h2>{props.heading}</h2>
      <ul>
        {props.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

registerStorefrontBlock('artisanpack-commerce/store-hours', StoreHoursBlock);
registerStorefrontBlockRenderers(registerBlockRenderer);
```

Register blocks before calling `registerStorefrontBlockRenderers()` and `hydrateStorefrontBlocks()`, so both know the name. An island's name must still match `BLOCK_ISLAND_NAME`.

| Function or constant | What it does |
| --- | --- |
| [`registerStorefrontBlock(name, component)`](../reference/functions.md#registerstorefrontblock) | Draws a block name with your component, or replaces a built-in's. |
| [`getStorefrontBlock(name)`](../reference/functions.md#getstorefrontblock) | The component a name draws with: one you registered, else the built-in one, else `undefined`. |
| [`storefrontBlockNames()`](../reference/functions.md#storefrontblocknames) | Every block name a component is known for, built-in ones first. |
| [`resetStorefrontBlocks()`](../reference/functions.md#resetstorefrontblocks) | Forgets the blocks you registered (for tests). |
| [`storefrontBlockSlug(name)`](../reference/functions.md#storefrontblockslug) | A name's slug: `artisanpack-commerce/product-grid` becomes `product-grid`. |
| `STOREFRONT_BLOCK_PREFIX` | `artisanpack-commerce/` |
| `STOREFRONT_BLOCKS` | The built-in blocks' components, by name. |

## Related

- [Client Registries](client-registries.md): the Add-to-Cart Button block draws purchase forms from `productForms`.
- [React Hooks](../usage/react-hooks.md): `useStorefrontPage()` and `useStorefrontTemplate()`.
- [TypeScript](../reference/typescript.md): the block types.
