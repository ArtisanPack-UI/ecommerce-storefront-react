/**
 * Keeps a commerce block working on a page the storefront didn't render.
 *
 * There a block's requests can't reload the storefront page's props (the
 * page has none), so {@link StorefrontBlockHost} fetches the block's props
 * again from the `blocks.props` route after each write, carries a GET's
 * query (a filter, a review page) along, and holds the validation errors
 * a write outside Inertia got back. Storefront components send their
 * requests through the router this sets up.
 *
 * @since 1.0.0
 */

import type { StorefrontBlockPresentation } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';

import {
  StorefrontBlockHostContext,
  StorefrontPageContext,
  type StorefrontBlockHost as BlockHost,
  type StorefrontPageSnapshot,
} from '../internal/pageContext';
import { useStorefront, useStorefrontPage } from '../useStorefront';
import { blockPropsEndpoint, blockPropsUrl, fetchBlockPresentation } from './renderers';

/**
 * The `blocks.props` route's own query keys, which a block's query leaves out.
 *
 * @since 1.0.0
 */
export const BLOCK_PROPS_QUERY_KEYS = ['name', 'attributes', 'product'];

/**
 * A URL's query, without the `blocks.props` route's own keys.
 *
 * @since 1.0.0
 *
 * @param url - The URL.
 * @returns The query.
 */
export function blockQuery(url: string): Record<string, string> {
  const base = 'undefined' !== typeof window ? window.location.href : 'http://localhost';
  const query: Record<string, string> = {};

  new URL(url, base).searchParams.forEach((value, key) => {
    if (!BLOCK_PROPS_QUERY_KEYS.includes(key)) {
      query[key] = value;
    }
  });

  return query;
}

/**
 * Props for {@link StorefrontBlockHost}.
 *
 * @since 1.0.0
 */
export interface StorefrontBlockHostProps {
  /** The block's name. */
  name: string;
  /** The block's attributes. */
  attributes: Record<string, unknown>;
  /** The page's product, for product blocks that follow the page. */
  productId?: number | null;
  /** Inertia drew the page (a CMS page); false for an island in a plain page. */
  inertia: boolean;
  /** Takes the block's props fetched again (null when it has nothing to show). */
  onPresentation: (presentation: StorefrontBlockPresentation | null) => void;
  children: ReactNode;
}

/**
 * Hosts a commerce block on a page the storefront didn't render. Use it
 * inside {@link StorefrontBlockRoot}, which gives the stand-in shared props.
 *
 * @since 1.0.0
 *
 * @param props - The block, where it is drawn, and where its new props go.
 * @returns The block, with its host.
 */
export function StorefrontBlockHost({
  name,
  attributes,
  productId = null,
  inertia,
  onPresentation,
  children,
}: StorefrontBlockHostProps): ReactElement {
  const page = useStorefrontPage();
  const base = useStorefront().routes?.storefront?.base ?? null;
  const [url, setUrl] = useState<string | null>(null);
  const [plainErrors, setPlainErrors] = useState<Record<string, string>>({});
  const [bagged, setBagged] = useState<Record<string, Record<string, string>>>({});
  const latest = useRef({ name, attributes, productId, base, url, onPresentation });

  useEffect(() => {
    latest.current = { name, attributes, productId, base, url, onPresentation };
  });

  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => pending.current?.abort(), []);

  // Only the newest refresh lands: a newer one aborts the one before, so
  // an older answer can't overwrite a newer query's. Resolves false for a
  // refresh a newer one superseded.
  const refresh = useCallback(async (next?: string | null): Promise<boolean> => {
    const current = latest.current;
    const target = next ?? current.url;
    const propsUrl = blockPropsUrl(
      blockPropsEndpoint(current.base),
      current.name,
      current.attributes,
      current.productId,
      null === target ? {} : blockQuery(target),
    );

    if (null === propsUrl) {
      return true;
    }

    if (null !== target) {
      setUrl(target);
    }

    pending.current?.abort();

    const controller = new AbortController();

    pending.current = controller;

    let presentation: StorefrontBlockPresentation | null;

    try {
      presentation = await fetchBlockPresentation(propsUrl, controller.signal);
    } catch (error) {
      if (controller.signal.aborted) {
        return false;
      }

      throw error;
    }

    if (controller.signal.aborted) {
      return false;
    }

    current.onPresentation(presentation);

    return true;
  }, []);

  const setErrors = useCallback((bag: string | null, errors: Record<string, string>) => {
    if (null === bag) {
      setPlainErrors(errors);
    } else {
      setBagged((previous) => ({ ...previous, [bag]: errors }));
    }
  }, []);

  const host = useMemo<BlockHost>(
    () => ({ inertia, refresh, setErrors }),
    [inertia, refresh, setErrors],
  );

  const snapshot = useMemo((): StorefrontPageSnapshot => {
    const errors = page.props.errors;

    return {
      ...page,
      url: url ?? page.url,
      props: {
        ...page.props,
        errors: {
          ...(null !== errors && 'object' === typeof errors ? errors : {}),
          ...plainErrors,
          ...bagged,
        },
      },
    };
  }, [page, url, plainErrors, bagged]);

  return (
    <StorefrontBlockHostContext.Provider value={host}>
      <StorefrontPageContext.Provider value={snapshot}>{children}</StorefrontPageContext.Provider>
    </StorefrontBlockHostContext.Provider>
  );
}
