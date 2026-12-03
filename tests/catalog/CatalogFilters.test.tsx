import { act, fireEvent, screen, within } from '@testing-library/react';
import type { StorefrontPriceFilterGroup } from '@artisanpack-ui/ecommerce-storefront-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { filterGroups, sharedProps } from '../../fixtures';
import { CatalogFilters, priceRangeFor } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => vi.useRealTimers());

const handlers = () => ({
  onChoice: vi.fn(),
  onOption: vi.fn(),
  onToggle: vi.fn(),
  onPrice: vi.fn(),
});

describe('CatalogFilters', () => {
  it('draws each group in its own wrapper, with prefixed ids', () => {
    const { container } = renderWithPage(
      <CatalogFilters groups={filterGroups} state={{}} idPrefix="side" {...handlers()} />,
    );

    expect(container.firstElementChild).toHaveAttribute('data-catalog-filters', 'side');
    expect(
      [...container.querySelectorAll('[data-filter-group]')].map((group) =>
        group.getAttribute('data-filter-group'),
      ),
    ).toEqual(['category', 'price', 'attr.colour', 'in_stock', 'rating']);
    expect(container.querySelector('#side-category')).toHaveClass('apui-radio-group');
    expect(container.querySelector('#side-attr-colour-0')).toBeInTheDocument();
  });

  it('draws single-choice groups with "All", depth, counts and disabled options', () => {
    const { container } = renderWithPage(
      <CatalogFilters
        groups={filterGroups}
        state={{ category: 'shirts' }}
        idPrefix="side"
        {...handlers()}
      />,
    );
    const category = within(screen.getByRole('group', { name: 'Category' }));

    expect(category.getByRole('radio', { name: 'All' })).not.toBeChecked();
    expect(category.getByRole('radio', { name: /Shirts/ })).toBeChecked();
    expect(category.getByRole('radio', { name: /Home/ })).toBeDisabled();
    expect(container.querySelector('#side-category label:nth-child(3)')).toHaveAttribute(
      'data-depth',
      '1',
    );
    expect(category.getByText('4')).toHaveClass('ec-filters__count');
    expect(
      within(screen.getByRole('group', { name: 'Customer rating' })).getByRole('radio', {
        name: 'All ratings',
      }),
    ).toBeChecked();
  });

  it('reports choices, options and toggles', () => {
    const on = handlers();
    renderWithPage(<CatalogFilters groups={filterGroups} state={{}} idPrefix="side" {...on} />);

    fireEvent.click(screen.getByRole('radio', { name: /Clothing/ }));
    expect(on.onChoice).toHaveBeenCalledWith(filterGroups[0], 'clothing');

    fireEvent.click(screen.getByRole('checkbox', { name: /Green/ }));
    expect(on.onOption).toHaveBeenCalledWith(filterGroups[2], 'green', true);

    fireEvent.click(screen.getByRole('switch', { name: 'In stock only (3)' }));
    expect(on.onToggle).toHaveBeenCalledWith(filterGroups[3], true);
  });

  it('shows the state for swatches and toggles', () => {
    renderWithPage(
      <CatalogFilters
        groups={filterGroups}
        state={{ attr: { colour: ['blue'] }, in_stock: '1' }}
        idPrefix="side"
        {...handlers()}
      />,
    );

    expect(screen.getByRole('checkbox', { name: /Blue/ })).toBeChecked();
    expect(screen.getByRole('switch', { name: /In stock only/ })).toBeChecked();
  });

  it('reports the price once the shopper stops', () => {
    vi.useFakeTimers();
    const on = handlers();
    renderWithPage(<CatalogFilters groups={filterGroups} state={{}} idPrefix="side" {...on} />);
    const lowest = screen.getByRole('spinbutton', { name: 'Lowest price' });

    fireEvent.change(lowest, { target: { value: '20' } });
    fireEvent.blur(lowest);
    act(() => vi.advanceTimersByTime(400));

    expect(on.onPrice).toHaveBeenCalledWith(filterGroups[1], { from: 2000, to: null });
  });

  it('draws a toggle without a count, and a disabled one', () => {
    renderWithPage(
      <CatalogFilters
        groups={[
          {
            key: 'gift',
            type: 'custom-toggle',
            label: 'Gift wrap',
            param: 'f[gift]',
            count: null,
            selected: false,
            disabled: true,
          },
        ]}
        state={{}}
        idPrefix="side"
        {...handlers()}
      />,
    );

    expect(screen.getByRole('switch', { name: 'Gift wrap' })).toBeDisabled();
  });

  // The locale comes from the shared props, not the document, so the server
  // render and the browser's hydration draw the same symbol.
  it('writes the currency symbol in the storefront locale', () => {
    const price = filterGroups[1] as StorefrontPriceFilterGroup;

    expect(priceRangeFor(price, 'fr_FR').symbol).toBe('$US');

    document.documentElement.lang = 'en-CA';
    const { container } = renderWithPage(
      <CatalogFilters groups={[price]} state={{}} idPrefix="side" {...handlers()} />,
      { props: { ecommerceStorefront: sharedProps({ locale: 'fr_FR' }) } },
    );
    document.documentElement.lang = '';

    expect(container.textContent).toContain('$US');
    expect(container.textContent).not.toContain('US$');
  });

  it('gives the price range the currency’s digits and symbol', () => {
    const price = filterGroups[1] as StorefrontPriceFilterGroup;

    expect(priceRangeFor({ ...price, currency: 'JPY' })).toMatchObject({
      decimals: 0,
      divisor: 1,
      symbol: '¥',
    });
    expect(priceRangeFor(price)).toMatchObject({
      decimals: 2,
      divisor: 100,
      symbol: '$',
    });
  });
});
