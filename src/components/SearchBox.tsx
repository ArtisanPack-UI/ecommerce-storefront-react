/**
 * `ec-search-box`: the header search, in its wrapper.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-search-box>`,
 * which wraps the `Search/HeaderSearch` component.
 *
 * @since 1.0.0
 */

import type { StorefrontSearchBoxProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { cx } from '../internal/classes';
import { HeaderSearch } from '../search/HeaderSearch';

/**
 * Props for {@link SearchBox}.
 *
 * @since 1.0.0
 */
export interface SearchBoxProps extends StorefrontSearchBoxProps {
  className?: string;
}

/**
 * The search box.
 *
 * @since 1.0.0
 *
 * @param props - The input id.
 * @returns The search box.
 */
export function SearchBox({
  inputId = 'ecommerce-header-search',
  className,
}: SearchBoxProps): ReactElement {
  return (
    <div className={cx('ec-search-box', className)} data-search-box="">
      <HeaderSearch inputId={inputId} />
    </div>
  );
}
