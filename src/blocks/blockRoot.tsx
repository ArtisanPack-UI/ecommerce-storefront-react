/**
 * The page commerce blocks read where no storefront page is in effect.
 *
 * Storefront pages share the `ecommerceStorefront` prop, which the block
 * components read (the locale, the storefront's routes, the cart's URL). A
 * block can also sit on a page the storefront didn't render: a CMS page
 * drawn by visual-editor's renderer, or an island hydrated in a Blade page,
 * outside Inertia. There the block gets stand-in shared props built from
 * {@link configureStorefrontBlocks} and the document.
 *
 * @since 1.0.0
 */

import type { EcommerceStorefrontSharedProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { useMemo, type ReactElement, type ReactNode } from 'react';

import { StorefrontPageContext, type StorefrontPageSnapshot } from '../internal/pageContext';

/**
 * Settings for commerce blocks drawn outside the storefront's pages.
 *
 * @since 1.0.0
 */
export interface StorefrontBlockSettings {
  /**
   * The storefront's home URL (the catalog, `/shop` by default), which the
   * blocks build the storefront's routes from: the `blocks.props` route, the
   * cart and quick add. Storefront pages send it themselves.
   */
  storefrontUrl?: string | null;
  /** The `blocks.props` route's URL, when it isn't `{storefrontUrl}/blocks/props`. */
  propsUrl?: string | null;
  /** The locale, when the document's `lang` isn't it (`pt_BR`). */
  locale?: string;
}

let settings: StorefrontBlockSettings = {};

/**
 * Sets how commerce blocks reach the storefront from pages it didn't render.
 *
 * @since 1.0.0
 *
 * @param next - The settings; omitted keys keep their values.
 */
export function configureStorefrontBlocks(next: StorefrontBlockSettings): void {
  settings = { ...settings, ...next };
}

/**
 * The current block settings.
 *
 * @since 1.0.0
 *
 * @returns The settings.
 */
export function storefrontBlockSettings(): StorefrontBlockSettings {
  return settings;
}

/**
 * Forgets the block settings (tests).
 *
 * @since 1.0.0
 */
export function resetStorefrontBlockSettings(): void {
  settings = {};
}

/**
 * Stand-in `ecommerceStorefront` props for a page the storefront didn't
 * render: the locale and direction from the document, and the storefront's
 * routes from {@link configureStorefrontBlocks}. Nothing in it is the
 * shopper's (an empty cart count, no account), so the blocks only read
 * their own props for that.
 *
 * @since 1.0.0
 *
 * @returns The shared props.
 */
export function fallbackSharedProps(): EcommerceStorefrontSharedProps {
  const element = 'undefined' === typeof document ? null : document.documentElement;
  const base = settings.storefrontUrl?.replace(/\/$/, '') ?? null;
  const name = 'undefined' === typeof document ? '' : document.title;

  return {
    locale: settings.locale ?? (element?.lang || 'en').replace('-', '_'),
    direction: 'rtl' === element?.dir ? 'rtl' : 'ltr',
    routes: {
      storefront: { namePrefix: 'artisanpack.ecommerce.storefront.', base },
      account: { namePrefix: 'artisanpack.ecommerce.account.', base: null },
    },
    toasts: [],
    seo: {
      title: null,
      description: null,
      canonical: null,
      robots: null,
      image: null,
      type: 'website',
      siteName: name,
      openGraph: false,
      schemas: [],
    },
    store: { name, mark: '', url: base ?? '/', tagline: null },
    navigation: [],
    footer: [],
    headerActions: [],
    account: null,
    auth: { login: null, register: null, logout: null, profile: null, password: null },
    search: { url: null === base ? null : `${base}/search`, shortcut: false },
    cart: { url: null === base ? null : `${base}/cart`, count: 0 },
  } as unknown as EcommerceStorefrontSharedProps;
}

/**
 * Props for {@link StorefrontBlockRoot}.
 *
 * @since 1.0.0
 */
export interface StorefrontBlockRootProps {
  /**
   * The page the block sits on. Leave it out on a page Inertia renders
   * (the block reads Inertia's page); give it in a React root of its own.
   */
  page?: StorefrontPageSnapshot | null;
  children: ReactNode;
}

/**
 * Gives a block the page it sits on, with stand-in shared props when that
 * page has no `ecommerceStorefront` prop.
 *
 * @since 1.0.0
 *
 * @param props - The page, and the block.
 * @returns The block, inside the page.
 */
export function StorefrontBlockRoot({ page, children }: StorefrontBlockRootProps): ReactElement {
  const value = useMemo((): StorefrontPageSnapshot => {
    const current = page ?? {
      component: '',
      props: {},
      url: 'undefined' === typeof window ? '/' : window.location.href,
    };

    return {
      ...current,
      props: {
        errors: {},
        ...current.props,
        ecommerceStorefront: current.props.ecommerceStorefront ?? fallbackSharedProps(),
      },
    };
  }, [page]);

  return <StorefrontPageContext.Provider value={value}>{children}</StorefrontPageContext.Provider>;
}
