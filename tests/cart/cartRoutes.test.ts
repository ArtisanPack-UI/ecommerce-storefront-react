import { afterEach, describe, expect, it, vi } from 'vitest';

import { cartActionUrl, postJson } from '../../src';

afterEach(() => {
  vi.restoreAllMocks();
  document.head.innerHTML = '';
  document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
});

describe('cartActionUrl', () => {
  it('builds a root-relative route under the cart page', () => {
    expect(cartActionUrl('https://shop.test/shop/cart', 'lines/4')).toBe('/shop/cart/lines/4');
    expect(cartActionUrl('/react/shop/cart/', 'undo')).toBe('/react/shop/cart/undo');
  });
});

describe('postJson', () => {
  it('posts JSON with the CSRF token from the meta tag and reads the answer', async () => {
    document.head.innerHTML = '<meta name="csrf-token" content="token-1">';
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('{"rates":[]}', { status: 200 }));

    await expect(postJson('/shop/cart/shipping-rates', { country: 'US' })).resolves.toEqual({
      status: 200,
      body: { rates: [] },
    });

    const init = fetch.mock.calls[0]![1]!;

    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"country":"US"}');
    expect(init.headers).toMatchObject({ 'X-CSRF-TOKEN': 'token-1', Accept: 'application/json' });
  });

  it('falls back to the XSRF cookie, and copes with a non-JSON answer or a failed request', async () => {
    document.cookie = 'XSRF-TOKEN=abc%3D';
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('oops', { status: 500 }))
      .mockRejectedValueOnce(new Error('offline'));

    await expect(postJson('/x', {})).resolves.toEqual({ status: 500, body: null });
    expect(fetch.mock.calls[0]![1]!.headers).toMatchObject({ 'X-XSRF-TOKEN': 'abc=' });
    await expect(postJson('/x', {})).resolves.toEqual({ status: 0, body: null });
  });
});
