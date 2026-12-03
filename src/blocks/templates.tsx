/**
 * Storefront pages rendered through a visual-editor template.
 *
 * When a page renders through a saved template, its shared props carry the
 * template's block tree (`ecommerceStorefrontTemplate`), and the page draws
 * that tree with visual-editor's React renderer in place of its own
 * content. The renderer isn't a dependency of this package: the host hands
 * it over with {@link setStorefrontTemplateRenderer}, usually
 * `(tree) => <BlockTree tree={tree} />`. Without one, pages draw their own
 * content as they do without templates.
 *
 * This module stays small, since every page loads it.
 *
 * @since 1.0.0
 */

import type {
  StorefrontTemplate,
  StorefrontTemplateBlock,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { useMemo, type ReactElement, type ReactNode } from 'react';

/**
 * The attribute a commerce block in a template tree carries its `clientId`
 * in, since visual-editor's renderer hands a block renderer its attributes
 * but not its `clientId`.
 *
 * @since 1.0.0
 */
export const BLOCK_CLIENT_ID_ATTRIBUTE = '_ecClientId';

/**
 * Draws a template's block tree: visual-editor's renderer.
 *
 * @since 1.0.0
 */
export type StorefrontTemplateRenderer = (
  tree: StorefrontTemplateBlock[],
  template: StorefrontTemplate,
) => ReactNode;

let renderer: StorefrontTemplateRenderer | null = null;

/**
 * Sets what draws a templated page's block tree, or `null` to draw pages'
 * own content again.
 *
 * ```tsx
 * import { BlockTree, registerBlockRenderer } from '@artisanpack-ui/visual-editor-renderer-react';
 *
 * registerStorefrontBlockRenderers(registerBlockRenderer);
 * setStorefrontTemplateRenderer((tree) => <BlockTree tree={tree} />);
 * ```
 *
 * @since 1.0.0
 *
 * @param next - The renderer.
 */
export function setStorefrontTemplateRenderer(next: StorefrontTemplateRenderer | null): void {
  renderer = next;
}

/**
 * The template renderer, or null when none is set.
 *
 * @since 1.0.0
 *
 * @returns The renderer.
 */
export function getStorefrontTemplateRenderer(): StorefrontTemplateRenderer | null {
  return renderer;
}

/**
 * A template's block tree with each commerce block's `clientId` copied
 * into its {@link BLOCK_CLIENT_ID_ATTRIBUTE} attribute, so its renderer can
 * find its props in the template's `blockProps`.
 *
 * @since 1.0.0
 *
 * @param blocks - The template's blocks.
 * @returns The stamped blocks.
 */
export function storefrontTemplateTree(
  blocks: StorefrontTemplateBlock[],
): StorefrontTemplateBlock[] {
  return blocks.map((block) => ({
    ...block,
    ...('string' === typeof block.clientId && '' !== block.clientId
      ? { attributes: { ...(block.attributes ?? {}), [BLOCK_CLIENT_ID_ATTRIBUTE]: block.clientId } }
      : {}),
    ...(undefined !== block.innerBlocks
      ? { innerBlocks: storefrontTemplateTree(block.innerBlocks) }
      : {}),
  }));
}

/**
 * Props for {@link StorefrontTemplateContent}.
 *
 * @since 1.0.0
 */
export interface StorefrontTemplateContentProps {
  /** The page's template. */
  template: StorefrontTemplate;
  /** What draws the tree. */
  render: StorefrontTemplateRenderer;
}

/**
 * A templated page's content: the template's block tree, drawn by the
 * template renderer. The template's own group block (`.ec-template`) lays
 * it out.
 *
 * @since 1.0.0
 *
 * @param props - The template and its renderer.
 * @returns The content.
 */
export function StorefrontTemplateContent({
  template,
  render,
}: StorefrontTemplateContentProps): ReactElement {
  const tree = useMemo(() => storefrontTemplateTree(template.blocks), [template.blocks]);

  return <div data-storefront-template={template.slug}>{render(tree, template)}</div>;
}
