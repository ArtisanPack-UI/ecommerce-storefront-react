/**
 * The header search: a search form that goes to the search page.
 *
 * #3 replaces this with the full port of ecommerce-storefront-livewire's
 * `Search/HeaderSearch` (live suggestions, the "/" shortcut). It already
 * draws the same form and combobox input, so the layout doesn't change.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Input } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { useStorefront } from '../useStorefront';

/**
 * Props for {@link HeaderSearch}.
 *
 * @since 1.0.0
 */
export interface HeaderSearchProps {
  /** The input's id. Default `ecommerce-header-search`. */
  inputId?: string;
}

/**
 * The header search.
 *
 * @since 1.0.0
 *
 * @param props - The input id.
 * @returns The search.
 */
export function HeaderSearch({
  inputId = 'ecommerce-header-search',
}: HeaderSearchProps): ReactElement {
  const { search } = useStorefront();

  return (
    <div className="ec-search" data-header-search="">
      <form method="GET" action={search.url ?? undefined} role="search" data-header-search-form="">
        <Input
          id={inputId}
          type="search"
          name="q"
          placeholder={__('Search products')}
          aria-label={__('Search products')}
          leadingIcon="search"
          autoComplete="off"
          enterKeyHint="search"
          className="ec-search__field"
        />
      </form>
    </div>
  );
}
