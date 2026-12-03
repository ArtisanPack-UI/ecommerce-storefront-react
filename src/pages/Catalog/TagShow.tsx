/**
 * `EcommerceStorefront/Catalog/TagShow`: a tag page.
 *
 * Mirrors ecommerce-storefront-livewire's `Catalog/TagShow`: the category
 * page's layout without its image half and chips (the breadcrumbs, a card
 * with the "Tag" eyebrow and the tag's name), then the listing for the tag.
 *
 * @since 1.0.0
 */

import { __, type CatalogTagShowPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { CatalogListing } from '../../catalog/CatalogListing';
import { StorefrontBreadcrumbs } from '../../catalog/StorefrontBreadcrumbs';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * A tag page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function CatalogTagShow({
  tag,
  listing,
  headingLevel = 1,
}: CatalogTagShowPageProps & {
  /** 2 under a template's own `<h1>` (the Product Catalog block). */
  headingLevel?: 1 | 2;
}): ReactElement {
  const Heading = 2 === headingLevel ? 'h2' : 'h1';

  return (
    <div className="ec-page" data-tag-page={tag.id}>
      {tag.breadcrumbs.length > 0 ? <StorefrontBreadcrumbs items={tag.breadcrumbs} /> : null}

      <div className="apui-card ec-category-hero" data-surface="default" data-tag-header="">
        <div className="ec-category-hero__body">
          <p className="ec-category-hero__eyebrow">{__('Tag')}</p>
          <Heading className="ec-category-hero__title">{tag.name}</Heading>
        </div>
      </div>

      <CatalogListing key={tag.id} listing={listing} />
    </div>
  );
}

CatalogTagShow.layout = storefrontLayout;
