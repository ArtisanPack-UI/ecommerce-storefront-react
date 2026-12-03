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
