/**
 * `ec-catalog`: a product listing with filters, sorting and paging.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/catalog/index`. From
 * 1024px the filters sit in a sidebar beside the results; below that a
 * "Filters (2)" button opens them in a start-side drawer. The results: the
 * toolbar (the live results count, "Sort by" and "Per page"), the active
 * filter chips with "Clear all", the product cards and the pagination.
 * While a filter, sort or page loads, skeleton cards stand in for the cards
 * and the results are `aria-busy`. With no products: the search's own
 * empty state, the no-match card ("Clear filters") or the empty catalog.
 *
 * Every change is an Inertia visit to the listing URL the server's state
 * gives, back on page 1. Filters wait 300ms for more changes, as Livewire's
 * `wire:model.live.debounce.300ms` does; the controls show the shopper's
 * choices meanwhile. Removing a chip or using "Clear all" takes the control
 * out of the page, so focus moves on to the chip now in its place (else the
 * one before it), to "Show N products" in the drawer, or to the results
 * count, but only when it fell to the page.
 *
 * The search page reuses it with `resultsLabel`, `emptyState` and
 * `browseUrl`.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type StorefrontCatalogListing,
  type StorefrontFilterGroup,
  type StorefrontListingState,
  type StorefrontProductCard,
  type StorefrontSearchEmptyState,
} from '@artisanpack-ui/ecommerce-storefront-core';
import {
  Button,
  Card,
  Drawer,
  Icon,
  Link,
  Pagination,
  Select,
  Skeleton,
} from '@artisanpack-ui/react';
import { useEffect, useRef, useState, type ReactElement } from 'react';

import { useStorefrontRouter } from '../internal/storefrontRouter';
import { EmptyState } from '../components/EmptyState';
import { ProductCard } from '../components/ProductCard';
import { CatalogFilters } from './CatalogFilters';
import { listingUrl, withChoice, withOption, withPrice, withToggle } from './listingState';
import { useQuickAdd } from './useQuickAdd';

/**
 * Props for {@link CatalogListing}.
 *
 * @since 1.0.0
 */
export interface CatalogListingProps {
  listing: StorefrontCatalogListing;
  /** The live results count; the product count by default. */
  resultsLabel?: string;
  /** The search's empty state, in place of the catalog's own. */
  emptyState?: StorefrontSearchEmptyState | null;
  /** "Browse all products", for the search's empty states. */
  browseUrl?: string | null;
  /** How long filters wait for more changes, in ms. Default 300. */
  debounce?: number;
  /** Shows the loading state (skeleton cards, `aria-busy`) regardless of visits. */
  loading?: boolean;
}

/** Where focus goes after a change that removes its own control. */
type FocusAfter = 'count' | 'apply' | number | null;

/**
 * Compares two states by their URL.
 *
 * @param a - One state.
 * @param b - The other.
 * @returns True when they make the same URL.
 */
function sameState(a: StorefrontListingState, b: StorefrontListingState): boolean {
  return listingUrl('', a) === listingUrl('', b);
}

/**
 * A product listing.
 *
 * @since 1.0.0
 *
 * @param props - The listing and the search's overrides.
 * @returns The section.
 */
export function CatalogListing({
  listing,
  resultsLabel,
  emptyState = null,
  browseUrl = null,
  debounce = 300,
  loading = false,
}: CatalogListingProps): ReactElement {
  const [draft, setDraft] = useState<StorefrontListingState>(listing.state);
  const [given, setGiven] = useState<StorefrontListingState>(listing.state);
  const [busy, setBusy] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const busyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focusAfter = useRef<FocusAfter>(null);
  const root = useRef<HTMLElement>(null);
  const filtersButton = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLElement>(null);
  // The design-system Drawer names its panel itself (its `id` prop is
  // replaced), so the Filters button's aria-controls reads the real id.
  const [drawerId, setDrawerId] = useState<string | undefined>(undefined);
  const quickAdd = useQuickAdd(listing.addToCartUrl);
  const visits = useStorefrontRouter();

  // The latest draft, for changes that run later than the render they were
  // made in (the price range's debounce): building on a stale draft would
  // drop a choice made in between.
  const latestDraft = useRef(draft);

  // A new listing from the server replaces the shopper's pending choices.
  if (!sameState(given, listing.state)) {
    setGiven(listing.state);
    setDraft(listing.state);
  }

  useEffect(() => {
    latestDraft.current = draft;
  }, [draft]);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(busyTimer.current);
    },
    [],
  );

  useEffect(() => {
    setDrawerId(drawer.current?.id || undefined);
  }, [drawerOpen]);

  // After a change that took its own control away, move focus on.
  useEffect(() => {
    const target = focusAfter.current;

    if (null === target || null === root.current) {
      return;
    }

    focusAfter.current = null;

    if (null !== document.activeElement && document.body !== document.activeElement) {
      return;
    }

    const chips = Array.from(root.current.querySelectorAll<HTMLElement>('[data-active-filter]'));
    let next: HTMLElement | null = null;

    if ('apply' === target) {
      next = document.querySelector<HTMLElement>('[data-filters-apply]');
    } else if ('number' === typeof target && chips.length > 0) {
      next = chips[Math.min(target, chips.length - 1)] ?? null;
    }

    (next ?? root.current.querySelector<HTMLElement>('[data-results-count]'))?.focus();
  }, [listing]);

  const visit = (url: string, focus: FocusAfter = null): void => {
    clearTimeout(timer.current);
    focusAfter.current = focus;
    visits.get(
      url,
      {},
      {
        preserveState: true,
        preserveScroll: true,
        onStart: () => {
          clearTimeout(busyTimer.current);
          busyTimer.current = setTimeout(() => setBusy(true), 200);
        },
        onFinish: () => {
          clearTimeout(busyTimer.current);
          setBusy(false);
        },
      },
    );
  };

  const change = (next: StorefrontListingState): void => {
    latestDraft.current = next;
    setDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => visit(listingUrl(listing.urls.base, next)), debounce);
  };

  const filters = {
    onChoice: (group: StorefrontFilterGroup, value: string) =>
      change(withChoice(latestDraft.current, group, value)),
    onOption: (group: StorefrontFilterGroup, value: string, checked: boolean) =>
      change(withOption(latestDraft.current, group, value, checked)),
    onToggle: (group: StorefrontFilterGroup, on: boolean) =>
      change(withToggle(latestDraft.current, group, on)),
    // The price range already waits for the shopper to stop.
    onPrice: (_group: StorefrontFilterGroup, value: { from: number | null; to: number | null }) => {
      const next = withPrice(latestDraft.current, value.from, value.to, listing.currency);

      latestDraft.current = next;
      setDraft(next);
      visit(listingUrl(listing.urls.base, next));
    },
  };

  const clearFilters = (focus: FocusAfter): void => visit(listing.urls.clear, focus);

  const hasFilters = listing.groups.length > 0;
  const activeCount = listing.activeFilters.length;
  const total = listing.total;
  const products = listing.products;
  const headingLevel = null !== listing.heading ? 3 : 2;
  const label =
    resultsLabel ?? trans_choice(':count product|:count products', total, { count: total });

  const card = (product: StorefrontProductCard): ReactElement => (
    <ProductCard
      card={{ ...product, headingLevel }}
      onQuickAdd={quickAdd.add}
      quickAddPending={quickAdd.pending === product.id}
    />
  );

  const filterGroups = (idPrefix: string): ReactElement => (
    <CatalogFilters groups={listing.groups} state={draft} idPrefix={idPrefix} {...filters} />
  );

  return (
    <section
      ref={root}
      className="ec-catalog"
      data-ecommerce-catalog=""
      aria-labelledby={null !== listing.heading ? 'ecommerce-catalog-heading' : undefined}
      aria-label={null === listing.heading ? __('Products') : undefined}
    >
      {null !== listing.heading ? (
        <h2 id="ecommerce-catalog-heading" className="ec-catalog__title">
          {listing.heading}
        </h2>
      ) : null}

      <div className="ec-catalog__layout" data-with-filters={hasFilters ? '' : undefined}>
        {hasFilters ? (
          <section
            className="ec-catalog__sidebar"
            aria-labelledby="ecommerce-catalog-filters-heading"
            data-filters-sidebar=""
          >
            <div className="ec-catalog__sidebar-header">
              <h2 id="ecommerce-catalog-filters-heading" className="ec-catalog__sidebar-title">
                {__('Filters')}
              </h2>

              {0 !== activeCount ? (
                <Link
                  href={listing.urls.clear}
                  onClick={(event) => {
                    event.preventDefault();
                    clearFilters('count');
                  }}
                  data-sidebar-clear-filters=""
                >
                  {__('Clear all')}
                </Link>
              ) : null}
            </div>

            {filterGroups('ecommerce-filters-sidebar')}
          </section>
        ) : null}

        <div className="ec-catalog__main">
          <div className="ec-catalog__toolbar">
            <p
              className="ec-catalog__count"
              role="status"
              aria-live="polite"
              aria-atomic="true"
              tabIndex={-1}
              data-results-count=""
            >
              {label}
            </p>

            <div className="ec-catalog__controls">
              {hasFilters ? (
                <div className="ec-catalog__filters-button">
                  <Button
                    ref={filtersButton}
                    variant="outline"
                    color="neutral"
                    size="sm"
                    leadingIcon="sliders-horizontal"
                    aria-haspopup="dialog"
                    aria-controls={drawerId}
                    onClick={() => setDrawerOpen(true)}
                    data-filters-open=""
                  >
                    {0 === activeCount
                      ? __('Filters')
                      : __('Filters (:count)', { count: activeCount })}
                  </Button>
                </div>
              ) : null}

              {total > 0 ? (
                <>
                  <Select
                    placeholder=""
                    id="ecommerce-catalog-sort"
                    label={__('Sort by')}
                    options={listing.sorts}
                    value={listing.sort}
                    onValueChange={(value) =>
                      visit(listingUrl(listing.urls.base, { ...draft, sort: String(value) }))
                    }
                    size="sm"
                    className="ec-catalog__select ec-catalog__sort"
                  />

                  <Select
                    placeholder=""
                    id="ecommerce-catalog-per-page"
                    label={__('Per page')}
                    options={listing.perPageValues.map((value) => ({
                      value: String(value),
                      label: String(value),
                    }))}
                    value={String(listing.perPage)}
                    onValueChange={(value) =>
                      visit(
                        listingUrl(listing.urls.base, {
                          ...draft,
                          per_page: Number.parseInt(String(value), 10),
                        }),
                      )
                    }
                    size="sm"
                    className="ec-catalog__select ec-catalog__per-page"
                  />
                </>
              ) : null}
            </div>
          </div>

          {0 !== activeCount ? (
            <div
              className="ec-catalog__chips"
              role="group"
              aria-label={__('Active filters')}
              data-active-filters=""
            >
              {listing.activeFilters.map((filter, index) => (
                <button
                  key={`${filter.group}-${filter.value ?? ''}`}
                  type="button"
                  className="ec-chip"
                  data-variant="filter"
                  aria-label={__('Remove filter: :filter', { filter: filter.label })}
                  onClick={() => visit(filter.removeUrl, index)}
                  data-active-filter={filter.group}
                >
                  <span>{filter.label}</span>
                  <Icon name="x" className="ec-chip__icon" aria-hidden="true" />
                </button>
              ))}

              <Button
                variant="ghost"
                color="neutral"
                size="sm"
                onClick={() => clearFilters('count')}
                data-clear-filters=""
              >
                {__('Clear all')}
              </Button>
            </div>
          ) : null}

          {0 === products.length ? (
            null !== emptyState ? (
              <EmptyState
                icon={emptyState.icon}
                title={emptyState.title}
                description={emptyState.description}
                card
                data-empty-reason={emptyState.key}
              >
                {emptyState.tips.length > 0 ? (
                  <ul className="ec-catalog__tips" data-search-tips="">
                    {emptyState.tips.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                ) : null}

                {listing.filtered ? (
                  <Button color="primary" onClick={() => clearFilters('count')}>
                    {__('Clear filters')}
                  </Button>
                ) : null}

                {('no-results' === emptyState.key || 'unavailable' === emptyState.key) &&
                null !== browseUrl ? (
                  <Button variant="outline" color="neutral" href={browseUrl} data-search-browse="">
                    {__('Browse all products')}
                  </Button>
                ) : null}
              </EmptyState>
            ) : listing.filtered ? (
              <EmptyState
                icon="funnel"
                title={__('No products match your filters')}
                description={__('Try removing a filter or two.')}
                card
                data-empty-reason="no-match"
              >
                <Button
                  color="primary"
                  onClick={() => clearFilters('count')}
                  data-empty-clear-filters=""
                >
                  {__('Clear filters')}
                </Button>
              </EmptyState>
            ) : (
              <EmptyState
                icon="shopping-bag"
                title={__('No products to show')}
                description={__('There are no products here yet. Check back soon.')}
                card
                data-empty-reason="empty"
              />
            )
          ) : (
            <>
              <div
                className="ec-catalog__results"
                aria-busy={busy || loading ? 'true' : undefined}
                data-catalog-results=""
              >
                <ul
                  role="list"
                  className="ec-catalog__grid"
                  data-wide={hasFilters ? undefined : ''}
                  data-catalog-grid=""
                >
                  {products.map((product) => (
                    <li key={product.id} className="ec-catalog__item">
                      {card(product)}
                    </li>
                  ))}
                </ul>

                <ul
                  role="list"
                  className="ec-catalog__grid ec-catalog__skeleton"
                  data-wide={hasFilters ? undefined : ''}
                  aria-hidden="true"
                  data-skeleton="card"
                  data-catalog-skeleton=""
                >
                  {Array.from({ length: Math.min(6, products.length) }, (_, index) => (
                    <li key={index} className="ec-catalog__item">
                      <Card
                        className="ec-skeleton-card"
                        media={<Skeleton className="ec-skeleton-card__media" />}
                      >
                        <Skeleton
                          shape="text"
                          className="ec-skeleton-card__line"
                          data-length="medium"
                        />
                        <Skeleton
                          shape="text"
                          className="ec-skeleton-card__line"
                          data-length="long"
                        />
                        <Skeleton
                          shape="text"
                          className="ec-skeleton-card__line"
                          data-length="short"
                        />
                        <Skeleton className="ec-skeleton-card__button" />
                      </Card>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="ec-catalog__pagination">
                <Pagination
                  page={listing.pagination.currentPage}
                  pageCount={listing.pagination.lastPage}
                  total={listing.pagination.total}
                  perPage={listing.pagination.perPage}
                  summary
                  summaryLabel={__('Showing {from} to {to} of {total} results')}
                  onPageChange={(page) =>
                    visit(
                      listingUrl(listing.urls.base, {
                        ...listing.state,
                        ...(page > 1 ? { page } : {}),
                      }),
                    )
                  }
                />
              </div>
            </>
          )}
        </div>
      </div>

      {hasFilters ? (
        <Drawer
          ref={drawer}
          side="start"
          id="ecommerce-catalog-filters-drawer"
          size="sm"
          title={__('Filters')}
          description={
            0 === activeCount
              ? undefined
              : trans_choice(':count applied|:count applied', activeCount, { count: activeCount })
          }
          closeLabel={__('Close filters')}
          open={drawerOpen}
          onOpenChange={(open) => {
            setDrawerOpen(open);

            if (!open) {
              filtersButton.current?.focus();
            }
          }}
          footer={
            <>
              {0 !== activeCount ? (
                <Button
                  variant="ghost"
                  color="neutral"
                  onClick={() => clearFilters('apply')}
                  data-drawer-clear-filters=""
                >
                  {__('Clear all')}
                </Button>
              ) : null}

              <Button
                color="primary"
                onClick={() => {
                  setDrawerOpen(false);
                  filtersButton.current?.focus();
                }}
                data-filters-apply=""
              >
                {trans_choice('Show :count product|Show :count products', total, { count: total })}
              </Button>
            </>
          }
          data-filters-drawer=""
        >
          {filterGroups('ecommerce-filters-drawer')}
        </Drawer>
      ) : null}
    </section>
  );
}
