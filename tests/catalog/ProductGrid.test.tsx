import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { productGrid, SHOP } from '../../fixtures';
import { ProductGrid } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => vi.restoreAllMocks());

describe('ProductGrid', () => {
  it('draws the heading and the cards in its columns', () => {
    const { container } = renderWithPage(
      <ProductGrid grid={productGrid} source="featured" headingId="featured-heading" />,
    );

    expect(container.firstElementChild).toHaveAttribute('data-product-grid', 'featured');
    expect(screen.getByRole('region', { name: 'Featured' })).toHaveAttribute(
      'aria-labelledby',
      'featured-heading',
    );
    expect(container.querySelector('[data-product-grid-list]')).toHaveAttribute(
      'data-columns',
      '4',
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.getByRole('heading', { name: 'Linen shirt', level: 3 })).toBeInTheDocument();
  });

  it('names an untitled grid "Products", with h2 cards', () => {
    renderWithPage(<ProductGrid grid={{ ...productGrid, heading: null }} />);

    expect(screen.getByRole('region', { name: 'Products' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Linen shirt', level: 2 })).toBeInTheDocument();
  });

  it('quick adds when the grid offers it', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<ProductGrid grid={productGrid} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add to cart: Linen shirt' }));

    expect(post).toHaveBeenCalledWith(`${SHOP}/cart/add`, { product_id: 1 }, expect.any(Object));
  });

  it("doesn't post when the grid has no add to cart", async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<ProductGrid grid={{ ...productGrid, showAddToCart: false }} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add to cart: Linen shirt' }));

    expect(post).not.toHaveBeenCalled();
  });

  it('hides prices and ratings when told to', () => {
    const { container } = renderWithPage(
      <ProductGrid grid={{ ...productGrid, showPrice: false, showRating: false }} />,
    );

    expect(container.querySelector('.ec-price')).toBeNull();
    expect(screen.queryByText('$48.00')).toBeNull();
  });

  it('draws only its wrapper without products', () => {
    const { container } = renderWithPage(<ProductGrid grid={{ ...productGrid, products: [] }} />);

    expect(container.firstElementChild).toBeEmptyDOMElement();
  });
});
