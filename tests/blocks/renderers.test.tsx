import { screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SHOP, presentation, productShow, productTemplate } from '../../fixtures';
import {
  BLOCK_ATTRIBUTES_MAX_BYTES,
  BLOCK_CLIENT_ID_ATTRIBUTE,
  StorefrontBlockRenderer,
  blockPropsEndpoint,
  blockPropsUrl,
  configureStorefrontBlocks,
  fetchBlockPresentation,
  publicBlockAttributes,
  registerStorefrontBlockRenderers,
  resetStorefrontBlockSettings,
  setStorefrontTemplateRenderer,
  storefrontTemplateTree,
  withStorefrontPage,
} from '../../src';
import type { StorefrontTemplateBlock } from '@artisanpack-ui/ecommerce-storefront-core';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.unstubAllGlobals();
  resetStorefrontBlockSettings();
  setStorefrontTemplateRenderer(null);
});

/** A fetch answering the blocks.props route with `body`. */
function answer(body: unknown, status = 200) {
  return vi.fn(
    async (_url: string, _init?: RequestInit) => new Response(JSON.stringify(body), { status }),
  );
}

/** A stand-in for visual-editor's BlockTree: draws each block's renderer by name. */
function Tree({ tree }: { tree: StorefrontTemplateBlock[] }): ReactElement {
  return (
    <>
      {tree.map((block, index) =>
        block.name.startsWith('artisanpack-commerce/') ? (
          <StorefrontBlockRenderer
            key={index}
            name={block.name}
            attributes={block.attributes ?? {}}
          />
        ) : (
          <div key={index} data-core-block={block.name}>
            <Tree tree={block.innerBlocks ?? []} />
          </div>
        ),
      )}
    </>
  );
}

describe('blocks.props URLs', () => {
  it('builds the route URL with the public attributes and the page product', () => {
    const url = blockPropsUrl(
      `${SHOP}/blocks/props`,
      'artisanpack-commerce/product-price',
      { productId: 0, _ecClientId: 'ec-block-1', _veVisScope: 've-1' },
      42,
    );
    const parsed = new URL(url!);

    expect(parsed.pathname).toBe('/shop/blocks/props');
    expect(parsed.searchParams.get('name')).toBe('artisanpack-commerce/product-price');
    expect(parsed.searchParams.get('attributes')).toBe('{"productId":0}');
    expect(parsed.searchParams.get('product')).toBe('42');
  });

  it('gives up without an endpoint or with oversized attributes', () => {
    expect(blockPropsUrl(null, 'artisanpack-commerce/product-grid', {})).toBeNull();
    expect(
      blockPropsUrl('/shop/blocks/props', 'artisanpack-commerce/product-grid', {
        heading: 'x'.repeat(BLOCK_ATTRIBUTES_MAX_BYTES),
      }),
    ).toBeNull();
    expect(
      new URL(blockPropsUrl('/shop/blocks/props?x=1', 'a', {}, 0)!, 'https://shop.test').search,
    ).toBe('?x=1&name=a&attributes=%7B%7D');
  });

  it('takes the endpoint from the settings, else the storefront URL', () => {
    expect(blockPropsEndpoint(`${SHOP}/`)).toBe(`${SHOP}/blocks/props`);
    expect(blockPropsEndpoint(null)).toBeNull();

    configureStorefrontBlocks({ storefrontUrl: '/store' });
    expect(blockPropsEndpoint(undefined)).toBe('/store/blocks/props');

    configureStorefrontBlocks({ propsUrl: '/api/commerce-blocks' });
    expect(blockPropsEndpoint(SHOP)).toBe('/api/commerce-blocks');
  });

  it('drops private attributes', () => {
    expect(publicBlockAttributes({ limit: 4, _ecClientId: 'x' })).toEqual({ limit: 4 });
  });
});

describe('fetchBlockPresentation', () => {
  it('reads the block from the answer', async () => {
    const block = presentation('artisanpack-commerce/product-price');
    const fetch = answer({ block });

    vi.stubGlobal('fetch', fetch);

    await expect(fetchBlockPresentation('/shop/blocks/props?name=x')).resolves.toEqual(block);
    expect(fetch).toHaveBeenCalledWith(
      '/shop/blocks/props?name=x',
      expect.objectContaining({ credentials: 'same-origin' }),
    );
  });

  it('answers null for a block with nothing to show', async () => {
    vi.stubGlobal('fetch', answer({ block: null }));

    await expect(fetchBlockPresentation('/shop/blocks/props')).resolves.toBeNull();
  });

  it('rejects failures, odd answers and other origins', async () => {
    vi.stubGlobal('fetch', answer({}, 404));
    await expect(fetchBlockPresentation('/shop/blocks/props')).rejects.toThrow('404');

    vi.stubGlobal('fetch', answer({ nope: true }));
    await expect(fetchBlockPresentation('/shop/blocks/props')).rejects.toThrow();

    await expect(fetchBlockPresentation('https://evil.test/blocks/props')).rejects.toThrow(
      'same origin',
    );
  });
});

describe('StorefrontBlockRenderer', () => {
  it("draws a template block from the page's blockProps, and nothing for a null entry", () => {
    const fetch = vi.fn();

    vi.stubGlobal('fetch', fetch);
    renderWithPage(<Tree tree={storefrontTemplateTree(productTemplate.blocks)} />, {
      props: { ecommerceStorefrontTemplate: productTemplate },
    });

    expect(document.querySelector('[data-commerce-block="product-grid"]')).not.toBeNull();
    expect(document.querySelector('[data-product-grid="featured"]')).not.toBeNull();
    expect(document.querySelector('[data-commerce-block="recently-viewed"]')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('fetches a block outside the template, busy while it loads', async () => {
    const fetch = answer({ block: presentation('artisanpack-commerce/product-price') });

    // The demo store's URLs are on another origin than jsdom's.
    configureStorefrontBlocks({ propsUrl: '/shop/blocks/props' });
    vi.stubGlobal('fetch', fetch);
    renderWithPage(
      <StorefrontBlockRenderer name="artisanpack-commerce/product-price" attributes={{}} />,
      { props: productShow() as unknown as Record<string, unknown> },
    );

    expect(document.querySelector('[data-commerce-block="product-price"]')).toHaveAttribute(
      'aria-busy',
      'true',
    );

    await waitFor(() => expect(document.querySelector('[data-product-price]')).not.toBeNull());

    const url = new URL(String(fetch.mock.calls[0]![0]), window.location.href);

    expect(url.pathname).toBe('/shop/blocks/props');
    expect(url.searchParams.get('product')).toBe('7');
  });

  it('draws nothing when the props fail to load', async () => {
    const fetch = answer({}, 500);

    configureStorefrontBlocks({ propsUrl: '/shop/blocks/props' });
    vi.stubGlobal('fetch', fetch);
    const { container } = renderWithPage(
      <StorefrontBlockRenderer name="artisanpack-commerce/product-price" attributes={{}} />,
    );

    await waitFor(() => expect(container).toBeEmptyDOMElement());
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('gives a block on a page without storefront props stand-ins', async () => {
    configureStorefrontBlocks({ storefrontUrl: '/shop' });
    const fetch = answer({ block: presentation('artisanpack-commerce/related-products') });

    vi.stubGlobal('fetch', fetch);
    renderWithPage(
      <StorefrontBlockRenderer name="artisanpack-commerce/related-products" attributes={{}} />,
      { props: { ecommerceStorefront: undefined } },
    );

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 2, name: 'Related products' }),
      ).toBeInTheDocument(),
    );
    expect(String(fetch.mock.calls[0]![0])).toMatch(/^\/shop\/blocks\/props\?/);
  });

  it('registers a renderer for every block', () => {
    const register = vi.fn();

    registerStorefrontBlockRenderers(register);

    expect(register).toHaveBeenCalledTimes(12);
    expect(register).toHaveBeenCalledWith(
      'artisanpack-commerce/checkout-steps',
      StorefrontBlockRenderer,
    );

    register.mockClear();
    registerStorefrontBlockRenderers(register, ['artisanpack-commerce/product-grid']);
    expect(register).toHaveBeenCalledTimes(1);
  });
});

describe('templated pages', () => {
  it('stamps commerce blocks with their clientId', () => {
    const tree = storefrontTemplateTree(productTemplate.blocks);
    const grid = tree[0]!.innerBlocks![1]!;

    expect(grid.attributes).toEqual({
      source: 'featured',
      [BLOCK_CLIENT_ID_ATTRIBUTE]: 'ec-block-1',
    });
    expect(tree[0]!.innerBlocks![0]!.attributes).toEqual({ content: 'Featured' });
  });

  it("draws the template in place of the page's content once a renderer is set", () => {
    const Page = withStorefrontPage('EcommerceStorefront/Test', () => <p data-own-content="" />);
    const page = { props: { ecommerceStorefrontTemplate: productTemplate } };
    const { rerenderWithPage } = renderWithPage(<Page />, page);

    expect(document.querySelector('[data-own-content]')).not.toBeNull();

    setStorefrontTemplateRenderer((tree) => <Tree tree={tree} />);
    rerenderWithPage(<Page key="again" />, page);

    expect(document.querySelector('[data-own-content]')).toBeNull();
    expect(document.querySelector('[data-storefront-template="single-product"]')).not.toBeNull();
    expect(document.querySelector('[data-core-block="core/group"]')).not.toBeNull();
    expect(document.querySelector('[data-product-grid="featured"]')).not.toBeNull();
  });

  it("draws the page's own content without a template", () => {
    setStorefrontTemplateRenderer((tree) => <Tree tree={tree} />);
    const Page = withStorefrontPage('EcommerceStorefront/Test', () => <p data-own-content="" />);

    renderWithPage(<Page />, { props: { ecommerceStorefrontTemplate: null } });

    expect(document.querySelector('[data-own-content]')).not.toBeNull();
  });
});
