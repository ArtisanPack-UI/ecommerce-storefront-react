import { afterEach, describe, expect, it, vi } from 'vitest';

import { cartActionUrl, postJson, requestJson } from '../../src';
import { isSameOrigin } from '../../src/internal/sameOrigin';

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

  it('prefers the XSRF cookie over a stale meta tag, and copes with a non-JSON answer or a failed request', async () => {
    document.head.innerHTML = '<meta name="csrf-token" content="stale">';
    document.cookie = 'XSRF-TOKEN=abc%3D';
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('oops', { status: 500 }))
      .mockRejectedValueOnce(new Error('offline'));

    await expect(postJson('/x', {})).resolves.toEqual({ status: 500, body: null });
    expect(fetch.mock.calls[0]![1]!.headers).toMatchObject({ 'X-XSRF-TOKEN': 'abc=' });
    expect(fetch.mock.calls[0]![1]!.headers).not.toHaveProperty('X-CSRF-TOKEN');
    await expect(postJson('/x', {})).resolves.toEqual({ status: 0, body: null });
  });

  // The CSRF token only goes to this site, whatever URL a prop or a
  // satellite hands the helpers.
  it('sends no CSRF token to another site', async () => {
    document.head.innerHTML = '<meta name="csrf-token" content="token-1">';
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () => new Response('{}', { status: 200 }));

    await postJson('https://elsewhere.test/collect', {});
    await requestJson('https://elsewhere.test/collect', {});
    await requestJson('/shop/recently-viewed');

    const headers = fetch.mock.calls.map((call) => call[1]!.headers as Record<string, string>);

    expect(headers[0]).not.toHaveProperty('X-CSRF-TOKEN');
    expect(headers[1]).not.toHaveProperty('X-CSRF-TOKEN');
    expect(headers[2]).toMatchObject({ 'X-CSRF-TOKEN': 'token-1' });
  });
});

describe('isSameOrigin', () => {
  it('tells this site from another, refusing backslashes and control characters', () => {
    expect(isSameOrigin('/shop/cart')).toBe(true);
    expect(isSameOrigin(`${window.location.origin}/shop`)).toBe(true);
    expect(isSameOrigin('//evil.test/x')).toBe(false);
    expect(isSameOrigin('https://evil.test/x')).toBe(false);
    expect(isSameOrigin('/\\evil.test/x')).toBe(false);
    expect(isSameOrigin('/\t/evil.test')).toBe(false);
  });
});
