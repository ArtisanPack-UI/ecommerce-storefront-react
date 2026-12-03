import { addAction, removeAllActions } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { ReactStorefrontRegistries } from '../src';

afterEach(() => {
  removeAllActions(HOOKS.register);
  vi.resetModules();
});

describe('built-in registrations', () => {
  // Pages load on demand: when the first page isn't the product page, its
  // chunk (and its built-ins) arrives after ap.ecommerceStorefront.register.
  it('are all in place when the register hook fires, and a removal sticks', async () => {
    vi.resetModules();
    const { withStorefrontPage } = await import('../src/page');
    let simpleForm: unknown;

    addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
      simpleForm = registries.productForms.get('simple')?.component;
      registries.productSections.unregister('reviews');
    });

    const Page = withStorefrontPage('EcommerceStorefront/Catalog/Index', () => <p>Catalog</p>);

    render(<Page />);

    expect(simpleForm).toBeDefined();

    // The product page's chunk loads later and registers its built-ins.
    const { registerProductBuiltIns } = await import('../src/product/builtIns');
    const { getRegistries } = await import('../src/registries');

    registerProductBuiltIns();

    expect(getRegistries().productSections.has('reviews')).toBe(false);
    expect(getRegistries().cartSections.has('related-products')).toBe(true);
    expect(getRegistries().headerActions.has('cart')).toBe(true);
  });
});
