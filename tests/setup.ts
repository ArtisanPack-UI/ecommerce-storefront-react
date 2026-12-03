import '@testing-library/jest-dom/vitest';

import { setTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

import { registerStorefrontIcons } from '../src/icons';
import { resetSharedPropsArrival } from '../src/layout/sharedPropsArrival';
import { resetRegistries } from '../src/registries';

registerStorefrontIcons();
import { resetStorefrontToaster } from '../src/toasts';

// jsdom has no matchMedia; the toaster and theme toggle read it.
if ('function' !== typeof window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: '(min-width: 48rem)' === query,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// jsdom has no ResizeObserver; the overlays' positioning reads it.
if ('undefined' === typeof globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof ResizeObserver;
}

beforeEach(() => {
  setTranslations({}, 'en');
  resetRegistries();
  resetStorefrontToaster();
  resetSharedPropsArrival();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
