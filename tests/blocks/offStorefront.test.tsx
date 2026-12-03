/**
 * Commerce blocks on pages the storefront didn't render: their requests
 * refetch the block from `blocks.props` instead of reloading storefront
 * page props the page doesn't have.
 */
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { blockProps, presentation } from '../../fixtures';
import {
  StorefrontBlock,
  StorefrontBlockRenderer,
  configureStorefrontBlocks,
  hydrateStorefrontBlocks,
  resetStorefrontBlockSettings,
} from '../../src';
import { renderWithPage } from '../support/render';

const GRID = 'artisanpack-commerce/product-grid';
const CART = 'artisanpack-commerce/cart-contents';
const REVIEWS = 'artisanpack-commerce/product-reviews';

const grid = { ...blockProps[GRID], addToCartUrl: '/shop/cart/add' };

/** Escapes a value for an HTML attribute, as Blade's `{{ }}` does. */
function attribute(value: unknown): string {
  return JSON.stringify(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

/** An interactive island, as the `blocks/island` view prints it. */
function island(name: string, props: unknown): string {
  return `<div data-ec-block="${name}" data-ec-block-attributes="{}" data-ec-block-props="${attribute(props)}" data-ec-block-interactive></div>`;
}

/** A `blocks.props` answer. */
function blockAnswer(name: string, props: unknown): Response {
  return new Response(JSON.stringify({ block: { ...presentation(name as typeof GRID), props } }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

let dispose: (() => void) | null = null;

beforeEach(() => {
  configureStorefrontBlocks({ storefrontUrl: '/shop' });
  document.head.innerHTML = '<meta name="csrf-token" content="csrf-123">';
});

afterEach(() => {
  act(() => dispose?.());
  dispose = null;
  document.body.innerHTML = '';
  document.head.innerHTML = '';
  resetStorefrontBlockSettings();
  vi.restoreAllMocks();
});

/** Hydrates the islands on the page, and waits for their props. */
async function hydrate(): Promise<void> {
  await act(async () => {
    dispose = hydrateStorefrontBlocks();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe('an island on a page without Inertia', () => {
  it('quick adds with a JSON request, then fetches the block again', async () => {
    let answers = 0;
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);

      if (url.startsWith('/shop/blocks/props')) {
        return blockAnswer(GRID, {
          ...grid,
          heading: 0 === answers++ ? 'Featured' : 'Featured, refreshed',
        });
      }

      return new Response(null, { status: 200 });
    });
    const post = vi.spyOn(router, 'post');

    document.body.innerHTML = island(GRID, grid);
    await hydrate();

    await userEvent.click(screen.getByRole('button', { name: 'Add to cart: Linen shirt' }));

    await screen.findByRole('region', { name: 'Featured, refreshed' });
    expect(post).not.toHaveBeenCalled();

    const [url, init] = fetch.mock.calls[1]!;

    expect(url).toBe('/shop/cart/add');
    expect(init).toMatchObject({ method: 'POST', redirect: 'manual' });
    expect(JSON.parse(String(init!.body))).toMatchObject({ product_id: 1 });
    expect((init!.headers as Record<string, string>)['X-CSRF-TOKEN']).toBe('csrf-123');
    expect(String(fetch.mock.calls[2]![0])).toContain(`name=${encodeURIComponent(GRID)}`);
  });

  it('shows the validation errors a write gets back, and spoofs the method', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
      String(input).startsWith('/shop/blocks/props')
        ? blockAnswer(CART, blockProps[CART])
        : new Response(
            JSON.stringify({ message: 'Invalid.', errors: { code: ['That code has expired.'] } }),
            {
              status: 422,
              headers: { 'Content-Type': 'application/json' },
            },
          ),
    );

    document.body.innerHTML = island(CART, blockProps[CART]);
    await hydrate();

    await userEvent.type(screen.getByRole('textbox', { name: 'Coupon code' }), 'OLD10');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(await screen.findByText('That code has expired.')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith('/shop/cart/coupon', expect.anything());
    // The props, then the write: a refused write fetches nothing again.
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('filters reviews by fetching the block with the filter', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () => blockAnswer(REVIEWS, blockProps[REVIEWS]));
    const get = vi.spyOn(router, 'get');

    document.body.innerHTML = island(REVIEWS, blockProps[REVIEWS]);
    await hydrate();

    await userEvent.click(screen.getByRole('button', { name: /5 stars: 7 reviews/ }));

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    expect(get).not.toHaveBeenCalled();

    const url = new URL(String(fetch.mock.calls[1]![0]), 'http://localhost');

    expect(url.pathname).toBe('/shop/blocks/props');
    expect(url.searchParams.get('name')).toBe(REVIEWS);
    expect(url.searchParams.get('review-rating')).toBe('5');
  });
});

describe('a block on a CMS page Inertia draws', () => {
  it("writes with an Inertia visit that doesn't name storefront props, then fetches the block again", async () => {
    let answers = 0;
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      blockAnswer(GRID, {
        ...grid,
        heading: 0 === answers++ ? 'Featured' : 'Featured, refreshed',
      }),
    );
    const visit = vi.spyOn(router, 'visit').mockImplementation(((
      _url: string,
      options: { onSuccess: () => void; onFinish?: () => void },
    ) => {
      options.onSuccess();
      options.onFinish?.();
    }) as never);

    renderWithPage(<StorefrontBlockRenderer name={GRID} attributes={{}} />, {
      component: 'Cms/Page',
      props: { ecommerceStorefront: undefined, errors: {} },
      url: '/about',
    });

    await userEvent.click(await screen.findByRole('button', { name: 'Add to cart: Linen shirt' }));

    expect(visit).toHaveBeenCalledWith(
      '/shop/cart/add',
      expect.objectContaining({ method: 'post', data: { product_id: 1 } }),
    );
    expect(visit.mock.calls[0]![1]).not.toHaveProperty('only');
    await screen.findByRole('region', { name: 'Featured, refreshed' });
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('the Recently Viewed block', () => {
  it("shows its props, then the shopper's row as it is now from the route", async () => {
    const RECENT = 'artisanpack-commerce/recently-viewed';
    const row = blockProps[RECENT];
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ ...row, title: 'Viewed lately', products: row.products.slice(0, 1) }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    );

    renderWithPage(
      <StorefrontBlock
        presentation={{
          ...presentation(RECENT),
          attributes: { limit: 6, columns: 3, heading: 'Viewed lately' },
        }}
      />,
      { props: { product: { id: 7 } } },
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Recently viewed' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Viewed lately' }),
    ).toBeInTheDocument();

    const url = new URL(String(fetch.mock.calls[0]![0]), 'http://localhost');

    expect(url.pathname).toMatch(/\/recently-viewed$/);
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      product: '7',
      limit: '6',
      columns: '3',
      heading: 'Viewed lately',
    });
  });

  it('keeps its props when the route has nothing to give', async () => {
    const RECENT = 'artisanpack-commerce/recently-viewed';
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 500 }));

    renderWithPage(<StorefrontBlock presentation={presentation(RECENT)} />);

    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(screen.getByRole('heading', { level: 2, name: 'Recently viewed' })).toBeInTheDocument();
  });
});
