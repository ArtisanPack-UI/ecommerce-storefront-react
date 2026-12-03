import { setTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import { afterEach, beforeEach, vi } from 'vitest';

import { resetSharedPropsArrival } from '../../src/layout/sharedPropsArrival';
import { resetRegistries } from '../../src/registries';
import { resetStorefrontToaster } from '../../src/toasts';

beforeEach(() => {
  setTranslations({}, 'en');
  resetRegistries();
  resetStorefrontToaster();
  resetSharedPropsArrival();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
