import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { categoryTiles } from '../../fixtures';
import { CategoryGrid } from '../../src';

const grid = {
  tiles: categoryTiles,
  columns: 3,
  showCounts: true,
  showImages: true,
  heading: null,
};

describe('CategoryGrid', () => {
  it('lists the tiles with links, counts and images', () => {
    const { container } = render(<CategoryGrid grid={grid} />);
    const section = screen.getByRole('region', { name: 'Categories' });
    const items = within(section).getAllByRole('listitem');

    expect(items).toHaveLength(3);
    expect(container.querySelector('.ec-category-grid__list')).toHaveAttribute('data-columns', '3');
    expect(within(items[0]!).getByRole('link', { name: 'Clothing' })).toBeInTheDocument();
    expect(within(items[0]!).getByText('12 products')).toBeInTheDocument();
    expect(within(items[1]!).getByText('1 product')).toBeInTheDocument();
    expect(items[0]!.querySelector('img')).toHaveAttribute('alt', '');
    expect(items[1]!.querySelector('.ec-category-tile__placeholder')).not.toBeNull();
    expect(items[2]!.querySelector('a')).toBeNull();
    expect(items[2]!.querySelector('article')).not.toHaveAttribute('data-interactive');
  });

  it('names the section by its heading', () => {
    render(<CategoryGrid grid={{ ...grid, heading: 'Shop by category' }} />);

    expect(screen.getByRole('region', { name: 'Shop by category' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Shop by category');
  });

  it('can leave out counts and images', () => {
    const { container } = render(
      <CategoryGrid grid={{ ...grid, showCounts: false, showImages: false }} />,
    );

    expect(container.querySelector('[data-category-count]')).toBeNull();
    expect(container.querySelector('.ec-category-tile__media')).toBeNull();
  });

  it('draws nothing without tiles', () => {
    const { container } = render(<CategoryGrid grid={{ ...grid, tiles: [] }} />);

    expect(container).toBeEmptyDOMElement();
  });
});
