import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { headerSearchResults, pageProps, SHOP } from '../../fixtures';
import { HeaderSearch, suggestionsUrl } from '../../src';
import { renderWithPage } from '../support/render';

const answer = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock = vi.fn(() => answer(headerSearchResults));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const input = () => screen.getByRole('combobox', { name: 'Search products' });

/** Types a term and lets the debounced lookup answer. */
async function type(term: string): Promise<void> {
  fireEvent.change(input(), { target: { value: term } });
  await act(async () => {
    vi.advanceTimersByTime(300);
  });
  await act(async () => {
    await Promise.resolve();
  });
}

describe('HeaderSearch', () => {
  it('draws a combobox that owns the suggestions listbox', () => {
    const { container } = renderWithPage(<HeaderSearch />);

    expect(container.firstElementChild).toHaveAttribute('data-header-search', '');
    expect(screen.getByRole('search')).toHaveAttribute('action', `${SHOP}/search`);
    expect(input()).toHaveAttribute('id', 'ecommerce-header-search');
    expect(input()).toHaveAttribute('aria-controls', 'ecommerce-header-search-results');
    expect(input()).toHaveAttribute('aria-autocomplete', 'list');
    expect(input()).toHaveAttribute('aria-expanded', 'false');
    expect(input()).toHaveAttribute('aria-keyshortcuts', '/');
    expect(container.querySelector('.ec-search__hint')).toHaveTextContent('/');
    expect(container.querySelector('[data-header-search-popover]')).toHaveAttribute('hidden');
  });

  it('looks terms of two characters or more up, 300ms after the last key', async () => {
    renderWithPage(<HeaderSearch />);

    await type('l');
    expect(fetchMock).not.toHaveBeenCalled();

    await type('lin');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]![0]).toBe(`${SHOP}/search/suggest?q=lin`);
    expect(input()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('3 suggestions');
  });

  it('lists products, categories and "See all", marking the match', async () => {
    const { container } = renderWithPage(<HeaderSearch />);

    await type('lin');

    const listbox = screen.getByRole('listbox', { name: 'Search suggestions' });
    const options = within(listbox).getAllByRole('option');

    expect(options).toHaveLength(4);
    expect(within(listbox).getByRole('group', { name: 'Products' })).toBeInTheDocument();
    expect(within(listbox).getByRole('group', { name: 'Categories' })).toBeInTheDocument();
    expect(options[0]).toHaveAttribute('href', `${SHOP}/products/linen-shirt`);
    expect(options[0]!.querySelector('mark.ec-search__match')).toHaveTextContent('Lin');
    expect(options[3]).toHaveTextContent('See all 7 results for "lin"');
    expect(container.querySelector('[data-header-search-category="10"]')).toBeInTheDocument();
  });

  it('moves the highlight with the arrow keys and opens it with Enter', async () => {
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });
    renderWithPage(<HeaderSearch />);

    await type('lin');
    fireEvent.keyDown(input(), { key: 'ArrowDown' });

    const options = screen.getAllByRole('option');
    expect(input()).toHaveAttribute('aria-activedescendant', options[0]!.id);
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    expect(options[0]).toHaveAttribute('data-highlighted', '');

    fireEvent.keyDown(input(), { key: 'ArrowUp' });
    expect(input()).toHaveAttribute('aria-activedescendant', options[3]!.id);

    fireEvent.keyDown(input(), { key: 'ArrowUp' });
    fireEvent.submit(screen.getByRole('search'));
    expect(assign).toHaveBeenCalledWith(`${SHOP}/category/linen-shirts`);
  });

  it('closes with Escape and submits normally without a highlight', async () => {
    const { container } = renderWithPage(<HeaderSearch />);

    await type('lin');
    fireEvent.keyDown(input(), { key: 'Escape' });

    expect(input()).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelector('[data-header-search-popover]')).toHaveStyle({
      display: 'none',
    });

    const event = new Event('submit', { bubbles: true, cancelable: true });
    screen.getByRole('search').dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('says when nothing matches', async () => {
    fetchMock.mockImplementation(() =>
      answer({ ...headerSearchResults, products: [], categories: [], allUrl: null, total: 0 }),
    );
    const { container } = renderWithPage(<HeaderSearch />);

    await type('zzz');

    expect(container.querySelector('[data-header-search-empty]')).toHaveTextContent(
      'No matches for "lin".',
    );
    expect(screen.getByRole('status')).toHaveTextContent('0 suggestions');
  });

  it('announces throttling', async () => {
    fetchMock.mockImplementation(() =>
      answer({ ...headerSearchResults, state: 'throttled', products: [], categories: [] }),
    );
    const { container } = renderWithPage(<HeaderSearch />);

    await type('lin');

    expect(container.querySelector('[data-header-search-throttled]')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Too many searches.');
  });

  it('says suggestions are unavailable when the route fails', async () => {
    fetchMock.mockImplementation(() => answer({}, 500));
    const { container } = renderWithPage(<HeaderSearch />);

    await type('lin');

    expect(container.querySelector('[data-header-search-failed]')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent("Suggestions aren't available");
  });

  it('focuses the box with "/" outside text fields', () => {
    renderWithPage(
      <>
        <input aria-label="Other field" />
        <HeaderSearch />
      </>,
    );
    // jsdom has no layout: make the input count as visible.
    Object.defineProperty(input(), 'offsetParent', { value: document.body });

    fireEvent.keyDown(screen.getByLabelText('Other field'), { key: '/' });
    expect(input()).not.toHaveFocus();

    fireEvent.keyDown(document.body, { key: '/' });
    expect(input()).toHaveFocus();
  });

  it('leaves "/" alone while a modal is open', () => {
    renderWithPage(
      <>
        <div role="dialog" aria-modal="true" />
        <HeaderSearch />
      </>,
    );
    Object.defineProperty(input(), 'offsetParent', { value: document.body });

    fireEvent.keyDown(document.body, { key: '/' });

    expect(input()).not.toHaveFocus();
  });

  it('drops the shortcut, its hint and aria-keyshortcuts when it is off', () => {
    const { container } = renderWithPage(<HeaderSearch />, {
      props: pageProps({}, { search: { url: `${SHOP}/search`, shortcut: false } }),
    });
    Object.defineProperty(input(), 'offsetParent', { value: document.body });

    fireEvent.keyDown(document.body, { key: '/' });

    expect(input()).not.toHaveFocus();
    expect(input()).not.toHaveAttribute('aria-keyshortcuts');
    expect(container.querySelector('.ec-search__hint')).toBeNull();
  });

  it('marks the popover while loading', () => {
    const { container } = renderWithPage(
      <HeaderSearch
        defaultQuery="lin"
        defaultResults={headerSearchResults}
        defaultOpen
        defaultLoading
      />,
    );

    expect(container.querySelector('[data-header-search-popover]')).toHaveAttribute(
      'data-loading',
      '',
    );
    expect(input()).toHaveValue('lin');
  });

  it('builds the suggestions URL beside the search page', () => {
    expect(suggestionsUrl('/shop/search')).toBe('/shop/search/suggest');
    expect(suggestionsUrl('/shop/search/?lang=fr')).toBe('/shop/search/suggest?lang=fr');
  });
});
