/**
 * Hydrates the commerce block islands the server printed.
 *
 * When visual-editor renders a commerce block on the server (its block
 * preview, or a renderer's dynamic-block fallback), the block prints an
 * island: a `[data-ec-block]` element carrying its name, clamped attributes
 * and props as JSON around a plain-HTML fallback. {@link hydrateStorefrontBlocks}
 * finds the islands under a root and draws each with its block's component
 * in a React root of its own, replacing the fallback.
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
 * Reads an island's presentation from its data attributes, or null when
 * the element isn't a commerce block island this package draws.
 *
 * @since 1.0.0
 *
 * @param element - The `[data-ec-block]` element.
 * @returns The presentation.
 */
export function readBlockIsland(element: HTMLElement): StorefrontBlockPresentation | null {
  const name = element.dataset.ecBlock ?? '';

  if ('' === name || undefined === getStorefrontBlock(name)) {
    return null;
  }

  const parse = (value: string | undefined): Record<string, unknown> | null => {
    if (undefined === value) {
      return null;
    }

    try {
      const parsed: unknown = JSON.parse(value);

      return null !== parsed && 'object' === typeof parsed && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  };
  const props = parse(element.dataset.ecBlockProps);

  if (null === props) {
    return null;
  }

  return {
    name: name as StorefrontBlockName,
    attributes: parse(element.dataset.ecBlockAttributes) ?? {},
    sample: null !== element.querySelector(':scope > [data-commerce-sample]'),
    interactive: undefined !== element.dataset.ecBlockInteractive,
    props: props as unknown as StorefrontBlockPresentation['props'],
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
 * Hydrates the commerce block islands under `root` that aren't hydrated
 * yet. An island whose name has no component, or whose props don't parse,
 * keeps its fallback.
 *
 * @since 1.0.0
 *
 * @param root - Where to look; the document by default.
 * @param options - The page the islands sit on, and whether to skip display blocks.
 * @returns Unmounts the islands this call hydrated (their elements are left empty).
 */
export function hydrateStorefrontBlocks(
  root: ParentNode = document,
  options: HydrateStorefrontBlocksOptions = {},
): () => void {
  const roots: Array<{ element: HTMLElement; root: Root }> = [];

  for (const element of Array.from(root.querySelectorAll<HTMLElement>(BLOCK_ISLAND_SELECTOR))) {
    if (element.hasAttribute(BLOCK_ISLAND_HYDRATED)) {
      continue;
    }

    const presentation = readBlockIsland(element);

    if (null === presentation || (options.interactiveOnly && !presentation.interactive)) {
      continue;
    }

    element.setAttribute(BLOCK_ISLAND_HYDRATED, '');

    // The fallback (and the server's sample notice) gives way to the
    // component, which draws its own sample notice.
    element.replaceChildren();

    const island = createRoot(element);

    island.render(
      <StorefrontBlockRoot page={options.page ?? null}>
        <IslandBlock
          presentation={presentation}
          hosted={undefined === options.page?.props.ecommerceStorefront}
          inertia={undefined !== options.page && null !== options.page}
        />
      </StorefrontBlockRoot>,
    );
    roots.push({ element, root: island });
  }

  return () => {
    for (const { element, root: island } of roots) {
      island.unmount();
      element.removeAttribute(BLOCK_ISLAND_HYDRATED);
    }
  };
}
