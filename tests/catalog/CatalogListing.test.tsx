import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { catalogListing, filteredListing, SHOP } from '../../fixtures';
import { CatalogListing } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const visitOptions = expect.objectContaining({ preserveState: true, preserveScroll: true });

describe('CatalogListing', () => {
  it('draws the count, the controls, the cards and the pagination', () => {
    const { container } = renderWithPage(<CatalogListing listing={catalogListing()} />);
    const section = container.querySelector('section.ec-catalog')!;

    expect(section).toHaveAttribute('aria-label', 'Products');
    expect(screen.getByRole('status')).toHaveTextContent('4 products');
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByLabelText('Sort by')).toHaveValue('newest');
    expect(screen.getByLabelText('Per page')).toHaveValue('24');
    expect(container.querySelectorAll('[data-catalog-grid] > li')).toHaveLength(4);
    expect(container.querySelector('[data-catalog-grid]')).not.toHaveAttribute('data-wide');
    expect(container.querySelectorAll('[data-catalog-skeleton] > li')).toHaveLength(4);
    expect(container.querySelector('[data-catalog-skeleton]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(screen.getByText('Showing 1 to 4 of 4 results')).toBeInTheDocument();
    expect(container.querySelector('[data-filters-sidebar]')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filters' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
  });

  it('titles the section with its heading and drops the sidebar without groups', () => {
    const { container } = renderWithPage(
      <CatalogListing listing={catalogListing({ heading: 'New arrivals', groups: [] })} />,
    );

    expect(screen.getByRole('heading', { name: 'New arrivals', level: 2 })).toHaveAttribute(
      'id',
      'ecommerce-catalog-heading',
    );
    expect(container.querySelector('section.ec-catalog')).toHaveAttribute(
      'aria-labelledby',
      'ecommerce-catalog-heading',
    );
    expect(container.querySelector('[data-filters-sidebar]')).toBeNull();
    expect(container.querySelector('[data-catalog-grid]')).toHaveAttribute('data-wide', '');
    // Cards under a heading are h3s.
    expect(screen.getByRole('heading', { name: 'Linen shirt', level: 3 })).toBeInTheDocument();
  });

  it('marks the results busy while loading', () => {
    const { container } = renderWithPage(<CatalogListing listing={catalogListing()} loading />);

    expect(container.querySelector('[data-catalog-results]')).toHaveAttribute('aria-busy', 'true');
  });

  it('becomes busy shortly after a visit starts, and idle when it ends', () => {
    vi.useFakeTimers();
    let options: { onStart?: () => void; onFinish?: () => void } = {};
    vi.spyOn(router, 'get').mockImplementation((_url, _data, given) => {
      options = given as typeof options;
    });
    const { container } = renderWithPage(<CatalogListing listing={catalogListing()} />);

    fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'price_asc' } });
    act(() => options.onStart?.());
    act(() => vi.advanceTimersByTime(250));
    expect(container.querySelector('[data-catalog-results]')).toHaveAttribute('aria-busy', 'true');

    act(() => options.onFinish?.());
    expect(container.querySelector('[data-catalog-results]')).not.toHaveAttribute('aria-busy');
  });

  it('visits the sorted and resized listing on page 1', () => {
    const get = vi.spyOn(router, 'get');
    renderWithPage(<CatalogListing listing={catalogListing({ state: { category: 'shirts' } })} />);

    fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'price_asc' } });
    expect(get).toHaveBeenLastCalledWith(
      `${SHOP}?category=shirts&sort=price_asc`,
      {},
      visitOptions,
    );

    fireEvent.change(screen.getByLabelText('Per page'), { target: { value: '48' } });
    expect(get).toHaveBeenLastCalledWith(`${SHOP}?category=shirts&per_page=48`, {}, visitOptions);
  });

  it('pages with the state kept', async () => {
    const get = vi.spyOn(router, 'get');
    renderWithPage(
      <CatalogListing
        listing={catalogListing({
          state: { sort: 'price_asc' },
          pagination: {
            currentPage: 1,
            lastPage: 3,
            perPage: 4,
            total: 12,
            from: 1,
            to: 4,
            prevUrl: null,
            nextUrl: `${SHOP}?page=2`,
          },
        })}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Page 2' }));

    expect(get).toHaveBeenLastCalledWith(`${SHOP}?sort=price_asc&page=2`, {}, visitOptions);
  });

  it('waits 300ms for more filter changes, then visits once', () => {
    vi.useFakeTimers();
    const get = vi.spyOn(router, 'get');
    const { container } = renderWithPage(<CatalogListing listing={catalogListing()} />);
    const sidebar = container.querySelector<HTMLElement>('[data-filters-sidebar]')!;

    fireEvent.click(within(sidebar).getByRole('radio', { name: /Shirts/ }));
    expect(within(sidebar).getByRole('radio', { name: /Shirts/ })).toBeChecked();
    fireEvent.click(within(sidebar).getByRole('checkbox', { name: /Blue/ }));
    fireEvent.click(within(sidebar).getByRole('switch', { name: /In stock only/ }));
    expect(get).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(300));

    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith(
      `${SHOP}?category=shirts&attr%5Bcolour%5D%5B0%5D=blue&in_stock=1`,
      {},
      visitOptions,
    );
  });

  // The price range waits 400ms before it reports; a filter chosen in that
  // time must be in the visit it makes.
  it('keeps a filter chosen while a price change was waiting', () => {
    vi.useFakeTimers();
    const get = vi.spyOn(router, 'get');
    const { container } = renderWithPage(<CatalogListing listing={catalogListing()} />);
    const sidebar = container.querySelector<HTMLElement>('[data-filters-sidebar]')!;
    const lowest = within(sidebar).getByRole('spinbutton', { name: 'Lowest price' });

    fireEvent.change(lowest, { target: { value: '20' } });
    fireEvent.blur(lowest);
    act(() => vi.advanceTimersByTime(100));
    fireEvent.click(within(sidebar).getByRole('checkbox', { name: /Blue/ }));
    act(() => vi.advanceTimersByTime(400));

    expect(get).toHaveBeenLastCalledWith(expect.stringContaining('blue'), {}, visitOptions);
    expect(get).toHaveBeenLastCalledWith(expect.stringContaining('price_min=20'), {}, visitOptions);
  });

  it('draws the chips and removes one through its URL', async () => {
    const get = vi.spyOn(router, 'get');
    renderWithPage(<CatalogListing listing={filteredListing()} />);
    const chips = screen.getByRole('group', { name: 'Active filters' });

    expect(screen.getByRole('button', { name: 'Filters (2)' })).toBeInTheDocument();

    await userEvent.click(
      within(chips).getByRole('button', { name: 'Remove filter: Colour: Blue' }),
    );

    expect(get).toHaveBeenLastCalledWith(`${SHOP}?category=clothing`, {}, visitOptions);
  });

  it('clears every filter from the chips and the sidebar', async () => {
    const get = vi.spyOn(router, 'get');
    const listing = filteredListing({ urls: { base: SHOP, clear: `${SHOP}?sort=price_asc` } });
    const { container } = renderWithPage(<CatalogListing listing={listing} />);

    await userEvent.click(
      within(screen.getByRole('group', { name: 'Active filters' })).getByRole('button', {
        name: 'Clear all',
      }),
    );
    expect(get).toHaveBeenLastCalledWith(`${SHOP}?sort=price_asc`, {}, visitOptions);

    await userEvent.click(container.querySelector<HTMLElement>('[data-sidebar-clear-filters]')!);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it('moves focus to the chip now in the removed one’s place', async () => {
    vi.spyOn(router, 'get');
    const { rerenderWithPage } = renderWithPage(<CatalogListing listing={filteredListing()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Remove filter: Clothing' }));
    (document.activeElement as HTMLElement | null)?.blur();

    const [, colour] = filteredListing().activeFilters;
    rerenderWithPage(<CatalogListing listing={filteredListing({ activeFilters: [colour!] })} />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Remove filter: Colour: Blue' })).toHaveFocus(),
    );
  });

  it('moves focus to the results count after "Clear all"', async () => {
    vi.spyOn(router, 'get');
    const { rerenderWithPage } = renderWithPage(<CatalogListing listing={filteredListing()} />);

    await userEvent.click(
      within(screen.getByRole('group', { name: 'Active filters' })).getByRole('button', {
        name: 'Clear all',
      }),
    );
    (document.activeElement as HTMLElement | null)?.blur();
    rerenderWithPage(<CatalogListing listing={catalogListing()} />);

    await waitFor(() => expect(screen.getByRole('status')).toHaveFocus());
  });

  it('opens the filters drawer and closes it with "Show N products"', async () => {
    renderWithPage(<CatalogListing listing={filteredListing()} />);
    const button = screen.getByRole('button', { name: 'Filters (2)' });

    await userEvent.click(button);

    const dialog = await screen.findByRole('dialog', { name: 'Filters' });
    expect(dialog).toHaveAccessibleDescription('2 applied');
    expect(button).toHaveAttribute('aria-controls', dialog.id);
    expect(within(dialog).getByRole('button', { name: 'Clear all' })).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Show 4 products' }));

    await waitFor(() => expect(button).toHaveFocus());
  });

  it('quick adds a card to the cart', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<CatalogListing listing={catalogListing()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add to cart: Linen shirt' }));

    expect(post).toHaveBeenCalledWith(
      `${SHOP}/cart/add`,
      { product_id: 1 },
      expect.objectContaining({ preserveScroll: true }),
    );
  });

  it('shows the empty catalog', () => {
    renderWithPage(
      <CatalogListing listing={catalogListing({ products: [], total: 0, groups: [] })} />,
    );

    expect(screen.getByRole('heading', { name: 'No products to show' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Sort by')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('0 products');
  });

  it('offers "Clear filters" when no product matches', async () => {
    const get = vi.spyOn(router, 'get');
    const { container } = renderWithPage(
      <CatalogListing listing={filteredListing({ products: [], total: 0 })} />,
    );

    expect(container.querySelector('[data-empty-reason="no-match"]')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(get).toHaveBeenLastCalledWith(SHOP, {}, visitOptions);
  });

  it("draws the search's empty state with tips and a way back", () => {
    const { container } = renderWithPage(
      <CatalogListing
        listing={catalogListing({ products: [], total: 0, groups: [] })}
        resultsLabel="0 results"
        browseUrl={SHOP}
        emptyState={{
          key: 'no-results',
          icon: 'search',
          title: 'No results',
          description: 'Try another term.',
          tips: ['Check the spelling.'],
        }}
      />,
    );

    expect(container.querySelector('[data-empty-reason="no-results"]')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('0 results');
    expect(screen.getByText('Check the spelling.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse all products' })).toHaveAttribute('href', SHOP);
  });
});
