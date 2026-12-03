/**
 * The storefront's breadcrumbs: the design-system Breadcrumbs with plain
 * links, as Livewire's `navigate="false"`.
 *
 * @since 1.0.0
 */

import { __, type StorefrontBreadcrumb } from '@artisanpack-ui/ecommerce-storefront-core';
import { Breadcrumbs } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

/**
 * Props for {@link StorefrontBreadcrumbs}.
 *
 * @since 1.0.0
 */
export interface StorefrontBreadcrumbsProps {
  /** The trail; the current page's has no URL. */
  items: StorefrontBreadcrumb[];
}

/**
 * Breadcrumbs.
 *
 * @since 1.0.0
 *
 * @param props - The trail.
 * @returns The breadcrumbs.
 */
export function StorefrontBreadcrumbs({ items }: StorefrontBreadcrumbsProps): ReactElement {
  return (
    <Breadcrumbs
      items={items.map((item) => ({ label: item.label, href: item.url ?? undefined }))}
      label={__('Breadcrumb')}
    />
  );
}
