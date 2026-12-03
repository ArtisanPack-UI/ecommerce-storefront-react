/**
 * Wraps a storefront page for Inertia.
 *
 * The wrapper makes sure the client registries exist (firing
 * `ap.ecommerceStorefront.register` once) and passes the page's props
 * through the `ap.ecommerceStorefront.pageProps` filter before the page
 * renders. A page rendered through a visual-editor template draws the
 * template's block tree in place of its own content, once a template
 * renderer is set (`setStorefrontTemplateRenderer()`).
 *
 * @since 1.0.0
 */

import { applyFilters } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import { useMemo, type ComponentType, type ReactElement, type ReactNode } from 'react';

import { getStorefrontTemplateRenderer, StorefrontTemplateContent } from './blocks/templates';
import { registerBuiltIns } from './builtIns';
import { getRegistries } from './registries';
import { useStorefrontTemplate } from './useStorefront';

/**
 * A page component, with Inertia's optional persistent `layout`: a
 * function that wraps the page element (`storefrontLayout`,
 * `checkoutLayout`). Typed so a resolver returning these pages is accepted
 * by `createInertiaApp({ resolve })` in Inertia 2 and 3.
 *
 * @since 1.0.0
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type StorefrontPageComponent<TProps = any> = ComponentType<TProps> & {
  layout?: (page: ReactNode) => ReactNode;
};

/**
 * Applies the `pageProps` filter to a page's props.
 *
 * A filter that returns something other than an object is ignored, so a
 * broken callback can't blank the page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @param pageName - The page name, such as `EcommerceStorefront/Product/Show`.
 * @returns The filtered props.
 */
export function filterPageProps<TProps extends object>(props: TProps, pageName: string): TProps {
  const filtered: unknown = applyFilters(HOOKS.pageProps, props, pageName);

  return null !== filtered && 'object' === typeof filtered && !Array.isArray(filtered)
    ? (filtered as TProps)
    : props;
}

/**
 * Wraps a page so it registers the client components and filters its props.
 *
 * The wrapper keeps the page's `layout`, so a persistent layout still works.
 *
 * @since 1.0.0
 *
 * @param pageName - The page name the wrapper serves.
 * @param Page - The page component.
 * @returns The wrapped page.
 */
export function withStorefrontPage<TProps extends object>(
  pageName: string,
  Page: StorefrontPageComponent<TProps>,
): StorefrontPageComponent<TProps> {
  function StorefrontPage(props: TProps): ReactElement {
    registerBuiltIns();
    getRegistries();

    const filtered = useMemo(() => filterPageProps(props, pageName), [props]);
    const template = useStorefrontTemplate();
    const renderTemplate = getStorefrontTemplateRenderer();

    if (null !== template && null !== renderTemplate) {
      return <StorefrontTemplateContent template={template} render={renderTemplate} />;
    }

    return <Page {...filtered} />;
  }

  StorefrontPage.displayName = `StorefrontPage(${pageName})`;

  const wrapped = StorefrontPage as StorefrontPageComponent<TProps>;

  if (undefined !== Page.layout) {
    wrapped.layout = Page.layout;
  }

  return wrapped;
}
