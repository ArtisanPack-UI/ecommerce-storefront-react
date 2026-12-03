/**
 * Listing URLs and filter state.
 *
 * The server sends a listing's normalised query-string `state` (defaults
 * left out) and its `urls.base`. Changing the sort, the page size or a
 * filter starts over at page 1, so these helpers build the next URL from
 * the state without `page`, as ecommerce-storefront-inertia's
 * `CatalogListing::url()` does (PHP's `http_build_query()`).
 *
 * @since 1.0.0
 */

import type {
  StorefrontFilterGroup,
  StorefrontListingState,
} from '@artisanpack-ui/ecommerce-storefront-core';

/**
 * A listing's state, plus the page.
 *
 * @since 1.0.0
 */
export type ListingQuery = StorefrontListingState & { page?: number };

/**
 * Appends one value, or each value of an array or object, as PHP's
 * `http_build_query()` does (`attr[colour][0]=blue`).
 *
 * @param pairs - The pairs so far.
 * @param key - The key.
 * @param value - The value.
 */
function append(pairs: string[], key: string, value: unknown): void {
  if (null === value || undefined === value) {
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => append(pairs, `${key}[${index}]`, item));

    return;
  }

  if ('object' === typeof value) {
    for (const [child, item] of Object.entries(value as Record<string, unknown>)) {
      append(pairs, `${key}[${child}]`, item);
    }

    return;
  }

  pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
}

/**
 * The query string for a state.
 *
 * @since 1.0.0
 *
 * @param query - The state.
 * @returns The query string, without `?`.
 */
export function buildQuery(query: ListingQuery): string {
  const pairs: string[] = [];

  for (const [key, value] of Object.entries(query)) {
    append(pairs, key, value);
  }

  return pairs.join('&');
}

/**
 * A listing URL.
 *
 * @since 1.0.0
 *
 * @param base - The page's URL without a query string.
 * @param query - The state.
 * @returns The URL.
 */
export function listingUrl(base: string, query: ListingQuery): string {
  const search = buildQuery(query);

  return '' === search ? base : `${base}?${search}`;
}

/**
 * The value a single-choice filter group has in the state.
 *
 * @since 1.0.0
 *
 * @param state - The state.
 * @param group - The group.
 * @returns The chosen value; `''` (or `'0'` for the rating) for "All".
 */
export function choiceValue(state: StorefrontListingState, group: StorefrontFilterGroup): string {
  switch (group.type) {
    case 'category':
      return state.category ?? '';
    case 'tag':
      return state.tag ?? '';
    case 'rating':
      return String(state.rating ?? 0);
    default:
      return '';
  }
}

/**
 * The values a multi-choice filter group has in the state.
 *
 * @since 1.0.0
 *
 * @param state - The state.
 * @param group - The group.
 * @returns The chosen values.
 */
export function optionValues(
  state: StorefrontListingState,
  group: StorefrontFilterGroup,
): string[] {
  if ('attribute' === group.type) {
    return state.attr?.[group.attribute ?? group.key.replace(/^attr\./, '')] ?? [];
  }

  if ('custom-options' === group.type) {
    const value = state.f?.[group.key];

    return Array.isArray(value) ? value : [];
  }

  return [];
}

/**
 * Whether a toggle filter group is on in the state.
 *
 * @since 1.0.0
 *
 * @param state - The state.
 * @param group - The group.
 * @returns True when on.
 */
export function toggleValue(state: StorefrontListingState, group: StorefrontFilterGroup): boolean {
  if ('toggle' === group.type) {
    return '1' === (state as Record<string, unknown>)[group.key];
  }

  if ('custom-toggle' === group.type) {
    return '1' === state.f?.[group.key];
  }

  return false;
}

/**
 * Drops empty nested maps so the URL leaves them out.
 *
 * @param state - The state.
 * @returns The tidied state.
 */
function tidy(state: StorefrontListingState): StorefrontListingState {
  const next = { ...state };

  if (undefined !== next.attr && 0 === Object.keys(next.attr).length) {
    delete next.attr;
  }

  if (undefined !== next.f && 0 === Object.keys(next.f).length) {
    delete next.f;
  }

  return next;
}

/**
 * The state with a single-choice group set (`''` or `'0'` clears it).
 *
 * @since 1.0.0
 *
 * @param state - The state.
 * @param group - The group.
 * @param value - The chosen value.
 * @returns The new state.
 */
export function withChoice(
  state: StorefrontListingState,
  group: StorefrontFilterGroup,
  value: string,
): StorefrontListingState {
  const next: StorefrontListingState = { ...state };

  if ('category' === group.type || 'tag' === group.type) {
    if ('' === value) {
      delete next[group.type];
    } else {
      next[group.type] = value;
    }
  } else if ('rating' === group.type) {
    const stars = Number.parseInt(value, 10);

    if (Number.isFinite(stars) && stars > 0) {
      next.rating = stars;
    } else {
      delete next.rating;
    }
  }

  return next;
}

/**
 * The state with one option of a multi-choice group turned on or off.
 *
 * @since 1.0.0
 *
 * @param state - The state.
 * @param group - The group.
 * @param value - The option.
 * @param checked - Whether it is now on.
 * @returns The new state.
 */
export function withOption(
  state: StorefrontListingState,
  group: StorefrontFilterGroup,
  value: string,
  checked: boolean,
): StorefrontListingState {
  const current = optionValues(state, group).filter((item) => item !== value);
  const values = checked ? [...current, value] : current;

  if ('attribute' === group.type) {
    const key = group.attribute ?? group.key.replace(/^attr\./, '');
    const attr = { ...(state.attr ?? {}) };

    if (0 === values.length) {
      delete attr[key];
    } else {
      attr[key] = values;
    }

    return tidy({ ...state, attr });
  }

  if ('custom-options' === group.type) {
    const f = { ...(state.f ?? {}) };

    if (0 === values.length) {
      delete f[group.key];
    } else {
      f[group.key] = values;
    }

    return tidy({ ...state, f });
  }

  return state;
}

/**
 * The state with a toggle group turned on or off.
 *
 * @since 1.0.0
 *
 * @param state - The state.
 * @param group - The group.
 * @param on - Whether it is now on.
 * @returns The new state.
 */
export function withToggle(
  state: StorefrontListingState,
  group: StorefrontFilterGroup,
  on: boolean,
): StorefrontListingState {
  if ('toggle' === group.type) {
    const next = { ...state } as Record<string, unknown>;

    if (on) {
      next[group.key] = '1';
    } else {
      delete next[group.key];
    }

    return next as StorefrontListingState;
  }

  if ('custom-toggle' === group.type) {
    const f = { ...(state.f ?? {}) };

    if (on) {
      f[group.key] = '1';
    } else {
      delete f[group.key];
    }

    return tidy({ ...state, f });
  }

  return state;
}

/**
 * The state with the price bounds set (minor units; null leaves an end open).
 *
 * @since 1.0.0
 *
 * @param state - The state.
 * @param from - The lowest price, or null.
 * @param to - The highest price, or null.
 * @param currency - The listing's currency.
 * @returns The new state.
 */
export function withPrice(
  state: StorefrontListingState,
  from: number | null,
  to: number | null,
  currency: string,
): StorefrontListingState {
  const next: StorefrontListingState = { ...state };

  delete next.price_min;
  delete next.price_max;
  delete next.price_currency;

  if (null !== from) {
    next.price_min = from;
  }

  if (null !== to) {
    next.price_max = to;
  }

  if (null !== from || null !== to) {
    next.price_currency = currency;
  }

  return next;
}
