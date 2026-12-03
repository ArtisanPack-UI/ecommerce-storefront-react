import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SearchBox } from '../../src';
import { renderWithPage } from '../support/render';

describe('SearchBox', () => {
  it('wraps a search form that goes to the search page', () => {
    const { container } = renderWithPage(
      <SearchBox inputId="search-test" className="ec-header-search" />,
    );
    const form = screen.getByRole('search');

    expect(container.firstElementChild).toHaveClass('ec-search-box', 'ec-header-search');
    expect(form).toHaveAttribute('action', 'https://shop.test/shop/search');
    expect(form).toHaveAttribute('method', 'GET');
    expect(screen.getByRole('searchbox', { name: 'Search products' })).toHaveAttribute(
      'id',
      'search-test',
    );
    expect(screen.getByRole('searchbox')).toHaveAttribute('name', 'q');
  });
});
