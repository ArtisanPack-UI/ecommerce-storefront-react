// @vitest-environment jsdom
/**
 * A page the SSR server rendered hydrates in the browser without a
 * mismatch: every page story is rendered with no DOM, then hydrated with
 * `hydrateRoot()` through the real Inertia app, as the -inertia docs'
 * client entry does.
 */
import { loadPageTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import type { Page } from '@inertiajs/core';
import { App, createInertiaApp } from '@inertiajs/react';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { resolveEcommerceStorefrontPage } from '../../src';
import { pageStories } from './support';

const stories = pageStories();

/**
 * Renders a page as Inertia's SSR server does (`createInertiaApp`'s server
 * branch), with no window or document. `createInertiaApp` itself can't be
 * used here: Inertia decides it's on a server when its modules load, and
 * this file loads them with a DOM.
 */
async function serverHtml(page: Page): Promise<string> {
  const initialComponent = await resolveEcommerceStorefrontPage(page.component);

  vi.stubGlobal('window', undefined);
  vi.stubGlobal('document', undefined);

  try {
    loadPageTranslations(page);

    const html = renderToString(
      <App
        initialPage={page}
        initialComponent={initialComponent}
        resolveComponent={(name: string) => resolveEcommerceStorefrontPage(name)}
        onHeadUpdate={() => undefined}
      />,
    );
    const json = JSON.stringify(page).replace(/\//g, '\\/').replace(/</g, '\\u003c');

    return `<script data-page="app" type="application/json">${json}</script><div data-server-rendered="true" id="app">${html}</div>`;
  } finally {
    vi.unstubAllGlobals();
  }
}
let root: Root | null = null;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

  // jsdom has no matchMedia or ResizeObserver; the toaster and overlays read them.
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
  globalThis.ResizeObserver = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof ResizeObserver;
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
});

/**
 * Server-renders a page, then hydrates it, collecting the mismatches.
 *
 * @param page - The page.
 * @returns The server's markup, the recoverable errors and the hydration warnings.
 */
async function hydrate(
  page: Page,
): Promise<{ rendered: string; recoverable: unknown[]; warnings: unknown[][] }> {
  document.body.innerHTML = await serverHtml(page);

  const rendered = document.getElementById('app')?.innerHTML ?? '';
  const recoverable: unknown[] = [];
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

  await act(async () => {
    await createInertiaApp({
      resolve: (name: string) => resolveEcommerceStorefrontPage(name),
      setup: ({ el, App, props }) => {
        loadPageTranslations(page);
        root = hydrateRoot(el as HTMLElement, <App {...props} />, {
          onRecoverableError: (error) => recoverable.push(error),
        });
      },
      progress: false,
    });
  });

  return {
    rendered,
    recoverable,
    warnings: consoleError.mock.calls.filter((call) =>
      /hydrat|did not match/i.test(String(call[0])),
    ),
  };
}

describe('hydration', () => {
  it.each(stories)('hydrates %s without a mismatch', async (_story, page) => {
    const { rendered, recoverable, warnings } = await hydrate(page);

    expect(rendered).toContain('ecommerce-storefront-content');
    expect(recoverable).toEqual([]);
    expect(warnings).toEqual([]);
    expect(document.getElementById('ecommerce-storefront-content')).not.toBeNull();
  });

  it('hydrates for a shopper who saved the dark theme', async () => {
    // The design system's ThemeToggle reads the saved theme in an effect,
    // after hydration, so the server's markup (light) still matches.
    window.localStorage.setItem('apui-theme', 'dark');

    try {
      const { recoverable, warnings } = await hydrate(stories[0]![1]);

      expect(recoverable).toEqual([]);
      expect(warnings).toEqual([]);
      // The toggle took the saved theme once hydrated.
      expect(document.querySelector('[aria-label="Switch to light theme"]')).not.toBeNull();
    } finally {
      window.localStorage.removeItem('apui-theme');
    }
  });
});
