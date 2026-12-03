import { addAction, addFilter, removeAllActions, removeAllFilters } from '@artisanpack-ui/hooks-js';
import {
  EcommerceStorefrontPageNotFoundError,
  HOOKS,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  PAGES,
  createEcommerceStorefrontResolver,
  filterPageProps,
  getRegistries,
  resolveEcommerceStorefrontPage,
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

  it('renders the catalog page', async () => {
    const Page = await resolveEcommerceStorefrontPage('EcommerceStorefront/Catalog/Index');

    render(<Page />);

    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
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
    const Page = await resolve('EcommerceStorefront/Account/Profile');

    render(<Page />);

    expect(fallback).toHaveBeenCalledWith('EcommerceStorefront/Account/Profile');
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
    const layout = (page: unknown) => page;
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
