/**
 * The header search box.
 *
 * Mirrors ecommerce-storefront-livewire's `Search/HeaderSearch`: an ARIA 1.2
 * combobox whose input owns a listbox of products, categories and "See all
 * N results". As the shopper types (300ms after the last key, from two
 * characters) it asks the `search.suggest` JSON route for suggestions. The
 * arrow keys move the highlight (`aria-activedescendant`, `aria-selected`
 * on the active option), Enter opens the highlighted option or submits the
 * form to the search page, Escape closes the popover, and a polite status
 * announces the suggestion count, or that searching is throttled or
 * unavailable. Pressing "/" outside a text field or widget focuses the box,
 * unless a modal is open; `search.shortcut` (the `search.keyboard_shortcut`
 * config key) turns the shortcut, its hint and `aria-keyshortcuts` off.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type StorefrontHeaderSearchResults,
  type StorefrontHighlightPart,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon, Input, Kbd } from '@artisanpack-ui/react';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';

import { Price } from '../components/Price';
import { useStorefront } from '../useStorefront';

/**
 * Props for {@link HeaderSearch}.
 *
 * @since 1.0.0
 */
export interface HeaderSearchProps {
  /** The input's id. Default `ecommerce-header-search`. */
  inputId?: string;
  /** How long typing waits before asking for suggestions, in ms. Default 300. */
  debounce?: number;
  /** The term to start with (stories, gates). */
  defaultQuery?: string;
  /** Suggestions to start with, as the JSON route answers (stories, gates). */
  defaultResults?: StorefrontHeaderSearchResults;
  /** Starts with the popover open (stories, gates). */
  defaultOpen?: boolean;
  /** Starts in the loading state (stories, gates). */
  defaultLoading?: boolean;
}

/** The shortest term the box looks up (Livewire's `HeaderSearch::MIN_LENGTH`). */
const MIN_LENGTH = 2;

/** Elements where "/" is typed, not a shortcut. */
const TYPING_TARGETS =
  'input, textarea, select, iframe, [contenteditable]:not([contenteditable=false]), [role=textbox], [role=searchbox], [role=combobox], [role=listbox], [role=grid], [role=menu], [role=slider], [role=spinbutton]';

/**
 * The suggestions route: the search page's URL plus `/suggest`
 * (`search.suggest` sits beside `search` in the storefront's routes).
 *
 * @since 1.0.0
 *
 * @param searchUrl - The search page's URL.
 * @returns The suggestions URL.
 */
export function suggestionsUrl(searchUrl: string): string {
  const [path = '', query] = searchUrl.split('?', 2);

  return `${path.replace(/\/+$/, '')}/suggest${undefined === query ? '' : `?${query}`}`;
}

/**
 * The idle answer, for terms too short to look up.
 *
 * @param term - The term.
 * @param searchUrl - The search page's URL.
 * @returns The idle results.
 */
function idle(term: string, searchUrl: string | null): StorefrontHeaderSearchResults {
  return {
    term,
    state: 'idle',
    error: null,
    products: [],
    categories: [],
    total: 0,
    searchUrl,
    allUrl: null,
  };
}

/**
 * A name with its match marked.
 *
 * @param parts - The name's parts.
 * @returns The marked name.
 */
function marked(parts: StorefrontHighlightPart[]): ReactNode {
  return parts.map((part, index) =>
    part.match ? (
      <mark key={index} className="ec-search__match">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}

/**
 * The header search box.
 *
 * @since 1.0.0
 *
 * @param props - The input id.
 * @returns The search box.
 */
export function HeaderSearch({
  inputId = 'ecommerce-header-search',
  debounce = 300,
  defaultQuery = '',
  defaultResults,
  defaultOpen = false,
  defaultLoading = false,
}: HeaderSearchProps): ReactElement {
  const { search } = useStorefront();
  const searchUrl = search.url;
  const shortcut = search.shortcut;
  const listboxId = `${inputId}-results`;
  const [q, setQ] = useState(defaultQuery);
  const [open, setOpen] = useState(defaultOpen);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(defaultLoading);
  const [results, setResults] = useState<StorefrontHeaderSearchResults>(
    () => defaultResults ?? idle(defaultQuery, searchUrl),
  );
  const root = useRef<HTMLDivElement>(null);
  const listbox = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const request = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      request.current?.abort();
    },
    [],
  );

  // "/" focuses the box from anywhere outside a text field or widget.
  useEffect(() => {
    if (!shortcut) {
      return undefined;
    }

    const onKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (
        '/' !== event.key ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing
      ) {
        return;
      }

      if (null !== document.querySelector('[aria-modal=true]:not([hidden])')) {
        return;
      }

      const target = event.target;

      if (target instanceof Element && null !== target.closest(TYPING_TARGETS)) {
        return;
      }

      const input = root.current?.querySelector<HTMLInputElement>('input[role=combobox]');

      if (undefined !== input && null !== input && null !== input.offsetParent) {
        event.preventDefault();
        input.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcut]);

  // Clicking outside closes the popover.
  useEffect(() => {
    const onPointerDown = (event: MouseEvent): void => {
      if (null !== root.current && !root.current.contains(event.target as Node)) {
        setOpen(false);
        setActive(-1);
      }
    };

    document.addEventListener('mousedown', onPointerDown);

    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const lookUp = (term: string): void => {
    clearTimeout(timer.current);
    request.current?.abort();

    const trimmed = term.trim();

    if (trimmed.length < MIN_LENGTH || null === searchUrl) {
      setLoading(false);
      setResults(idle(trimmed, searchUrl));

      return;
    }

    timer.current = setTimeout(() => {
      const controller = new AbortController();
      const url = suggestionsUrl(searchUrl);

      request.current = controller;
      setLoading(true);

      fetch(`${url}${url.includes('?') ? '&' : '?'}q=${encodeURIComponent(trimmed)}`, {
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'same-origin',
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`Suggestions answered ${response.status}.`);
          }

          return (await response.json()) as StorefrontHeaderSearchResults;
        })
        .then((answer) => {
          setResults(answer);
          setActive(-1);
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && 'AbortError' === error.name) {
            return;
          }

          setResults({ ...idle(trimmed, searchUrl), state: 'failed' });
        })
        .finally(() => {
          if (request.current === controller) {
            request.current = null;
            setLoading(false);
          }
        });
    }, debounce);
  };

  const options = (): HTMLElement[] =>
    null !== listbox.current
      ? Array.from(listbox.current.querySelectorAll<HTMLElement>('[role=option]'))
      : [];

  const move = (step: number): void => {
    const list = options();

    setOpen(true);

    if (0 === list.length) {
      setActive(-1);

      return;
    }

    const next =
      active < 0 && step < 0 ? list.length - 1 : (active + step + list.length) % list.length;

    setActive(next);
    list[next]?.scrollIntoView?.({ block: 'nearest' });
  };

  const close = (): void => {
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if ('ArrowDown' === event.key) {
      event.preventDefault();
      move(1);
    } else if ('ArrowUp' === event.key) {
      event.preventDefault();
      move(-1);
    } else if ('Escape' === event.key && open) {
      event.preventDefault();
      close();
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    const option = open ? options()[active] : undefined;
    const href = option?.getAttribute('href');

    if (undefined !== option && null !== href && undefined !== href) {
      event.preventDefault();
      window.location.assign(href);
    }
  };

  const state = results.state;
  const products = results.products.filter((product) => null !== product.url);
  const categories = results.categories.filter((category) => null !== category.url);
  const suggestionCount = products.length + categories.length;
  const optionCount = suggestionCount + (null === results.allUrl ? 0 : 1);
  const expanded = open && (optionCount > 0 || 'idle' !== state);
  const activeId =
    open && active >= 0 && active < optionCount ? `${listboxId}-option-${active}` : undefined;
  let index = 0;

  const option = (
    href: string,
    className: string,
    data: Record<string, string>,
    children: ReactNode,
  ): ReactElement => {
    const current = index++;

    return (
      <a
        key={`${listboxId}-option-${current}`}
        id={`${listboxId}-option-${current}`}
        href={href}
        role="option"
        tabIndex={-1}
        className={className}
        data-scope="dropdown-menu"
        data-part="item"
        data-highlighted={active === current ? '' : undefined}
        aria-selected={active === current ? 'true' : 'false'}
        onMouseEnter={() => setActive(current)}
        {...data}
      >
        {children}
      </a>
    );
  };

  return (
    <div
      ref={root}
      className="ec-search"
      onBlur={(event) => {
        if (null === root.current || !root.current.contains(event.relatedTarget as Node | null)) {
          close();
        }
      }}
      data-header-search=""
    >
      <form
        method="GET"
        action={searchUrl ?? undefined}
        role="search"
        onSubmit={onSubmit}
        data-header-search-form=""
      >
        <Input
          id={inputId}
          type="search"
          name="q"
          placeholder={__('Search products')}
          aria-label={__('Search products')}
          leadingIcon="search"
          value={q}
          onValueChange={(value) => {
            setQ(value);
            setOpen(true);
            setActive(-1);
            lookUp(value);
          }}
          autoComplete="off"
          enterKeyHint="search"
          aria-keyshortcuts={shortcut ? '/' : undefined}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-haspopup="listbox"
          aria-expanded={expanded ? 'true' : 'false'}
          aria-activedescendant={activeId}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="ec-search__field"
          iconEnd={
            shortcut ? (
              <Kbd size="sm" className="ec-search__hint">
                /
              </Kbd>
            ) : undefined
          }
        />
      </form>

      <p
        className="apui-sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-header-search-status=""
      >
        {'results' === state
          ? trans_choice(':count suggestion|:count suggestions', suggestionCount, {
              count: suggestionCount,
            })
          : 'throttled' === state
            ? __('Too many searches. Press Enter to see all results.')
            : 'failed' === state
              ? __("Suggestions aren't available right now. Press Enter to search.")
              : null}
      </p>

      <div
        className="apui-dropdown-menu ec-search__popover"
        data-surface="overlay"
        hidden={'idle' === state}
        style={open ? undefined : { display: 'none' }}
        data-loading={loading ? '' : undefined}
        data-header-search-popover=""
      >
        {'throttled' === state ? (
          <p className="ec-search__message" data-header-search-throttled="">
            {__('Too many searches. Press Enter to see all results.')}
          </p>
        ) : 'failed' === state ? (
          <p className="ec-search__message" data-header-search-failed="">
            {__("Suggestions aren't available right now. Press Enter to search.")}
          </p>
        ) : 'results' === state && 0 === optionCount ? (
          <p className="ec-search__message" data-header-search-empty="">
            {__('No matches for ":term".', { term: results.term })}
          </p>
        ) : null}

        <div
          id={listboxId}
          ref={listbox}
          role="listbox"
          aria-label={__('Search suggestions')}
          className="ec-search__results"
          data-header-search-results=""
        >
          {products.length > 0 ? (
            <div role="group" aria-labelledby={`${listboxId}-products`}>
              <p
                id={`${listboxId}-products`}
                role="presentation"
                data-scope="dropdown-menu"
                data-part="item-group-label"
              >
                {__('Products')}
              </p>

              {products.map((product) =>
                option(
                  product.url as string,
                  'ec-search__option ec-search__option--product',
                  { 'data-header-search-product': String(product.id) },
                  <>
                    <span className="ec-search__thumb" aria-hidden="true">
                      {null !== product.image ? (
                        <img
                          src={product.image.url}
                          srcSet={product.image.srcset ?? undefined}
                          sizes={null !== product.image.srcset ? '36px' : undefined}
                          width={36}
                          height={36}
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                      ) : null}
                    </span>

                    <span className="ec-search__text">
                      <span className="ec-search__name">{marked(product.parts)}</span>
                      {null !== product.category ? (
                        <span className="ec-search__meta" data-header-search-category-name="">
                          {product.category}
                        </span>
                      ) : null}
                    </span>

                    {null !== product.price ? (
                      <Price price={product.price} size="sm" className="ec-search__price" />
                    ) : null}
                  </>,
                ),
              )}
            </div>
          ) : null}

          {categories.length > 0 ? (
            <div role="group" aria-labelledby={`${listboxId}-categories`}>
              <p
                id={`${listboxId}-categories`}
                role="presentation"
                data-scope="dropdown-menu"
                data-part="item-group-label"
              >
                {__('Categories')}
              </p>

              {categories.map((category) =>
                option(
                  category.url as string,
                  'ec-search__option',
                  { 'data-header-search-category': String(category.id) },
                  <>
                    <Icon name="folder" className="ec-search__icon" />
                    <span className="ec-search__name">{marked(category.parts)}</span>
                  </>,
                ),
              )}
            </div>
          ) : null}

          {null !== results.allUrl
            ? option(
                results.allUrl,
                'ec-search__option ec-search__option--all',
                { 'data-header-search-all': '' },
                <>
                  <Icon name="search" className="ec-search__icon" />
                  <span className="ec-search__name">
                    {trans_choice(
                      'See all :count result for ":term"|See all :count results for ":term"',
                      results.total,
                      { count: results.total, term: results.term },
                    )}
                  </span>
                  <Icon name="arrow-right" className="ec-search__icon" />
                </>,
              )
            : null}
        </div>
      </div>
    </div>
  );
}
