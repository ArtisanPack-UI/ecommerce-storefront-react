import '@testing-library/jest-dom/vitest';

import { setTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

import { resetRegistries } from '../src/registries';

beforeEach(() => {
  setTranslations({}, 'en');
  resetRegistries();
});

afterEach(() => {
  cleanup();
});
