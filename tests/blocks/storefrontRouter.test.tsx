/**
 * The router a commerce block uses on a page the storefront didn't render,
 * and its host's refetches.
 */
import { act, render, screen } from '@testing-library/react';
import { useContext, useEffect, type ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { presentation } from '../../fixtures';
import {
  StorefrontBlockRoot,
  configureStorefrontBlocks,
  resetStorefrontBlockSettings,
  useStorefrontPage,
} from '../../src';
import { StorefrontBlockHost } from '../../src/blocks/blockHost';
import {
  StorefrontBlockHostContext,
  type StorefrontBlockHost as BlockHost,
} from '../../src/internal/pageContext';
import { useStorefrontRouter, type StorefrontRouter } from '../../src/internal/storefrontRouter';

const GRID = 'artisanpack-commerce/product-grid';

let blockRouter: StorefrontRouter | null = null;
let host: BlockHost | null = null;

/** Hands the test the block's router and host, and shows the page's errors. */
function Probe(): ReactElement {
  const current = useStorefrontRouter();
  const currentHost = useContext(StorefrontBlockHostContext);

  useEffect(() => {
    blockRouter = current;
    host = currentHost;
  });

  return <pre data-testid="errors">{JSON.stringify(useStorefrontPage().props.errors)}</pre>;
}

/**
 * Renders the probe in a hosted block.
 *
 * @param inertia - Whether Inertia drew the page.
 * @param onPresentation - Takes the block's props fetched again.
 */
function renderHosted(
  inertia: boolean,
  onPresentation: (value: unknown) => void = () => undefined,
): void {
  render(
    <StorefrontBlockRoot page={null}>
      <StorefrontBlockHost
        name={GRID}
        attributes={{}}
        inertia={inertia}
        onPresentation={onPresentation}
      >
        <Probe />
      </StorefrontBlockHost>
    </StorefrontBlockRoot>,
  );
}

/** A `blocks.props` answer with a heading. */
function blockAnswer(heading: string): Response {
  return new Response(
    JSON.stringify({
      block: presentation(GRID, { attributes: { heading } }),
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

beforeEach(() => {
  configureStorefrontBlocks({ storefrontUrl: '/shop' });
});

afterEach(() => {
  blockRouter = null;
  host = null;
  resetStorefrontBlockSettings();
  vi.restoreAllMocks();
});

describe('a block on a CMS page Inertia draws', () => {
  it('shows the validation errors its Inertia write got back', () => {
    const onError = vi.fn();

    vi.spyOn(router, 'visit').mockImplementation(((
      _url: string,
      options: { onError: (errors: Record<string, string>) => void },
    ) => {
      options.onError({ code: 'That code has expired.' });
    }) as never);

    renderHosted(true);

    act(() => {
      blockRouter!.post('/shop/cart/coupon', { code: 'OLD10' }, { errorBag: 'coupon', onError });
    });

    expect(onError).toHaveBeenCalledWith({ code: 'That code has expired.' });
    expect(JSON.parse(screen.getByTestId('errors').textContent!)).toMatchObject({
      coupon: { code: 'That code has expired.' },
    });
  });
});

describe('a block outside Inertia', () => {
  it("doesn't report an error when only the refetch after a write fails", async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
      String(input).startsWith('/shop/blocks/props')
        ? new Response(null, { status: 500 })
        : new Response(null, { status: 200 }),
    );

    const onSuccess = vi.fn();
    const onError = vi.fn();
    const onFinish = vi.fn();

    renderHosted(false);

    await act(async () => {
      blockRouter!.post('/shop/cart/add', { product_id: 1 }, { onSuccess, onError, onFinish });
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(onSuccess).toHaveBeenCalledOnce();
    expect(onError).not.toHaveBeenCalled();
    expect(onFinish).toHaveBeenCalledOnce();
  });

  it('refuses a write to another site, and still finishes', () => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    const onError = vi.fn();
    const onFinish = vi.fn();

    renderHosted(false);

    act(() => {
      blockRouter!.post('https://elsewhere.test/cart/add', {}, { onError, onFinish });
    });

    expect(fetch).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith({});
    expect(onFinish).toHaveBeenCalledOnce();
  });
});

describe('the block host', () => {
  it("drops an older refetch's answer that arrives after a newer one", async () => {
    let answerFirst: (response: Response) => void = () => undefined;

    vi.spyOn(globalThis, 'fetch')
      .mockImplementationOnce(
        (_input, init) =>
          new Promise<Response>((resolve, reject) => {
            answerFirst = resolve;
            init?.signal?.addEventListener('abort', () =>
              reject(new DOMException('Aborted', 'AbortError')),
            );
          }),
      )
      .mockImplementationOnce(async () => blockAnswer('Newer'));

    const onPresentation = vi.fn();

    renderHosted(false, onPresentation);

    let older: Promise<boolean> = Promise.resolve(true);
    let newer = false;

    await act(async () => {
      older = host!.refresh('/shop?page=2');
      newer = await host!.refresh('/shop?page=3');
      answerFirst(blockAnswer('Older'));
      await older;
    });

    await expect(older).resolves.toBe(false);
    expect(newer).toBe(true);

    expect(onPresentation).toHaveBeenCalledOnce();
    expect(onPresentation.mock.calls[0]![0]).toMatchObject({ attributes: { heading: 'Newer' } });
  });
});
