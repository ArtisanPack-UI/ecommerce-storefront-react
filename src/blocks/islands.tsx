/**
 * Hydrates the commerce block islands the server printed.
 *
 * When visual-editor renders a commerce block on the server (its block
 * preview, or a renderer's dynamic-block fallback), the block prints an
 * island: a `[data-ec-block]` element carrying its name, clamped attributes
 * and props as JSON around a plain-HTML fallback. {@link hydrateStorefrontBlocks}
 * finds the islands under a root, fetches each one's props from the
 * `blocks.props` route, and draws it with its block's component in a React
 * root of its own, replacing the fallback.
 *
 * @since 1.0.0
 */

import type {
  StorefrontBlockName,
  StorefrontBlockPresentation,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { createRoot, type Root } from 'react-dom/client';

import { useState, type ReactElement } from 'react';

import type { StorefrontPageSnapshot } from '../internal/pageContext';
import { StorefrontBlockHost } from './blockHost';
import { StorefrontBlockRoot } from './blockRoot';
import { blockPropsEndpoint, blockPropsUrl, fetchBlockPresentation } from './renderers';
import { getStorefrontBlock, StorefrontBlockBody } from './StorefrontBlock';

/**
 * The selector for an island.
 *
 * @since 1.0.0
 */
export const BLOCK_ISLAND_SELECTOR = '[data-ec-block]';

/**
 * The attribute a hydrated island carries, so it isn't hydrated twice.
 *
 * @since 1.0.0
 */
export const BLOCK_ISLAND_HYDRATED = 'data-ec-block-hydrated';

/**
 * Options for {@link hydrateStorefrontBlocks}.
 *
 * @since 1.0.0
 */
export interface HydrateStorefrontBlocksOptions {
  /**
   * The page the islands sit on: an Inertia page's component, props and URL
   * (pass `usePage()`'s, or the page object from `createInertiaApp()`), so
   * a block reads the page's `ecommerceStorefront` props. Leave it out on a
   * page Inertia didn't render: the blocks get stand-in shared props (see
   * `configureStorefrontBlocks()`).
   */
  page?: StorefrontPageSnapshot | null;
  /** Hydrate only the islands marked `data-ec-block-interactive`. */
  interactiveOnly?: boolean;
}

/**
 * What an island's markup is trusted to say: which block it is, its
 * attributes and whether it takes input. Its props are not read from the
 * markup (see {@link hydrateStorefrontBlocks}).
 *
 * @since 1.0.0
 */
export interface StorefrontBlockIsland {
  /** The block's name, one this package draws. */
  name: StorefrontBlockName;
  /** The block's attributes, which the `blocks.props` route clamps again. */
  attributes: Record<string, unknown>;
  /** Marked `data-ec-block-interactive`. */
  interactive: boolean;
}

/**
 * The name an island must carry: `artisanpack-commerce/` and a slug.
 *
 * @since 1.0.0
 */
export const BLOCK_ISLAND_NAME = /^artisanpack-commerce\/[a-z0-9-]{1,64}$/;

/**
 * Reads an island's name, attributes and interactive flag from its data
 * attributes, or null when the element isn't a commerce block island this
 * package draws. `data-ec-block-props` is ignored.
 *
 * @since 1.0.0
 *
 * @param element - The `[data-ec-block]` element.
 * @returns The island.
 */
export function readBlockIsland(element: HTMLElement): StorefrontBlockIsland | null {
  const name = element.dataset.ecBlock ?? '';

  if (!BLOCK_ISLAND_NAME.test(name) || undefined === getStorefrontBlock(name)) {
    return null;
  }

  let attributes: Record<string, unknown> = {};

  try {
    const parsed: unknown = JSON.parse(element.dataset.ecBlockAttributes ?? '{}');

    if (null !== parsed && 'object' === typeof parsed && !Array.isArray(parsed)) {
      attributes = parsed as Record<string, unknown>;
    }
  } catch {
    attributes = {};
  }

  return {
    name: name as StorefrontBlockName,
    attributes,
    interactive: undefined !== element.dataset.ecBlockInteractive,
  };
}

/**
 * An island's block. On a storefront page it is the block itself; on a page
 * the storefront didn't render it gets a host, which fetches its props
 * again after its requests (Inertia's when the page has an Inertia page,
 * else JSON requests).
 *
 * @param props - The island's presentation, whether it needs a host and whether Inertia drew the page.
 * @returns The block.
 */
function IslandBlock({
  presentation: initial,
  hosted,
  inertia,
}: {
  presentation: StorefrontBlockPresentation;
  hosted: boolean;
  inertia: boolean;
}): ReactElement {
  const [presentation, setPresentation] = useState<StorefrontBlockPresentation | null>(initial);

  if (!hosted) {
    return <StorefrontBlockBody presentation={presentation} />;
  }

  return (
    <StorefrontBlockHost
      name={initial.name}
      attributes={initial.attributes}
      inertia={inertia}
      onPresentation={setPresentation}
    >
      <StorefrontBlockBody presentation={presentation} />
    </StorefrontBlockHost>
  );
}

/**
 * The `blocks.props` URL for an island on a page.
 *
 * @param island - The island.
 * @param page - The page it sits on.
 * @returns The URL, or null when the storefront's URL isn't known.
 */
function islandPropsUrl(
  island: StorefrontBlockIsland,
  page: StorefrontPageSnapshot | null,
): string | null {
  const shared = page?.props.ecommerceStorefront as
    { routes?: { storefront?: { base?: string | null } } } | undefined;
  const product = page?.props.product as { id?: unknown } | null | undefined;

  return blockPropsUrl(
    blockPropsEndpoint(shared?.routes?.storefront?.base),
    island.name,
    island.attributes,
    'number' === typeof product?.id ? product.id : null,
  );
}

/**
 * Hydrates the commerce block islands under `root` that aren't hydrated
 * yet.
 *
 * Each island's props come from the `blocks.props` route, not from its
 * `data-ec-block-props`. Anything that can put markup on the page (a
 * content author's rich text, a sanitizer that keeps `data-*` attributes)
 * could print an island of its own, and the props of several blocks hold
 * HTML (product descriptions) and URLs the block posts to. From the markup
 * only the block's name, its attributes, which the server clamps to the
 * block's schema, and the interactive flag are read; the server answers
 * with the props for those, as it would for its own island. The fallback
 * stays until they arrive, and stays for good when the request fails, the
 * block has nothing to show, or the storefront's URL isn't known (call
 * `configureStorefrontBlocks()` on a page Inertia didn't render).
 *
 * @since 1.0.0
 *
 * @param root - Where to look; the document by default.
 * @param options - The page the islands sit on, and whether to skip display blocks.
 * @returns Stops pending requests and unmounts the islands this call hydrated (their elements are left empty).
 */
export function hydrateStorefrontBlocks(
  root: ParentNode = document,
  options: HydrateStorefrontBlocksOptions = {},
): () => void {
  const page = options.page ?? null;
  const roots: Array<{ element: HTMLElement; root: Root }> = [];
  const pending: Array<{ element: HTMLElement; controller: AbortController }> = [];
  let disposed = false;

  const mount = (element: HTMLElement, presentation: StorefrontBlockPresentation): void => {
    // The fallback (and the server's sample notice) gives way to the
    // component, which draws its own sample notice.
    element.replaceChildren();

    const island = createRoot(element);

    island.render(
      <StorefrontBlockRoot page={page}>
        <IslandBlock
          presentation={presentation}
          hosted={undefined === page?.props.ecommerceStorefront}
          inertia={null !== page}
        />
      </StorefrontBlockRoot>,
    );
    roots.push({ element, root: island });
  };

  for (const element of Array.from(root.querySelectorAll<HTMLElement>(BLOCK_ISLAND_SELECTOR))) {
    if (element.hasAttribute(BLOCK_ISLAND_HYDRATED)) {
      continue;
    }

    const island = readBlockIsland(element);

    if (null === island || (options.interactiveOnly && !island.interactive)) {
      continue;
    }

    const url = islandPropsUrl(island, page);

    if (null === url) {
      continue;
    }

    const controller = new AbortController();

    element.setAttribute(BLOCK_ISLAND_HYDRATED, '');
    pending.push({ element, controller });

    fetchBlockPresentation(url, controller.signal).then(
      (presentation) => {
        if (disposed) {
          return;
        }

        // The server answers for the name the island asked for; anything
        // else, or nothing to show, keeps the fallback.
        if (null === presentation || presentation.name !== island.name) {
          return;
        }

        mount(element, presentation);
      },
      () => undefined,
    );
  }

  return () => {
    disposed = true;

    for (const { controller } of pending) {
      controller.abort();
    }

    for (const { element } of pending) {
      element.removeAttribute(BLOCK_ISLAND_HYDRATED);
    }

    for (const { root: island } of roots) {
      island.unmount();
    }
  };
}
