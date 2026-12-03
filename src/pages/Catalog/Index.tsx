/**
 * `EcommerceStorefront/Catalog/Index`: the catalog page.
 *
 * Mirrors ecommerce-storefront-livewire's `pages/catalog`: the design-system
 * PageHeader (the breadcrumbs, the "All products" title and the
 * `catalog.description` line), then the product listing.
 *
 * @since 1.0.0
 */

import type { CatalogIndexPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { PageHeader } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { CatalogListing } from '../../catalog/CatalogListing';
import { StorefrontBreadcrumbs } from '../../catalog/StorefrontBreadcrumbs';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * The catalog page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function CatalogIndex({ header, listing }: CatalogIndexPageProps): ReactElement {
  return (
    <div className="ec-page" data-catalog-page="">
      <PageHeader
        title={header.title}
        description={header.description ?? undefined}
        level={1}
        className="ec-page__header"
        breadcrumbs={<StorefrontBreadcrumbs items={header.breadcrumbs} />}
      />

      <CatalogListing listing={listing} />
    </div>
  );
}

CatalogIndex.layout = storefrontLayout;
