---
title: Catalog
menu_order: 30
meta_description: The catalog components: the product listing with filters, sorting and paging, the filter groups, the fixed product grid and breadcrumbs.
---

# Catalog

The catalog, category, tag and search pages all draw their products with `CatalogListing`. `ProductGrid` is the fixed grid without filters or paging that the Product Grid block uses, and `StorefrontBreadcrumbs` draws every storefront trail.

The listing's data (`StorefrontCatalogListing`) comes from the server's catalog presenter. Sort options and filter groups are added on the server, as described in [Catalog](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/catalog) in the -inertia docs.

## CatalogListing

`ec-catalog`: a product listing with filters, sorting and paging, mirroring ecommerce-storefront-livewire's `livewire/catalog/index`. It draws a `section.ec-catalog` with:

- the optional heading (`ec-catalog__title`)
- from 1024px, the filters in a sidebar (`ec-catalog__sidebar`) beside the results. Below that, a "Filters (2)" button opens them in a start-side drawer with a "Show N products" button.
- the toolbar (`ec-catalog__toolbar`): the live results count, "Sort by" and "Per page"
- the active filter chips (`ec-chip`) with "Clear all"
- the product cards (`ec-catalog__grid`), each a [ProductCard](shared.md#productcard) with quick add
- the pagination

While a filter, sort or page loads, skeleton cards stand in for the products and the results are `aria-busy`. With no products it draws the search's own empty state (when `emptyState` is set), the no-match card with "Clear filters", or the empty catalog.

Every change is an Inertia visit to the listing URL the state gives, back on page 1. Filters wait for more changes before visiting (300ms by default, as Livewire's `wire:model.live.debounce.300ms` does), and the controls show the shopper's choices meanwhile. A new `listing` from the server replaces any pending choices. Removing a chip, or using "Clear all", moves focus to the chip now in its place (else the one before it), to "Show N products" in the drawer, or to the results count, but only when focus had fallen to the page.

The listing builds its URLs with the [listing state helpers](../reference/functions.md#listingurl) (`listingUrl()`, `withChoice()`, `withOption()`, `withToggle()`, `withPrice()`) and posts quick adds with [`useQuickAdd()`](../reference/functions.md#usequickadd).

| Prop | Type | Default | Description |
|---|---|---|---|
| `listing` | `StorefrontCatalogListing` | | The listing, as the presenter sends it. |
| `resultsLabel` | `string` | ":count products" | The live results count. |
| `emptyState` | `StorefrontSearchEmptyState \| null` | `null` | The search's empty state, in place of the catalog's own. |
| `browseUrl` | `string \| null` | `null` | "Browse all products", for the search's `no-results` and `unavailable` empty states. |
| `debounce` | `number` | `300` | How long filters wait for more changes, in ms. |
| `loading` | `boolean` | `false` | Shows the loading state (skeleton cards, `aria-busy`) whether or not a visit is running. |

The catalog page draws it under a page header:

```tsx
import type { CatalogIndexPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  CatalogListing,
  StorefrontBreadcrumbs,
  storefrontLayout,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { PageHeader } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

export default function Shop({ header, listing }: CatalogIndexPageProps): ReactElement {
  return (
    <div className="ec-page">
      <PageHeader
        title={header.title}
        level={1}
        breadcrumbs={<StorefrontBreadcrumbs items={header.breadcrumbs} />}
      />

      <CatalogListing listing={listing} />
    </div>
  );
}

Shop.layout = storefrontLayout;
```

The search page passes the search's overrides:

```tsx
<CatalogListing
  listing={listing}
  resultsLabel={listing.resultsLabel}
  emptyState={listing.emptyState}
  browseUrl={listing.browseUrl}
/>
```

## CatalogFilters

The catalog's filter groups (`div.ec-filters`), mirroring ecommerce-storefront-livewire's `livewire/catalog/partials/filters`. `CatalogListing` draws it twice, in the sidebar and in the mobile drawer, and `idPrefix` keeps their ids apart. Each group sits in an `ec-filters__group` with `data-filter-group` set to its key:

- **Category, tag and rating:** a radio group with "All" (or "All ratings") first. Each option carries its depth and count, and options with no products are disabled.
- **Price:** the [PriceRange](shared.md#pricerange), built from the group with [`priceRangeFor()`](../reference/functions.md#pricerangefor) in the storefront's locale.
- **Attributes and custom option groups:** [Swatches](shared.md#swatches) with `multiple`.
- **In stock, on sale and custom toggles:** a design-system Toggle whose label is followed by the count.

The groups draw the state they're given and report changes to the handlers. They don't change the URL themselves.

| Prop | Type | Default | Description |
|---|---|---|---|
| `groups` | `StorefrontFilterGroup[]` | | The filter groups. |
| `state` | `StorefrontListingState` | | The state the controls show (the shopper's latest choices). |
| `idPrefix` | `string` | | Keeps the sidebar's and the drawer's ids apart. |
| `onChoice` | `(group: StorefrontFilterGroup, value: string) => void` | | A category, tag or rating was chosen. |
| `onOption` | `(group: StorefrontFilterGroup, value: string, checked: boolean) => void` | | An attribute or custom option was turned on or off. |
| `onToggle` | `(group: StorefrontFilterGroup, on: boolean) => void` | | A toggle was turned on or off. |
| `onPrice` | `(group: StorefrontPriceFilterGroup, value: PriceRangeValue) => void` | | The price bounds changed. |

To build your own listing around it, keep a draft state and apply each change with the matching helper:

```tsx
import type {
  StorefrontCatalogListing,
  StorefrontListingState,
} from '@artisanpack-ui/ecommerce-storefront-core';
import {
  CatalogFilters,
  listingUrl,
  withChoice,
  withOption,
  withPrice,
  withToggle,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { router } from '@inertiajs/react';
import { useState, type ReactElement } from 'react';

export function Filters({ listing }: { listing: StorefrontCatalogListing }): ReactElement {
  const [state, setState] = useState<StorefrontListingState>(listing.state);

  const apply = (next: StorefrontListingState): void => {
    setState(next);
    router.get(listingUrl(listing.urls.base, next), {}, { preserveScroll: true });
  };

  return (
    <CatalogFilters
      groups={listing.groups}
      state={state}
      idPrefix="my-filters"
      onChoice={(group, value) => apply(withChoice(state, group, value))}
      onOption={(group, value, checked) => apply(withOption(state, group, value, checked))}
      onToggle={(group, on) => apply(withToggle(state, group, on))}
      onPrice={(_group, value) => apply(withPrice(state, value.from, value.to, listing.currency))}
    />
  );
}
```

## ProductGrid

`ec-product-grid`: a fixed grid of products without filters or paging, mirroring ecommerce-storefront-livewire's `Catalog/ProductGrid` (the Product Grid block). It draws a wrapper `div` with `data-product-grid` set to `source` and, when there are products, a `section.ec-product-grid` with the optional heading and the [product cards](shared.md#productcard) laid out by `data-columns`. With no products it draws only the wrapper.

The cards offer quick add when the grid's `showAddToCart` is on, posting to its `addToCartUrl` through [`useQuickAdd()`](../reference/functions.md#usequickadd). The grid's `showPrice` and `showRating` pass on to every card.

| Prop | Type | Default | Description |
|---|---|---|---|
| `grid` | `StorefrontProductGrid` | | The grid, as the presenter sends it: `heading`, `columns` (2 to 6), `currency`, `showPrice`, `showRating`, `showAddToCart`, `products` and `addToCartUrl`. |
| `source` | `string` | `''` | What the grid shows (`featured`, `category`, and so on), for `data-product-grid`. |
| `headingId` | `string` | generated | The heading's id. |

```tsx
import type { StorefrontProductGrid } from '@artisanpack-ui/ecommerce-storefront-core';
import { ProductGrid } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function Featured({ grid }: { grid: StorefrontProductGrid }): ReactElement {
  return <ProductGrid grid={grid} source="featured" />;
}
```

## StorefrontBreadcrumbs

The storefront's breadcrumbs: the design-system Breadcrumbs, labeled "Breadcrumb", with plain links (as Livewire's `navigate="false"`). The current page's crumb has no URL. The catalog, category, tag and search pages use it.

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `StorefrontBreadcrumb[]` | | The trail. The current page's crumb has no `url`. |

```tsx
import { StorefrontBreadcrumbs } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function Trail(): ReactElement {
  return (
    <StorefrontBreadcrumbs
      items={[
        { label: 'Shop', url: '/shop' },
        { label: 'Shirts', url: null },
      ]}
    />
  );
}
```
