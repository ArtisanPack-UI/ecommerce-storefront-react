/**
 * The catalog commerce blocks: Product Grid, Category Grid and Product
 * Catalog.
 *
 * Each draws the component the matching storefront page draws, as the
 * Livewire blocks mount the same Livewire components.
 *
 * @since 1.0.0
 */

import type {
  CatalogCategoryShowPageProps,
  CatalogTagShowPageProps,
  SearchIndexPageProps,
  StorefrontCatalogHeader,
  StorefrontCatalogListing,
  StorefrontCategoryGrid,
  StorefrontProductCatalogBlockProps,
  StorefrontProductGrid,
} from '@artisanpack-ui/ecommerce-storefront-core';
import type { ComponentType, ReactElement } from 'react';

import { ProductGrid } from '../catalog/ProductGrid';
import { CategoryGrid } from '../components/CategoryGrid';
import CatalogCategoryShow from '../pages/Catalog/CategoryShow';
import CatalogIndex from '../pages/Catalog/Index';
import CatalogTagShow from '../pages/Catalog/TagShow';
import SearchIndex from '../pages/Search/Index';
import { useStorefrontPage } from '../useStorefront';
import type { StorefrontBlockComponentProps } from './types';

/** The catalog page, which reads only its header and listing. */
const CatalogPage = CatalogIndex as unknown as ComponentType<{
  header: StorefrontCatalogHeader;
  listing: StorefrontCatalogListing;
}>;

/**
 * The Product Grid block: the catalog's product grid, with quick add.
 *
 * @since 1.0.0
 *
 * @param props - The block's props and attributes.
 * @returns The grid.
 */
export function ProductGridBlock({
  props,
  attributes,
}: StorefrontBlockComponentProps<StorefrontProductGrid>): ReactElement {
  const source = 'string' === typeof attributes.source ? attributes.source : '';

  return <ProductGrid grid={props} source={source} />;
}

/**
 * The Category Grid block: category tiles.
 *
 * @since 1.0.0
 *
 * @param props - The block's props.
 * @returns The grid, or nothing without tiles.
 */
export function CategoryGridBlock({
  props,
}: StorefrontBlockComponentProps<StorefrontCategoryGrid>): ReactElement | null {
  return <CategoryGrid grid={props} />;
}

/**
 * The Product Catalog block: the listing of the page it's on.
 *
 * On the catalog, a category, a tag or the search page its `header` and
 * `listing` are null and it draws that page from the page's own props (a
 * category or tag hero drops to `<h2>` under a template's heading). Anywhere
 * else it carries the whole catalog and draws the catalog page.
 *
 * @since 1.0.0
 *
 * @param props - The block's props.
 * @returns The listing.
 */
export function ProductCatalogBlock({
  props,
}: StorefrontBlockComponentProps<StorefrontProductCatalogBlockProps>): ReactElement | null {
  const page = useStorefrontPage().props;

  if (null !== props.header && null !== props.listing) {
    return <CatalogPage header={props.header} listing={props.listing} />;
  }

  if ('category' === props.page && undefined !== page.category) {
    return (
      <CatalogCategoryShow
        {...(page as unknown as CatalogCategoryShowPageProps)}
        headingLevel={props.headingLevel}
      />
    );
  }

  if ('tag' === props.page && undefined !== page.tag) {
    return (
      <CatalogTagShow
        {...(page as unknown as CatalogTagShowPageProps)}
        headingLevel={props.headingLevel}
      />
    );
  }

  if ('search' === props.page && undefined !== page.listing) {
    return <SearchIndex {...(page as unknown as SearchIndexPageProps)} />;
  }

  if (undefined !== page.header && undefined !== page.listing) {
    return (
      <CatalogPage
        header={page.header as StorefrontCatalogHeader}
        listing={page.listing as StorefrontCatalogListing}
      />
    );
  }

  return null;
}
