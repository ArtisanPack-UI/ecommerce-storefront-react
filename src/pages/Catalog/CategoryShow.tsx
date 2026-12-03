/**
 * `EcommerceStorefront/Catalog/CategoryShow`: a category page.
 *
 * Mirrors ecommerce-storefront-livewire's `Catalog/CategoryShow`: the
 * breadcrumbs, then the category's header card (the "Category" eyebrow, the
 * name, the description, the sub-category chips and the image on the end
 * half), then the listing for the category. The card is a design-system
 * Card written out as a `<div>`, so the page keeps one banner landmark.
 *
 * @since 1.0.0
 */

import { __, type CatalogCategoryShowPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { CatalogListing } from '../../catalog/CatalogListing';
import { StorefrontBreadcrumbs } from '../../catalog/StorefrontBreadcrumbs';
import { storefrontLayout } from '../../layout/StorefrontLayout';

/**
 * A category page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function CatalogCategoryShow({
  category,
  listing,
  headingLevel = 1,
}: CatalogCategoryShowPageProps & {
  /** 2 under a template's own `<h1>` (the Product Catalog block). */
  headingLevel?: 1 | 2;
}): ReactElement {
  const Heading = 2 === headingLevel ? 'h2' : 'h1';
  const all = __('All :category', { category: category.name });

  return (
    <div className="ec-page" data-category-page={category.id}>
      {category.breadcrumbs.length > 1 ? (
        <StorefrontBreadcrumbs items={category.breadcrumbs} />
      ) : null}

      <div
        className="apui-card ec-category-hero"
        data-surface="default"
        data-with-image={null !== category.image ? '' : undefined}
        data-category-header=""
      >
        <div className="ec-category-hero__body">
          <p className="ec-category-hero__eyebrow">{__('Category')}</p>
          <Heading className="ec-category-hero__title">{category.name}</Heading>

          {null !== category.description ? (
            <div
              className="ec-category-hero__description"
              data-category-description=""
              // The server cleans the description's HTML (Support\SafeHtml).
              dangerouslySetInnerHTML={{ __html: category.description }}
            />
          ) : null}

          {category.subcategories.length > 0 ? (
            <nav aria-label={__('Sub-categories')} data-subcategories="">
              <ul role="list" className="ec-category-hero__chips">
                <li>
                  {null !== category.url ? (
                    <a
                      href={category.url}
                      className="ec-chip"
                      data-variant="select"
                      aria-current="page"
                      data-subcategory-all=""
                    >
                      {all}
                    </a>
                  ) : (
                    <span
                      className="ec-chip"
                      data-variant="select"
                      aria-current="page"
                      data-subcategory-all=""
                    >
                      {all}
                    </span>
                  )}
                </li>
                {category.subcategories.map((subcategory) => (
                  <li key={subcategory.id}>
                    {null !== subcategory.url ? (
                      <a
                        href={subcategory.url}
                        className="ec-chip"
                        data-variant="select"
                        data-subcategory={subcategory.id}
                      >
                        {subcategory.name}
                      </a>
                    ) : (
                      <span
                        className="ec-chip"
                        data-variant="select"
                        data-subcategory={subcategory.id}
                      >
                        {subcategory.name}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        {null !== category.image ? (
          <div className="ec-category-hero__media">
            <img
              src={category.image.url}
              srcSet={category.image.srcset ?? undefined}
              sizes={
                null !== category.image.srcset
                  ? '(min-width: 1280px) 616px, (min-width: 768px) 50vw, 100vw'
                  : undefined
              }
              width={category.image.width}
              height={category.image.height}
              alt={category.image.alt}
              data-category-image=""
            />
          </div>
        ) : null}
      </div>

      <CatalogListing key={category.id} listing={listing} />
    </div>
  );
}

CatalogCategoryShow.layout = storefrontLayout;
