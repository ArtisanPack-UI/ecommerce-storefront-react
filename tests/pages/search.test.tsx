import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { idleSearch, noResultsSearch, pageProps, SHOP, searchListing } from '../../fixtures';
import SearchIndex from '../../src/pages/Search/Index';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const render = (listing = searchListing(), errors: Record<string, string> = {}) => {
  const props = pageProps({ listing, errors });

  return renderWithPage(<SearchIndex {...props} />, { props });
};

describe('Search/Index', () => {
  it('titles the results and keeps the term in the field', () => {
    const { container } = render();

    expect(container.firstElementChild).toHaveAttribute('data-search-page', '');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Results for “linen”');
    expect(
      within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', {
        name: 'Shop',
      }),
    ).toHaveAttribute('href', SHOP);
    expect(screen.getByRole('searchbox', { name: 'Search products' })).toHaveValue('linen');
    expect(screen.getByRole('search')).toHaveAttribute('action', `${SHOP}/search`);
    expect(screen.getByRole('status')).toHaveTextContent('2 results');
  });

  it('titles the page "Search" before a search, with the idle state', () => {
    const { container } = render(idleSearch());

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Search');
    expect(container.querySelector('[data-empty-reason="idle"]')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Browse all products' })).toBeNull();
  });

  it('searches 500ms after the last key', () => {
    vi.useFakeTimers();
    const get = vi.spyOn(router, 'get');
    render();
    const field = screen.getByRole('searchbox', { name: 'Search products' });

    fireEvent.change(field, { target: { value: 'lin' } });
    fireEvent.change(field, { target: { value: 'linen shirt' } });
    act(() => vi.advanceTimersByTime(499));
    expect(get).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith(
      `${SHOP}/search?q=linen%20shirt`,
      {},
      expect.objectContaining({ preserveState: true }),
    );
  });

  it('searches straight away on submit, and clears the term', () => {
    const get = vi.spyOn(router, 'get');
    render(searchListing({ state: { q: 'linen', sort: 'price_asc' } }));
    const field = screen.getByRole('searchbox', { name: 'Search products' });

    fireEvent.change(field, { target: { value: '' } });
    fireEvent.submit(screen.getByRole('search'));

    expect(get).toHaveBeenCalledWith(`${SHOP}/search?sort=price_asc`, {}, expect.any(Object));
  });

  it('offers "Did you mean" suggestions', async () => {
    const get = vi.spyOn(router, 'get');
    const { container } = render(noResultsSearch());
    const suggestions = container.querySelector<HTMLElement>('[data-search-suggestions]')!;

    expect(suggestions).toHaveTextContent('Did you mean: linen?');
    await userEvent.click(within(suggestions).getByRole('button', { name: 'linen' }));

    expect(get).toHaveBeenCalledWith(`${SHOP}/search?q=linen`, {}, { preserveScroll: true });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Search');
    expect(screen.getByRole('link', { name: 'Browse all products' })).toHaveAttribute('href', SHOP);
  });

  it('shows the term error on the field', () => {
    render(searchListing({ error: 'Search for at most 200 characters.' }));

    expect(screen.getByRole('searchbox', { name: 'Search products' })).toHaveAccessibleDescription(
      'Search for at most 200 characters.',
    );
  });

  it('shows a validation error from the page errors', () => {
    render(searchListing(), { q: 'Enter a search term.' });

    expect(screen.getByText('Enter a search term.')).toBeInTheDocument();
  });

  it('takes a new term from the server', () => {
    const props = pageProps({ listing: searchListing() });
    const { rerenderWithPage } = renderWithPage(<SearchIndex {...props} />, { props });
    const next = pageProps({ listing: searchListing({ term: 'wool', state: { q: 'wool' } }) });

    rerenderWithPage(<SearchIndex {...next} />, { props: next });

    expect(screen.getByRole('searchbox', { name: 'Search products' })).toHaveValue('wool');
  });

  it('keeps what the shopper typed while their search loads', () => {
    vi.useFakeTimers();
    vi.spyOn(router, 'get');
    const props = pageProps({ listing: searchListing() });
    const { rerenderWithPage } = renderWithPage(<SearchIndex {...props} />, { props });
    const field = screen.getByRole('searchbox', { name: 'Search products' });

    fireEvent.change(field, { target: { value: 'wool' } });
    act(() => vi.advanceTimersByTime(500));
    fireEvent.change(field, { target: { value: 'wool sock' } });

    const next = pageProps({ listing: searchListing({ term: 'wool', state: { q: 'wool' } }) });
    rerenderWithPage(<SearchIndex {...next} />, { props: next });

    expect(field).toHaveValue('wool sock');
  });
});
