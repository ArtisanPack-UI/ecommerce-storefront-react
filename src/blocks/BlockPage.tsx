/**
 * Gives a commerce block's components a page whose props include the
 * block's own.
 *
 * @since 1.0.0
 */

import { useMemo, type ReactElement, type ReactNode } from 'react';

import { StorefrontPageContext } from '../internal/pageContext';
import { useStorefrontPage } from '../useStorefront';

/**
 * Props for {@link BlockPage}.
 *
 * @since 1.0.0
 */
export interface BlockPageProps {
  /** Props laid over the current page's (a Single Product block's product page props). */
  props: Record<string, unknown>;
  children: ReactNode;
}

/**
 * Lays `props` over the current page's props for the children, so the
 * product page's sections (reviews, related products) read a Single Product
 * block's props as they read the product page's.
 *
 * @since 1.0.0
 *
 * @param props - The props to lay over the page's, and the children.
 * @returns The children, inside the page.
 */
export function BlockPage({ props, children }: BlockPageProps): ReactElement {
  const page = useStorefrontPage();
  const value = useMemo(() => ({ ...page, props: { ...page.props, ...props } }), [page, props]);

  return <StorefrontPageContext.Provider value={value}>{children}</StorefrontPageContext.Provider>;
}
