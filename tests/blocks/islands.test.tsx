import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { blockProps, pageProps, presentation } from '../../fixtures';
import {
  BLOCK_ISLAND_HYDRATED,
  configureStorefrontBlocks,
  fallbackSharedProps,
  hydrateStorefrontBlocks,
  readBlockIsland,
  resetStorefrontBlockSettings,
} from '../../src';

/** Escapes a value for an HTML attribute, as Blade's `{{ }}` does. */
function attribute(value: unknown): string {
  return JSON.stringify(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

/** The island markup ecommerce-storefront-inertia's `blocks/island` view prints. */
function island(
  name: string,
  props: unknown,
  { interactive = false, sample = false, attrs = {} as Record<string, unknown> } = {},
): string {
  const slug = name.replace('artisanpack-commerce/', '');

  return `<div class="ec-commerce-block ec-commerce-block--${slug}" data-commerce-block="${slug}" data-ec-block="${name}" data-ec-block-attributes="${attribute(attrs)}" data-ec-block-props="${attribute(props)}"${interactive ? ' data-ec-block-interactive' : ''}>${
    sample
      ? '<div class="ec-block-notice ec-block-notice--sample" data-commerce-sample><p class="ec-block-notice__title"><span>Sample product</span></p></div>'
      : ''
  }<div class="ec-commerce-block__fallback" data-ec-block-fallback><h2 class="ec-commerce-block__heading">Fallback</h2></div></div>`;
}

let dispose: (() => void) | null = null;

afterEach(() => {
  act(() => dispose?.());
  dispose = null;
  document.body.innerHTML = '';
  document.documentElement.lang = '';
  document.documentElement.dir = '';
  resetStorefrontBlockSettings();
  vi.restoreAllMocks();
});

/** The fixture page props, with the storefront on this test's origin. */
function onThisSite(): ReturnType<typeof pageProps> {
  const props = pageProps();
  const shared = props.ecommerceStorefront;

  return {
    ...props,
    ecommerceStorefront: {
      ...shared,
      routes: { ...shared.routes, storefront: { ...shared.routes.storefront, base: '/shop' } },
    },
  };
}

/** A `blocks.props` answer for a block. */
function answer(name: string, overrides: Record<string, unknown> = {}): Response {
  return new Response(
    JSON.stringify({
      block: { ...presentation(name as 'artisanpack-commerce/product-grid'), ...overrides },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

/** Answers `blocks.props` from the fixtures, for the `name` and `attributes` in the query. */
function answerFromFixtures(overrides: Record<string, unknown> = {}) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const query = new URL(String(input), 'http://localhost').searchParams;

    return answer(query.get('name') ?? '', {
      attributes: JSON.parse(query.get('attributes') ?? '{}'),
      ...overrides,
    });
  });
}

/** Lets the islands' requests answer and mount. */
async function settle(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe('readBlockIsland', () => {
  it('reads the name, attributes and interactive flag, and not the props', () => {
    document.body.innerHTML = island(
      'artisanpack-commerce/product-grid',
      blockProps['artisanpack-commerce/product-grid'],
      {
        interactive: true,
        sample: true,
        attrs: { source: 'featured' },
      },
    );

    expect(readBlockIsland(document.querySelector('[data-ec-block]')!)).toEqual({
      name: 'artisanpack-commerce/product-grid',
      attributes: { source: 'featured' },
      interactive: true,
    });
  });

  it('skips unknown and malformed names, and reads broken attributes as none', () => {
    document.body.innerHTML =
      island('artisanpack-commerce/gift-card', {}) +
      island('other/product-grid', {}) +
      '<div data-ec-block="artisanpack-commerce/product-grid/../x"></div>';

    for (const element of document.querySelectorAll<HTMLElement>('[data-ec-block]')) {
      expect(readBlockIsland(element)).toBeNull();
    }

    document.body.innerHTML =
      '<div data-ec-block="artisanpack-commerce/product-grid" data-ec-block-attributes="{nope"></div>';

    expect(readBlockIsland(document.querySelector('[data-ec-block]')!)).toMatchObject({
      attributes: {},
    });
  });
});

describe('hydrateStorefrontBlocks', () => {
  beforeEach(() => {
    configureStorefrontBlocks({ storefrontUrl: '/shop' });
  });

  it("fetches each island's props from the server, then replaces its fallback", async () => {
    const fetch = answerFromFixtures();

    document.body.innerHTML =
      island('artisanpack-commerce/product-grid', blockProps['artisanpack-commerce/product-grid'], {
        interactive: true,
        attrs: { source: 'featured' },
      }) +
      island(
        'artisanpack-commerce/product-price',
        blockProps['artisanpack-commerce/product-price'],
      );

    act(() => {
      dispose = hydrateStorefrontBlocks(document, {
        page: { component: 'Home', url: '/', props: { ...onThisSite(), product: { id: 7 } } },
      });
    });

    // The fallback shows until the props arrive.
    expect(document.querySelectorAll('[data-ec-block-fallback]')).toHaveLength(2);

    await settle();

    expect(document.querySelector('[data-ec-block-fallback]')).toBeNull();
    expect(
      document.querySelector(
        '[data-ec-block="artisanpack-commerce/product-grid"] [data-product-grid="featured"]',
      ),
    ).not.toBeNull();
    expect(
      document.querySelector(
        '[data-ec-block="artisanpack-commerce/product-price"] [data-product-price]',
      ),
    ).not.toBeNull();
    expect(document.querySelectorAll(`[${BLOCK_ISLAND_HYDRATED}]`)).toHaveLength(2);

    const url = new URL(String(fetch.mock.calls[0]![0]), 'http://localhost');

    expect(url.pathname).toBe('/shop/blocks/props');
    expect(url.searchParams.get('name')).toBe('artisanpack-commerce/product-grid');
    expect(JSON.parse(url.searchParams.get('attributes')!)).toEqual({ source: 'featured' });
    expect(url.searchParams.get('product')).toBe('7');
  });

  it("never draws the props printed in an island's markup", async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      answer('artisanpack-commerce/single-product'),
    );

    const forged = {
      ...blockProps['artisanpack-commerce/single-product'],
      description: '<img src="x" onerror="window.__forged = true" data-forged>',
    };

    document.body.innerHTML = island('artisanpack-commerce/single-product', forged, {
      interactive: true,
    });

    act(() => {
      dispose = hydrateStorefrontBlocks();
    });
    await settle();

    const element = document.querySelector<HTMLElement>('[data-ec-block]')!;

    expect(document.querySelector('[data-forged]')).toBeNull();
    expect(element.innerHTML).not.toContain('onerror');
    expect(element).toHaveTextContent('Linen shirt');
    expect(document.querySelector('[data-ec-block-fallback]')).toBeNull();
  });

  it('keeps the fallback when the request fails, has nothing to show or answers another block', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ block: null }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(answer('artisanpack-commerce/product-price'));

    document.body.innerHTML =
      island('artisanpack-commerce/product-grid', {}) +
      island('artisanpack-commerce/category-grid', {}) +
      island('artisanpack-commerce/related-products', {});

    act(() => {
      dispose = hydrateStorefrontBlocks();
    });
    await settle();

    expect(fetch).toHaveBeenCalledTimes(3);
    expect(document.querySelectorAll('[data-ec-block-fallback]')).toHaveLength(3);
  });

  it("keeps the fallback when the storefront's URL isn't known", () => {
    resetStorefrontBlockSettings();

    const fetch = vi.spyOn(globalThis, 'fetch');

    document.body.innerHTML = island('artisanpack-commerce/product-grid', {});

    act(() => {
      dispose = hydrateStorefrontBlocks();
    });

    expect(fetch).not.toHaveBeenCalled();
    expect(document.querySelector('[data-ec-block-fallback]')).not.toBeNull();
    expect(document.querySelector(`[${BLOCK_ISLAND_HYDRATED}]`)).toBeNull();
  });

  it('draws its own sample notice in place of the server one', async () => {
    answerFromFixtures({ sample: true });

    document.body.innerHTML = island(
      'artisanpack-commerce/product-price',
      blockProps['artisanpack-commerce/product-price'],
      { sample: true },
    );

    act(() => {
      dispose = hydrateStorefrontBlocks();
    });
    await settle();

    const notices = document.querySelectorAll('[data-commerce-sample]');

    expect(notices).toHaveLength(1);
    expect(notices[0]).toHaveTextContent('Showing the newest product as a sample.');
  });

  it('hydrates each island once, and only interactive ones when asked', async () => {
    const fetch = answerFromFixtures();

    document.body.innerHTML =
      island(
        'artisanpack-commerce/product-price',
        blockProps['artisanpack-commerce/product-price'],
      ) +
      island(
        'artisanpack-commerce/related-products',
        blockProps['artisanpack-commerce/related-products'],
        {
          interactive: true,
        },
      );

    act(() => {
      dispose = hydrateStorefrontBlocks(document, { interactiveOnly: true });
    });
    await settle();

    expect(
      document.querySelector(
        '[data-ec-block="artisanpack-commerce/product-price"] [data-ec-block-fallback]',
      ),
    ).not.toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Related products' })).toBeInTheDocument();

    let again: () => void = () => undefined;

    act(() => {
      again = hydrateStorefrontBlocks(document, { interactiveOnly: true });
    });
    await settle();

    expect(screen.getAllByRole('heading', { level: 2, name: 'Related products' })).toHaveLength(1);
    expect(fetch).toHaveBeenCalledTimes(1);
    act(() => again());
  });

  it('leaves unknown islands alone and unmounts what it hydrated', async () => {
    answerFromFixtures();

    document.body.innerHTML =
      island('artisanpack-commerce/gift-card', {}) +
      island(
        'artisanpack-commerce/product-price',
        blockProps['artisanpack-commerce/product-price'],
      );

    act(() => {
      dispose = hydrateStorefrontBlocks(document.body);
    });
    await settle();

    expect(
      document.querySelector(
        '[data-ec-block="artisanpack-commerce/gift-card"] [data-ec-block-fallback]',
      ),
    ).not.toBeNull();

    act(() => dispose?.());
    dispose = null;

    const price = document.querySelector('[data-ec-block="artisanpack-commerce/product-price"]');

    expect(price).toBeEmptyDOMElement();
    expect(price).not.toHaveAttribute(BLOCK_ISLAND_HYDRATED);
  });

  it('stops pending requests when disposed', () => {
    let signal: AbortSignal | undefined;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_input, init) => {
      signal = init?.signal ?? undefined;

      return new Promise<Response>(() => undefined);
    });

    document.body.innerHTML = island('artisanpack-commerce/product-price', {});

    act(() => {
      dispose = hydrateStorefrontBlocks();
    });
    act(() => dispose?.());
    dispose = null;

    expect(signal?.aborted).toBe(true);
    expect(document.querySelector('[data-ec-block-fallback]')).not.toBeNull();
    expect(document.querySelector(`[${BLOCK_ISLAND_HYDRATED}]`)).toBeNull();
  });
});

describe('fallbackSharedProps', () => {
  it('reads the locale and direction from the document and the routes from the settings', () => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    configureStorefrontBlocks({ storefrontUrl: '/shop/' });

    const shared = fallbackSharedProps();

    expect(shared.locale).toBe('ar');
    expect(shared.direction).toBe('rtl');
    expect(shared.routes.storefront.base).toBe('/shop');
    expect(shared.cart.url).toBe('/shop/cart');
    expect(shared.search.url).toBe('/shop/search');
  });

  it('has no storefront routes until told, and takes a set locale', () => {
    configureStorefrontBlocks({ locale: 'pt_BR' });

    const shared = fallbackSharedProps();

    expect(shared.locale).toBe('pt_BR');
    expect(shared.direction).toBe('ltr');
    expect(shared.routes.storefront.base).toBeNull();
    expect(shared.cart.url).toBeNull();
  });
});
