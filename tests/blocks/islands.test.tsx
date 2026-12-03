import { act, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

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
});

describe('readBlockIsland', () => {
  it('reads the name, attributes, props and flags', () => {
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
      ...presentation('artisanpack-commerce/product-grid'),
      attributes: { source: 'featured' },
      interactive: true,
      sample: true,
    });
  });

  it('skips unknown blocks and broken props', () => {
    document.body.innerHTML =
      island('artisanpack-commerce/gift-card', {}) +
      '<div data-ec-block="artisanpack-commerce/product-grid" data-ec-block-props="{nope"></div>' +
      '<div data-ec-block="artisanpack-commerce/product-grid" data-ec-block-props="[1]"></div>';

    for (const element of document.querySelectorAll<HTMLElement>('[data-ec-block]')) {
      expect(readBlockIsland(element)).toBeNull();
    }
  });
});

describe('hydrateStorefrontBlocks', () => {
  it('replaces each fallback with its block', () => {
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
        page: { component: 'Home', url: '/', props: pageProps() },
      });
    });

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
  });

  it('draws its own sample notice in place of the server one', () => {
    document.body.innerHTML = island(
      'artisanpack-commerce/product-price',
      blockProps['artisanpack-commerce/product-price'],
      { sample: true },
    );

    act(() => {
      dispose = hydrateStorefrontBlocks();
    });

    const notices = document.querySelectorAll('[data-commerce-sample]');

    expect(notices).toHaveLength(1);
    expect(notices[0]).toHaveTextContent('Showing the newest product as a sample.');
  });

  it('hydrates each island once, and only interactive ones when asked', () => {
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

    expect(screen.getAllByRole('heading', { level: 2, name: 'Related products' })).toHaveLength(1);
    act(() => again());
  });

  it('leaves unknown islands alone and unmounts what it hydrated', () => {
    document.body.innerHTML =
      island('artisanpack-commerce/gift-card', {}) +
      island(
        'artisanpack-commerce/product-price',
        blockProps['artisanpack-commerce/product-price'],
      );

    act(() => {
      dispose = hydrateStorefrontBlocks(document.body);
    });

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
