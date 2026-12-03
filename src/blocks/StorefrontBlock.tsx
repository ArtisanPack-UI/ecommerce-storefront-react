/**
 * Draws a commerce block from its presentation, and keeps the component
 * each block name draws with.
 *
 * Mirrors ecommerce-storefront-livewire's `blocks/block` wrapper: a
 * `.ec-commerce-block` carrying `data-commerce-block`, with the dashed
 * "Sample product" notice above the block when an editor preview fell back
 * to the newest product.
 *
 * @since 1.0.0
 */

import {
  __,
  type StorefrontBlockName,
  type StorefrontBlockPresentation,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge } from '@artisanpack-ui/react';
import { createElement, type ReactElement } from 'react';

import { registerBuiltIns } from '../builtIns';
import { cx } from '../internal/classes';
import { CartContentsBlock, CheckoutStepsBlock } from './cartBlocks';
import { CategoryGridBlock, ProductCatalogBlock, ProductGridBlock } from './catalogBlocks';
import {
  AddToCartBlock,
  ProductGalleryBlock,
  ProductPriceBlock,
  ProductReviewsBlock,
  RecentlyViewedBlock,
  RelatedProductsBlock,
  SingleProductBlock,
} from './productBlocks';
import type { StorefrontBlockComponent } from './types';

/**
 * The prefix every commerce block name starts with.
 *
 * @since 1.0.0
 */
export const STOREFRONT_BLOCK_PREFIX = 'artisanpack-commerce/';

/**
 * The storefront's own blocks, by name.
 *
 * @since 1.0.0
 */
export const STOREFRONT_BLOCKS: Readonly<Record<StorefrontBlockName, StorefrontBlockComponent>> = {
  'artisanpack-commerce/product-grid': ProductGridBlock,
  'artisanpack-commerce/category-grid': CategoryGridBlock,
  'artisanpack-commerce/related-products': RelatedProductsBlock,
  'artisanpack-commerce/recently-viewed': RecentlyViewedBlock,
  'artisanpack-commerce/single-product': SingleProductBlock,
  'artisanpack-commerce/product-gallery': ProductGalleryBlock,
  'artisanpack-commerce/product-price': ProductPriceBlock,
  'artisanpack-commerce/add-to-cart': AddToCartBlock,
  'artisanpack-commerce/product-reviews': ProductReviewsBlock,
  'artisanpack-commerce/product-catalog': ProductCatalogBlock,
  'artisanpack-commerce/cart-contents': CartContentsBlock,
  'artisanpack-commerce/checkout-steps': CheckoutStepsBlock,
};

const added = new Map<string, StorefrontBlockComponent>();

/**
 * Draws a commerce block of your own (a `StorefrontBlock` subclass added
 * with the `ap.ecommerceStorefrontInertia.blocks` filter), or replaces a
 * built-in block's component.
 *
 * @since 1.0.0
 *
 * @param name - The block's full name (`artisanpack-commerce/{slug}`).
 * @param component - The component, which gets `{ props, attributes }`.
 */
export function registerStorefrontBlock(name: string, component: StorefrontBlockComponent): void {
  added.set(name.trim(), component);
}

/**
 * The component a block name draws with: one you registered, else the
 * built-in one.
 *
 * @since 1.0.0
 *
 * @param name - The block's full name.
 * @returns The component, or undefined for a name nothing draws.
 */
export function getStorefrontBlock(name: string): StorefrontBlockComponent | undefined {
  const key = name.trim();

  return added.get(key) ?? (STOREFRONT_BLOCKS as Record<string, StorefrontBlockComponent>)[key];
}

/**
 * Every commerce block name a component is known for, built-in ones first.
 *
 * @since 1.0.0
 *
 * @returns The names.
 */
export function storefrontBlockNames(): string[] {
  return [...new Set([...Object.keys(STOREFRONT_BLOCKS), ...added.keys()])];
}

/**
 * Forgets the blocks registered with {@link registerStorefrontBlock}
 * (tests).
 *
 * @since 1.0.0
 */
export function resetStorefrontBlocks(): void {
  added.clear();
}

/**
 * A block name's slug: `artisanpack-commerce/product-grid` → `product-grid`.
 *
 * @since 1.0.0
 *
 * @param name - The block's full name.
 * @returns The slug.
 */
export function storefrontBlockSlug(name: string): string {
  return name.startsWith(STOREFRONT_BLOCK_PREFIX)
    ? name.slice(STOREFRONT_BLOCK_PREFIX.length)
    : name;
}

/**
 * The dashed notice over a block whose editor preview fell back to the
 * newest product.
 *
 * @since 1.0.0
 *
 * @returns The notice.
 */
export function BlockSampleNotice(): ReactElement {
  return (
    <div className="ec-block-notice ec-block-notice--sample" data-commerce-sample="">
      <Badge color="info" leadingIcon="info">
        {__('Sample product')}
      </Badge>
      <p className="ec-block-notice__message">
        {__(
          "Showing the newest product as a sample. On a product page this block shows that page's product; set a product ID in the block settings to always show one product.",
        )}
      </p>
    </div>
  );
}

/**
 * Props for {@link StorefrontBlockBody} and {@link StorefrontBlock}.
 *
 * @since 1.0.0
 */
export interface StorefrontBlockProps {
  /** The block's presentation; null when it has nothing to show. */
  presentation: StorefrontBlockPresentation | null;
  /** Extra classes for the wrapper ({@link StorefrontBlock} only). */
  className?: string;
}

/**
 * A block's content without the wrapper: the sample notice, if any, then
 * the block's component. An island draws this inside its own
 * `[data-ec-block]` element, which is already the wrapper.
 *
 * @since 1.0.0
 *
 * @param props - The presentation.
 * @returns The content, or nothing for a block with nothing to show or no component.
 */
export function StorefrontBlockBody({ presentation }: StorefrontBlockProps): ReactElement | null {
  registerBuiltIns();

  if (null === presentation) {
    return null;
  }

  const Component = getStorefrontBlock(presentation.name);

  if (undefined === Component) {
    return null;
  }

  return (
    <>
      {presentation.sample ? <BlockSampleNotice /> : null}
      {createElement(Component, {
        props: presentation.props,
        attributes: presentation.attributes,
      })}
    </>
  );
}

/**
 * A commerce block in its `.ec-commerce-block` wrapper.
 *
 * @since 1.0.0
 *
 * @param props - The presentation and extra wrapper classes.
 * @returns The block, or nothing when it has nothing to show.
 */
export function StorefrontBlock({
  presentation,
  className,
}: StorefrontBlockProps): ReactElement | null {
  if (null === presentation || undefined === getStorefrontBlock(presentation.name)) {
    return null;
  }

  return (
    <div
      className={cx('ec-commerce-block', className)}
      data-commerce-block={storefrontBlockSlug(presentation.name)}
    >
      <StorefrontBlockBody presentation={presentation} />
    </div>
  );
}
