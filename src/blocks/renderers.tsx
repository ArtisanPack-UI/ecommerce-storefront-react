/**
 * Commerce blocks inside a visual-editor block tree.
 *
 * visual-editor's React renderer (`@artisanpack-ui/visual-editor-renderer-react`)
 * draws a block tree by asking a registry for each block name's renderer, a
 * component that gets the block's `name` and `attributes`. Hand its
 * `registerBlockRenderer` to {@link registerStorefrontBlockRenderers} and
 * every commerce block in a tree draws with the storefront's components:
 *
 * ```tsx
 * import { registerBlockRenderer } from '@artisanpack-ui/visual-editor-renderer-react';
 * import { registerStorefrontBlockRenderers } from '@artisanpack-ui/ecommerce-storefront-react';
 *
 * registerStorefrontBlockRenderers(registerBlockRenderer);
 * ```
 *
 * A block finds its props in the templated page's `blockProps` (by the
 * `clientId` {@link storefrontTemplateTree} copied into its attributes), and
 * otherwise fetches them from the storefront's `blocks.props` route.
 *
 * @since 1.0.0
 */

import type {
  StorefrontBlockPresentation,
  StorefrontBlockPropsResponse,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { useEffect, useState, type ComponentType, type ReactElement } from 'react';

import { isSameOrigin } from '../internal/sameOrigin';
import { useStorefrontPage, useStorefrontTemplate } from '../useStorefront';
import { StorefrontBlockHost } from './blockHost';
import { StorefrontBlockRoot, storefrontBlockSettings } from './blockRoot';
import { StorefrontBlock, storefrontBlockNames, storefrontBlockSlug } from './StorefrontBlock';
import { BLOCK_CLIENT_ID_ATTRIBUTE } from './templates';

/**
 * The longest attributes JSON the `blocks.props` route reads, in bytes.
 *
 * @since 1.0.0
 */
export const BLOCK_ATTRIBUTES_MAX_BYTES = 4096;

/**
 * What a visual-editor block renderer gets (the parts the storefront reads).
 *
 * @since 1.0.0
 */
export interface StorefrontBlockRendererProps {
  /** The block's name. */
  name: string;
  /** The block's saved attributes. */
  attributes: Record<string, unknown>;
}

/**
 * A block's saved attributes without the private keys renderers stamp on
 * them (`_ecClientId`, visual-editor's `_ve…`).
 *
 * @since 1.0.0
 *
 * @param attributes - The attributes.
 * @returns The block's own attributes.
 */
export function publicBlockAttributes(
  attributes: Record<string, unknown>,
): Record<string, unknown> {
  return Object.fromEntries(Object.entries(attributes).filter(([key]) => !key.startsWith('_')));
}

/**
 * The `blocks.props` URL for a block, or null without a storefront URL or
 * when the attributes are too long for the route.
 *
 * @since 1.0.0
 *
 * @param endpoint - The route's URL (`{storefront}/blocks/props`).
 * @param name - The block's name.
 * @param attributes - The block's attributes.
 * @param productId - The page's product, for product blocks that follow the page.
 * @param query - More query parameters the block reads (a listing's filters, a review page).
 * @returns The URL.
 */
export function blockPropsUrl(
  endpoint: string | null,
  name: string,
  attributes: Record<string, unknown>,
  productId: number | null = null,
  query: Record<string, string> = {},
): string | null {
  if (null === endpoint) {
    return null;
  }

  const json = JSON.stringify(publicBlockAttributes(attributes));

  if (new TextEncoder().encode(json).length > BLOCK_ATTRIBUTES_MAX_BYTES) {
    return null;
  }

  const params = new URLSearchParams({ ...query, name, attributes: json });

  if (null !== productId && productId > 0) {
    params.set('product', String(productId));
  }

  return `${endpoint}${endpoint.includes('?') ? '&' : '?'}${params.toString()}`;
}

/**
 * The `blocks.props` route's URL for the current page: the configured one,
 * else the storefront's home URL followed by `/blocks/props`.
 *
 * @since 1.0.0
 *
 * @param storefrontBase - The storefront's home URL from the shared props.
 * @returns The URL, or null when it can't be built.
 */
export function blockPropsEndpoint(storefrontBase: string | null | undefined): string | null {
  const settings = storefrontBlockSettings();

  if (undefined !== settings.propsUrl && null !== settings.propsUrl) {
    return settings.propsUrl;
  }

  const base = storefrontBase ?? settings.storefrontUrl ?? null;

  return null === base ? null : `${base.replace(/\/$/, '')}/blocks/props`;
}

/**
 * A block's presentation, as it loads.
 *
 * @since 1.0.0
 */
export type BlockPresentationState =
  | { status: 'loading' }
  | { status: 'ready'; presentation: StorefrontBlockPresentation | null }
  | { status: 'error' };

/**
 * Fetches a block's presentation from the `blocks.props` route.
 *
 * @since 1.0.0
 *
 * @param url - The route's URL for the block ({@link blockPropsUrl}).
 * @param signal - Aborts the request.
 * @returns The presentation, or null when the block has nothing to show.
 * @throws When the request fails or the answer isn't the route's.
 */
export async function fetchBlockPresentation(
  url: string,
  signal?: AbortSignal,
): Promise<StorefrontBlockPresentation | null> {
  if (!isSameOrigin(url)) {
    throw new Error('The blocks.props route must be on the same origin.');
  }

  const response = await fetch(url, {
    credentials: 'same-origin',
    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`blocks.props answered ${response.status}.`);
  }

  const body = (await response.json()) as Partial<StorefrontBlockPropsResponse> | null;

  if (null === body || 'object' !== typeof body || !('block' in body)) {
    throw new Error('blocks.props answered something else.');
  }

  return body.block ?? null;
}

/**
 * A block's presentation: from the templated page's `blockProps` when the
 * block is in the template, else fetched from the `blocks.props` route.
 *
 * @since 1.0.0
 *
 * @param name - The block's name.
 * @param attributes - The block's attributes, as the renderer gives them.
 * @returns The presentation's state.
 */
export function useBlockPresentation(
  name: string,
  attributes: Record<string, unknown>,
): BlockPresentationState {
  const page = useStorefrontPage();
  const template = useStorefrontTemplate();
  const clientId = attributes[BLOCK_CLIENT_ID_ATTRIBUTE];
  const fromTemplate =
    null !== template &&
    'string' === typeof clientId &&
    Object.prototype.hasOwnProperty.call(template.blockProps, clientId)
      ? (template.blockProps[clientId] ?? null)
      : undefined;
  const shared = page.props.ecommerceStorefront as
    { routes?: { storefront?: { base?: string | null } } } | undefined;
  const product = page.props.product as { id?: unknown } | null | undefined;
  const productId = 'number' === typeof product?.id ? product.id : null;
  const url = blockPropsUrl(
    blockPropsEndpoint(shared?.routes?.storefront?.base),
    name,
    attributes,
    productId,
  );
  const [fetched, setFetched] = useState<{ url: string; state: BlockPresentationState } | null>(
    null,
  );

  useEffect(() => {
    if (undefined !== fromTemplate || null === url) {
      return;
    }

    const controller = new AbortController();

    fetchBlockPresentation(url, controller.signal).then(
      (presentation) => setFetched({ url, state: { status: 'ready', presentation } }),
      () => {
        if (!controller.signal.aborted) {
          setFetched({ url, state: { status: 'error' } });
        }
      },
    );

    return () => controller.abort();
  }, [fromTemplate, url]);

  if (undefined !== fromTemplate) {
    return { status: 'ready', presentation: fromTemplate };
  }

  if (null === url) {
    return { status: 'error' };
  }

  return null !== fetched && fetched.url === url ? fetched.state : { status: 'loading' };
}

/**
 * Draws a commerce block inside a visual-editor block tree. While its props
 * load it keeps an empty, busy wrapper; a block with nothing to show, or
 * whose props failed to load, draws nothing, as the server-rendered block
 * does on the site.
 *
 * @since 1.0.0
 *
 * @param props - The block's name and attributes.
 * @returns The block.
 */
export function StorefrontBlockRenderer({
  name,
  attributes,
}: StorefrontBlockRendererProps): ReactElement | null {
  const page = useStorefrontPage();

  // A CMS page has no storefront props: give the block stand-ins, and a
  // host that fetches its props again after its requests.
  return undefined === page.props.ecommerceStorefront ? (
    <StorefrontBlockRoot page={page}>
      <RenderedBlock name={name} attributes={attributes} hosted />
    </StorefrontBlockRoot>
  ) : (
    <RenderedBlock name={name} attributes={attributes} />
  );
}

/**
 * The block, once the storefront props are in place.
 *
 * @param props - The block's name and attributes, and whether it needs a host.
 * @returns The block.
 */
function RenderedBlock({
  name,
  attributes,
  hosted = false,
}: StorefrontBlockRendererProps & { hosted?: boolean }): ReactElement | null {
  const state = useBlockPresentation(name, attributes);
  const [refreshed, setRefreshed] = useState<StorefrontBlockPresentation | null | undefined>(
    undefined,
  );

  if ('loading' === state.status && undefined === refreshed) {
    return (
      <div
        className="ec-commerce-block"
        data-commerce-block={storefrontBlockSlug(name)}
        aria-busy="true"
      />
    );
  }

  const presentation =
    undefined !== refreshed ? refreshed : 'ready' === state.status ? state.presentation : null;

  if (!hosted) {
    return 'error' === state.status ? null : <StorefrontBlock presentation={presentation} />;
  }

  return (
    <StorefrontBlockHost name={name} attributes={attributes} inertia onPresentation={setRefreshed}>
      <StorefrontBlock presentation={presentation} />
    </StorefrontBlockHost>
  );
}

/**
 * Registers {@link StorefrontBlockRenderer} for every commerce block with a
 * renderer registry, such as visual-editor's `registerBlockRenderer`.
 *
 * @since 1.0.0
 *
 * @param register - The registry's register function.
 * @param names - The block names; every built-in and registered block by default.
 */
export function registerStorefrontBlockRenderers(
  register: (name: string, renderer: ComponentType<StorefrontBlockRendererProps>) => void,
  names: string[] = storefrontBlockNames(),
): void {
  for (const name of names) {
    register(name, StorefrontBlockRenderer);
  }
}
