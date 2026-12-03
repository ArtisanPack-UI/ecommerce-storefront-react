import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  catalogHeader,
  catalogListing,
  categoryHeader,
  pageProps,
  SHOP,
  tagHeader,
} from '../../fixtures';
import { PAGES, resolveEcommerceStorefrontPage, storefrontLayout } from '../../src';
import CatalogCategoryShow from '../../src/pages/Catalog/CategoryShow';
import CatalogIndex from '../../src/pages/Catalog/Index';
import CatalogTagShow from '../../src/pages/Catalog/TagShow';
import { renderWithPage } from '../support/render';

describe('catalog pages', () => {
  it('registers the catalog, category, tag and search pages with the storefront layout', async () => {
    for (const path of [
      'Catalog/Index',
      'Catalog/CategoryShow',
      'Catalog/TagShow',
      'Search/Index',
    ]) {
      expect(PAGES).toHaveProperty([path]);

      const page = await resolveEcommerceStorefrontPage(`EcommerceStorefront/${path}`);

      expect(page.layout).toBe(storefrontLayout);
    }
  });

  it('draws the catalog page header and listing', () => {
    const props = pageProps({ header: catalogHeader, listing: catalogListing() });
    const { container } = renderWithPage(<CatalogIndex {...props} />, { props });

    expect(container.firstElementChild).toHaveAttribute('data-catalog-page', '');
    expect(screen.getByRole('heading', { name: 'All products', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Goods for slow mornings, made to last.')).toBeInTheDocument();
    expect(
      within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', {
        name: 'Shop',
      }),
    ).toHaveAttribute('href', SHOP);
    expect(container.querySelector('[data-ecommerce-catalog]')).toBeInTheDocument();
  });

  it('draws the category header with its description, chips and image', () => {
    const props = pageProps({ category: categoryHeader, listing: catalogListing() });
    const { container } = renderWithPage(<CatalogCategoryShow {...props} />, { props });
    const hero = container.querySelector('[data-category-header]')!;

    expect(container.firstElementChild).toHaveAttribute('data-category-page', '7');
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(hero).toHaveAttribute('data-with-image', '');
    expect(within(hero as HTMLElement).getByText('Category')).toHaveClass(
      'ec-category-hero__eyebrow',
    );
    expect(screen.getByRole('heading', { name: 'Clothing', level: 1 })).toBeInTheDocument();
    expect(container.querySelector('[data-category-description] p')).toHaveTextContent(
      'Linen and wool for every season.',
    );

    const chips = within(screen.getByRole('navigation', { name: 'Sub-categories' }));
    expect(chips.getByRole('link', { name: 'All Clothing' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(chips.getByRole('link', { name: 'Shirts' })).toHaveAttribute(
      'href',
      `${SHOP}/category/clothing/shirts`,
    );
    expect(container.querySelector('[data-category-image]')).toHaveAttribute('width', '1200');
  });

  it('draws a plain category header without breadcrumbs, image or chips', () => {
    const category = {
      ...categoryHeader,
      url: null,
      image: null,
      description: null,
      breadcrumbs: [{ label: 'Clothing', url: null }],
      subcategories: [{ id: 8, name: 'Shirts', url: null }],
    };
    const props = pageProps({ category, listing: catalogListing() });
    const { container } = renderWithPage(<CatalogCategoryShow {...props} />, { props });

    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull();
    expect(container.querySelector('[data-category-header]')).not.toHaveAttribute(
      'data-with-image',
    );
    expect(container.querySelector('[data-subcategory-all]')?.tagName).toBe('SPAN');
    expect(container.querySelector('[data-subcategory="8"]')?.tagName).toBe('SPAN');
    expect(container.querySelector('[data-category-description]')).toBeNull();
  });

  it('draws the tag header and listing', () => {
    const props = pageProps({ tag: tagHeader, listing: catalogListing() });
    const { container } = renderWithPage(<CatalogTagShow {...props} />, { props });

    expect(container.firstElementChild).toHaveAttribute('data-tag-page', '3');
    expect(screen.getByText('Tag')).toHaveClass('ec-category-hero__eyebrow');
    expect(screen.getByRole('heading', { name: 'Gift ideas', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });

  it('leaves the tag breadcrumbs out when there are none', () => {
    const props = pageProps({ tag: { ...tagHeader, breadcrumbs: [] }, listing: catalogListing() });
    renderWithPage(<CatalogTagShow {...props} />, { props });

    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull();
  });
});
