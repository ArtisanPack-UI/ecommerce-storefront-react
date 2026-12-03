import { addAction, addFilter, removeAllActions, removeAllFilters } from '@artisanpack-ui/hooks-js';
import {
  EcommerceStorefrontPageNotFoundError,
  HOOKS,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  PAGES,
  STOREFRONT_ICONS,
  addBuiltInRegistration,
  registerStorefrontIcons,
  createEcommerceStorefrontResolver,
  filterPageProps,
  getRegistries,
  resolveEcommerceStorefrontPage,
  storefrontLayout,
  withStorefrontPage,
} from '../src';
import type { RegisteredComponent } from '../src';

afterEach(() => {
  removeAllActions(HOOKS.register);
  removeAllFilters(HOOKS.pageProps);
});

describe('resolveEcommerceStorefrontPage', () => {
  it('resolves every page this package draws', async () => {
    for (const path of Object.keys(PAGES)) {
      const page = await resolveEcommerceStorefrontPage(`EcommerceStorefront/${path}`);

      expect(typeof page).toBe('function');
    }
  });

  it('returns the same component for repeated visits to one page', async () => {
    const first = await resolveEcommerceStorefrontPage('EcommerceStorefront/Catalog/Index');
    const second = await resolveEcommerceStorefrontPage('EcommerceStorefront/Catalog/Index');

    expect(second).toBe(first);
  });

  it('gives the catalog page the storefront layout', async () => {
    const Page = await resolveEcommerceStorefrontPage('EcommerceStorefront/Catalog/Index');

    expect(Page.layout).toBe(storefrontLayout);
  });

  it('rejects an unknown page name', async () => {
    await expect(resolveEcommerceStorefrontPage('EcommerceStorefront/Nope')).rejects.toBeInstanceOf(
      EcommerceStorefrontPageNotFoundError,
    );
  });

  it('draws an unknown storefront page with the fallback', async () => {
    const Fallback = () => <p>fallback</p>;
    const fallback = vi.fn(() => Fallback);
    const resolve = createEcommerceStorefrontResolver({ fallback });
    const Page = await resolve('EcommerceStorefront/Wishlist/Index');

    render(<Page />);

    expect(fallback).toHaveBeenCalledWith('EcommerceStorefront/Wishlist/Index');
    expect(screen.getByText('fallback')).toBeInTheDocument();
  });
});

describe('withStorefrontPage', () => {
  it('fires the register action once, with the registries', () => {
    const register = vi.fn();
    addAction(HOOKS.register, register);
    const Page = withStorefrontPage('EcommerceStorefront/Test', () => <p>page</p>);

    const { rerender } = render(<Page />);
    rerender(<Page />);

    expect(register).toHaveBeenCalledTimes(1);
    expect(register).toHaveBeenCalledWith(getRegistries());
  });

  it('passes props through the pageProps filter', () => {
    addFilter(HOOKS.pageProps, (props: { heading: string }, name: string) => ({
      ...props,
      heading: `${props.heading} (${name})`,
    }));
    const Page = withStorefrontPage(
      'EcommerceStorefront/Test',
      ({ heading }: { heading: string }) => <h1>{heading}</h1>,
    );

    render(<Page heading="Shop" />);

    expect(screen.getByRole('heading')).toHaveTextContent('Shop (EcommerceStorefront/Test)');
  });

  it('keeps the page layout', () => {
    const layout = (page: ReactNode): ReactNode => page;
    const Page = Object.assign(() => <p>page</p>, { layout });

    expect(withStorefrontPage('EcommerceStorefront/Test', Page).layout).toBe(layout);
  });

  it('ignores a pageProps filter that returns something other than an object', () => {
    addFilter(HOOKS.pageProps, () => null);

    expect(filterPageProps({ heading: 'Shop' }, 'EcommerceStorefront/Test')).toEqual({
      heading: 'Shop',
    });
  });
});

describe('getRegistries', () => {
  it('lets a satellite register components', () => {
    const Form: RegisteredComponent = () => null;
    addAction(HOOKS.register, (registries: ReturnType<typeof getRegistries>) => {
      registries.productForms.register('subscription', Form);
    });

    expect(getRegistries().productForms.get('subscription')?.component).toBe(Form);
  });
});

describe('addBuiltInRegistration', () => {
  it('never replaces what a satellite registered once the registries exist', () => {
    const Satellite: RegisteredComponent = () => null;
    const Late: RegisteredComponent = () => null;
    const registries = getRegistries();

    registries.headerActions.register('cart', Satellite);
    addBuiltInRegistration((late) => {
      late.headerActions.register('cart', Late);
      late.headerActions.register('late-only', Late);
    });

    expect(registries.headerActions.get('cart')?.component).toBe(Satellite);
    expect(registries.headerActions.get('late-only')?.component).toBe(Late);
  });

  it('registers the header built-ins', () => {
    const keys = getRegistries()
      .headerActions.all()
      .map((entry) => entry.key);

    expect(keys).toEqual(expect.arrayContaining(['currency', 'account', 'cart']));
  });
});

describe('registerStorefrontIcons', () => {
  it('fills the icons the design system lacks and keeps a host icon', async () => {
    const icons = await import('@artisanpack-ui/behavior/icons');

    icons.registerIcons({ truck: '<path d="M1 1"/>' });
    registerStorefrontIcons();

    expect(icons.resolveIcon('shopping-bag')).toBe(STOREFRONT_ICONS['shopping-bag']);
    expect(icons.resolveIcon('truck')).toBe('<path d="M1 1"/>');
  });
});
