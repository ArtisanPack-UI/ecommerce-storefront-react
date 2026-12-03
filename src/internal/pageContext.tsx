/**
 * An Inertia page a storefront component reads in place of the real one.
 *
 * Commerce blocks draw the same components as the storefront's pages, and
 * those read the page through {@link useStorefrontPage}. A block hydrated as
 * an island runs in a React root of its own, outside Inertia's `<App>`, and
 * a block whose props aren't the page's (a Single Product block on a landing
 * page) needs its components to see its own props. Both provide this context;
 * without it the hook reads Inertia's page.
 *
 * @internal
 */

import { createContext } from 'react';

/**
 * The parts of an Inertia page the storefront components read.
 *
 * @since 1.0.0
 */
export interface StorefrontPageSnapshot {
  /** The page component's name. */
  component: string;
  /** The page's props. */
  props: Record<string, unknown>;
  /** The page's URL. */
  url: string;
}

/**
 * The page in effect, or null to read Inertia's.
 *
 * @internal
 */
export const StorefrontPageContext = createContext<StorefrontPageSnapshot | null>(null);

/**
 * A commerce block drawn on a page the storefront didn't render: a CMS
 * page Inertia draws (`inertia`), or an island in a plain page (no
 * Inertia). The block's requests can't reload the storefront page's props
 * there, so the block fetches its own props again from the `blocks.props`
 * route instead.
 *
 * @internal
 */
export interface StorefrontBlockHost {
  /** Inertia drew the page the block sits on. */
  inertia: boolean;
  /**
   * Fetches the block's props again. With a URL, its query (a filter, a
   * review page) goes along, and becomes the block's URL.
   */
  refresh: (url?: string | null) => Promise<boolean>;
  /** Puts errors an off-Inertia write got back into the page's `errors` (in a bag, if given). */
  setErrors: (bag: string | null, errors: Record<string, string>) => void;
}

/**
 * The block host in effect, or null on a storefront page.
 *
 * @internal
 */
export const StorefrontBlockHostContext = createContext<StorefrontBlockHost | null>(null);
