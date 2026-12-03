/**
 * The storefront's Inertia page resolver.
 *
 * @since 1.0.0
 */

import {
  EcommerceStorefrontPageNotFoundError,
  createPageResolver,
} from '@artisanpack-ui/ecommerce-storefront-core';

import { withStorefrontPage, type StorefrontPageComponent } from './page';
import { PAGES } from './pages';

/**
 * Options for {@link createEcommerceStorefrontResolver}.
 *
 * @since 1.0.0
 */
export interface EcommerceStorefrontResolverOptions {
  /**
   * Draws a storefront page name this package has no page for, instead of
   * rejecting. Useful while a host replaces or adds storefront pages.
   */
  fallback?: (name: string) => StorefrontPageComponent | Promise<StorefrontPageComponent>;
}

/**
 * Builds a page resolver.
 *
 * @since 1.0.0
 *
 * @param options - The resolver options.
 * @returns `(name) => Promise<page>`, rejecting with `EcommerceStorefrontPageNotFoundError` for an unknown name when there is no fallback.
 */
export function createEcommerceStorefrontResolver(
  options: EcommerceStorefrontResolverOptions = {},
): (name: string) => Promise<StorefrontPageComponent> {
  const resolve = createPageResolver(PAGES);
  const wrapped = new Map<string, StorefrontPageComponent>();

  return async (name: string): Promise<StorefrontPageComponent> => {
    const cached = wrapped.get(name);

    if (undefined !== cached) {
      return cached;
    }

    let page: StorefrontPageComponent;

    try {
      page = await resolve(name);
    } catch (error) {
      if (
        !(error instanceof EcommerceStorefrontPageNotFoundError) ||
        undefined === options.fallback
      ) {
        throw error;
      }

      page = await options.fallback(name);
    }

    const storefrontPage = withStorefrontPage(name, page);

    wrapped.set(name, storefrontPage);

    return storefrontPage;
  };
}

/**
 * Resolves an `EcommerceStorefront/…` page name to its page component.
 *
 * Hand it to `createInertiaApp({ resolve })`. Unknown names reject with
 * `EcommerceStorefrontPageNotFoundError`.
 *
 * @since 1.0.0
 */
export const resolveEcommerceStorefrontPage = createEcommerceStorefrontResolver();
