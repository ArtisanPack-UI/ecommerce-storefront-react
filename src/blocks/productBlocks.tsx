/**
 * The product commerce blocks: Single Product, Product Gallery, Price,
 * Add-to-Cart Button, Reviews, Related Products and Recently Viewed.
 *
 * Each draws the product page's own component, as the Livewire blocks do.
 *
 * @since 1.0.0
 */

import {
  __,
  type ProductShowProps,
  type StorefrontAddToCartBlockProps,
  type StorefrontGallery,
  type StorefrontProductPriceBlockProps,
  type StorefrontProductReviewsBlockProps,
  type StorefrontRecentlyViewed,
  type StorefrontRelatedProducts,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert } from '@artisanpack-ui/react';
import { useMemo, type ReactElement } from 'react';

import { Gallery } from '../components/Gallery';
import { Price } from '../components/Price';
import ProductShow from '../pages/Product/Show';
import { registerProductBuiltIns } from '../product/builtIns';
import { PurchaseFormContext } from '../product/PurchaseFormContext';
import { RecentlyViewed } from '../product/sections/RecentlyViewed';
import { RelatedProductsRow } from '../product/sections/RelatedProducts';
import { Reviews } from '../product/sections/Reviews';
import { getRegistries } from '../registries';
import { useStorefrontPage } from '../useStorefront';
import { BlockPage } from './BlockPage';
import type { StorefrontBlockComponentProps } from './types';

registerProductBuiltIns();

/**
 * The Single Product block: the whole product page. Its sections read the
 * block's props as the page's, so the related products show at once.
 *
 * @since 1.0.0
 *
 * @param props - The product page's props.
 * @returns The product.
 */
export function SingleProductBlock({
  props,
}: StorefrontBlockComponentProps<ProductShowProps>): ReactElement {
  return (
    <BlockPage props={props as unknown as Record<string, unknown>}>
      <ProductShow {...props} />
    </BlockPage>
  );
}

/**
 * The Product Gallery block: the product's images.
 *
 * @since 1.0.0
 *
 * @param props - The gallery.
 * @returns The gallery.
 */
export function ProductGalleryBlock({
  props,
}: StorefrontBlockComponentProps<StorefrontGallery>): ReactElement {
  return (
    <Gallery
      items={props.items}
      name={props.name}
      active={props.active}
      thumbnails={props.thumbnails}
      zoom={props.zoom}
    />
  );
}

/**
 * The Price block: the product's price at the product page's size.
 *
 * @since 1.0.0
 *
 * @param props - The price.
 * @returns The price.
 */
export function ProductPriceBlock({
  props,
}: StorefrontBlockComponentProps<StorefrontProductPriceBlockProps>): ReactElement {
  return <Price price={props.price} size={props.size} data-product-price="" />;
}

/**
 * The Add-to-Cart Button block: the product's purchase form from the
 * `productForms` registry, or a neutral notice when its type has none. The
 * block's `showQuantity` can hide the form's stepper, never bring back one
 * the form leaves out.
 *
 * @since 1.0.0
 *
 * @param props - The form, the product and the button text.
 * @returns The form.
 */
export function AddToCartBlock({
  props,
}: StorefrontBlockComponentProps<StorefrontAddToCartBlockProps>): ReactElement | null {
  const { product, form, showQuantity, buttonText, unavailable } = props;
  const context = useMemo(
    () => ({
      productName: product.name,
      productUrl: product.url,
      variantId: null,
      announcement: null,
      notifySubscribed: false,
      buttonText,
    }),
    [product.name, product.url, buttonText],
  );

  if (null === form) {
    return (
      <Alert
        color="neutral"
        icon="info"
        title={unavailable ?? __("This product can't be purchased online")}
        data-product-unavailable=""
      />
    );
  }

  const Form = getRegistries().productForms.get(form.component)?.component;

  return undefined === Form ? null : (
    <PurchaseFormContext.Provider value={context}>
      <Form
        key={`${form.component}-${product.id}`}
        {...form.props}
        showQuantity={showQuantity && false !== form.props.showQuantity}
      />
    </PurchaseFormContext.Provider>
  );
}

/**
 * The Reviews block: the product's reviews, with or without the form.
 *
 * @since 1.0.0
 *
 * @param props - The product, its reviews and whether to offer the form.
 * @returns The reviews.
 */
export function ProductReviewsBlock({
  props,
}: StorefrontBlockComponentProps<StorefrontProductReviewsBlockProps>): ReactElement {
  return <Reviews {...props.reviews} productId={props.product.id} allowForm={props.showForm} />;
}

/**
 * The Related Products block: related products, upsells or cross-sells.
 *
 * @since 1.0.0
 *
 * @param props - The suggestions.
 * @returns The row.
 */
export function RelatedProductsBlock({
  props,
}: StorefrontBlockComponentProps<StorefrontRelatedProducts>): ReactElement {
  return <RelatedProductsRow related={props} />;
}

/**
 * A whole-number attribute, or null.
 *
 * @param value - The attribute.
 * @returns The number.
 */
function numberAttribute(value: unknown): number | null {
  return 'number' === typeof value && Number.isInteger(value) && value > 0 ? value : null;
}

/**
 * The Recently Viewed block: the shopper's recently viewed products. It
 * shows the row its props carry, then loads it again from the
 * `recently-viewed` route with the block's settings, as the product page's
 * section does, so a page restored from history (or a cached page) shows
 * the shopper's history as it is now.
 *
 * @since 1.0.0
 *
 * @param props - The row, and the block's limit, columns and heading.
 * @returns The row.
 */
export function RecentlyViewedBlock({
  props,
  attributes,
}: StorefrontBlockComponentProps<StorefrontRecentlyViewed>): ReactElement {
  const product = useStorefrontPage().props.product as { id?: unknown } | null | undefined;
  const heading = attributes.heading;

  return (
    <RecentlyViewed
      data={props}
      refresh
      productId={'number' === typeof product?.id ? product.id : null}
      limit={numberAttribute(attributes.limit)}
      columns={numberAttribute(attributes.columns)}
      heading={'string' === typeof heading && '' !== heading.trim() ? heading : null}
    />
  );
}
