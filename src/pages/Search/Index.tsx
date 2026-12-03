/**
 * `EcommerceStorefront/Search/Index`: the search page.
 *
 * Mirrors ecommerce-storefront-livewire's `Search/Index` with its title:
 * the breadcrumbs ("Shop › Search") and the title, "Results for “…”" when
 * there are results, else "Search". Then the term in a large search field
 * with a large "Search" button; the form works without JavaScript too (it
 * submits `q` to the search page). Typing searches 500ms after the last
 * key, as Livewire's `wire:model.live.debounce.500ms`. "Did you mean"
 * links follow, then the listing with the search's own results count and
 * empty states.
 *
 * @since 1.0.0
 */

import { __, type SearchIndexPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Input } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactElement } from 'react';

import { CatalogListing } from '../../catalog/CatalogListing';
import { listingUrl } from '../../catalog/listingState';
import { StorefrontBreadcrumbs } from '../../catalog/StorefrontBreadcrumbs';
import { storefrontLayout } from '../../layout/StorefrontLayout';
import { usePageErrors, useStorefront } from '../../useStorefront';

/** How long typing waits before searching, in ms. */
const TYPING_DELAY = 500;

/**
 * The search page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function SearchIndex({ listing }: SearchIndexPageProps): ReactElement {
  const { search } = useStorefront();
  const errors = usePageErrors();
  const [q, setQ] = useState(listing.term);
  const [given, setGiven] = useState(listing.term);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const searchUrl = search.url;
  const hasResults = listing.searched && listing.total > 0;
  const error = listing.error ?? errors.q ?? undefined;

  // A term from the server replaces the field, unless it is the one this
  // field sent (the shopper may have typed on meanwhile).
  if (given !== listing.term) {
    setGiven(listing.term);

    if (sent !== listing.term) {
      setQ(listing.term);
    }
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const searchFor = (term: string, immediate = false): void => {
    clearTimeout(timer.current);

    const go = (): void => {
      const trimmed = term.trim();
      const { q: _previous, ...state } = listing.state;

      setSent(trimmed);
      router.get(
        listingUrl(listing.urls.base, '' === trimmed ? state : { q: trimmed, ...state }),
        {},
        {
          preserveState: true,
          preserveScroll: true,
          onStart: () => setSubmitting(true),
          onFinish: () => setSubmitting(false),
        },
      );
    };

    if (immediate) {
      go();
    } else {
      timer.current = setTimeout(go, TYPING_DELAY);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    searchFor(q, true);
  };

  const [before = '', after = ''] = __('Did you mean: :suggestions?').split(':suggestions', 2);

  return (
    <div className="ec-page" data-search-page="">
      {null !== listing.browseUrl ? (
        <StorefrontBreadcrumbs
          items={[
            { label: __('Shop'), url: listing.browseUrl },
            { label: __('Search'), url: null },
          ]}
        />
      ) : null}

      <h1 className="ec-search-page__title" data-search-title="">
        {hasResults ? __('Results for “:term”', { term: listing.term }) : __('Search')}
      </h1>

      <form
        role="search"
        method="GET"
        action={searchUrl ?? undefined}
        onSubmit={submit}
        className="ec-search-page__form"
        data-search-form=""
      >
        <Input
          id="ecommerce-search-term"
          type="search"
          name="q"
          size="lg"
          label={__('Search products')}
          leadingIcon="search"
          value={q}
          onValueChange={(value) => {
            setQ(value);
            searchFor(value);
          }}
          autoComplete="off"
          enterKeyHint="search"
          error={error}
          className="ec-search-page__field"
        />
        <Button type="submit" color="neutral" size="lg" disabled={submitting} data-search-submit="">
          {__('Search')}
        </Button>
      </form>

      {listing.suggestions.length > 0 ? (
        <p className="ec-search-page__suggestions" data-search-suggestions="">
          {before}
          {listing.suggestions.map((suggestion, index) => (
            <Fragment key={suggestion.term}>
              <button
                type="button"
                className="apui-link"
                data-tone="primary"
                onClick={() => {
                  clearTimeout(timer.current);
                  setSent(null);
                  router.get(suggestion.url, {}, { preserveScroll: true });
                }}
                data-search-suggestion=""
              >
                {suggestion.term}
              </button>
              {index < listing.suggestions.length - 1 ? __(', ') : ''}
            </Fragment>
          ))}
          {after}
        </p>
      ) : null}

      <CatalogListing
        listing={listing}
        resultsLabel={listing.resultsLabel}
        emptyState={listing.emptyState}
        browseUrl={listing.browseUrl}
      />
    </div>
  );
}

SearchIndex.layout = storefrontLayout;
