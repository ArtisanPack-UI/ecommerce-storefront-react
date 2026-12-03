/**
 * Commerce block presentations, shaped like ecommerce-storefront-inertia's
 * `StorefrontBlock::present()`.
 */

import type {
  StorefrontBlockName,
  StorefrontBlockPresentation,
  StorefrontBlockPropsMap,
  StorefrontTemplate,
} from '@artisanpack-ui/ecommerce-storefront-core';

import { cartPageProps, money } from './cart';
import { categoryTiles, image, prices } from './catalog';
import { catalogHeader, catalogListing, productGrid } from './listing';
import { productShow, recentlyViewed, relatedProducts, reviews, simpleForm } from './product';

/** Every block's props, populated. */
export const blockProps: StorefrontBlockPropsMap = {
  'artisanpack-commerce/product-grid': productGrid,
  'artisanpack-commerce/category-grid': {
    heading: 'Shop by category',
    columns: 3,
    showCounts: true,
    showImages: true,
    tiles: categoryTiles,
  },
  'artisanpack-commerce/related-products': relatedProducts.related!,
  'artisanpack-commerce/recently-viewed': recentlyViewed,
  'artisanpack-commerce/single-product': productShow(),
  'artisanpack-commerce/product-gallery': productShow().gallery,
  'artisanpack-commerce/product-price': { price: prices.sale!, size: 'lg' },
  'artisanpack-commerce/add-to-cart': {
    product: { id: 7, name: 'Linen shirt', url: productShow().product.url },
    form: { component: 'simple', props: simpleForm() },
    showQuantity: true,
    buttonText: null,
    unavailable: null,
  },
  'artisanpack-commerce/product-reviews': {
    product: { id: 7, name: 'Linen shirt' },
    reviews: reviews(),
    showForm: true,
  },
  'artisanpack-commerce/product-catalog': {
    page: 'catalog',
    headingLevel: 1,
    header: catalogHeader,
    listing: catalogListing(),
  },
  'artisanpack-commerce/cart-contents': {
    ...cartPageProps({ showTitle: false }),
    preview: null,
  },
  'artisanpack-commerce/checkout-steps': {
    layout: 'multi_step',
    layoutOverride: null,
    steps: [
      { key: 'contact', label: 'Contact' },
      { key: 'address', label: 'Address' },
      { key: 'shipping', label: 'Shipping' },
      { key: 'payment', label: 'Payment' },
    ],
  },
};

/** The Cart Contents block's editor preview props. */
export const cartPreviewProps: Extract<
  StorefrontBlockPropsMap['artisanpack-commerce/cart-contents'],
  { cart: null }
> = {
  cart: null,
  showTitle: false,
  showCoupon: true,
  preview: {
    lines: [
      { name: 'Linen shirt', image: image('Linen shirt'), unit: money(4800), total: money(4800) },
      { name: 'Wool scarf', image: null, unit: money(3200), total: money(3200) },
    ],
    subtotal: money(8000),
    showCrossSells: true,
  },
};

/**
 * A block's presentation. Pass `props` or other keys to override.
 */
export function presentation<TName extends StorefrontBlockName>(
  name: TName,
  overrides: Partial<StorefrontBlockPresentation<TName>> = {},
): StorefrontBlockPresentation<TName> {
  return {
    name,
    attributes: {},
    sample: false,
    interactive: false,
    props: blockProps[name] as StorefrontBlockPropsMap[TName],
    ...overrides,
  };
}

/** A product template: a heading, then a Product Grid block and a block with nothing to show. */
export const productTemplate: StorefrontTemplate = {
  slug: 'single-product',
  theme: 'storefront',
  blocks: [
    {
      name: 'core/group',
      attributes: { className: 'ec-template' },
      innerBlocks: [
        { name: 'core/heading', attributes: { content: 'Featured' } },
        {
          clientId: 'ec-block-1',
          name: 'artisanpack-commerce/product-grid',
          attributes: { source: 'featured' },
        },
        { clientId: 'ec-block-2', name: 'artisanpack-commerce/recently-viewed', attributes: {} },
      ],
    },
  ],
  blockProps: {
    'ec-block-1': presentation('artisanpack-commerce/product-grid', {
      attributes: { source: 'featured' },
      interactive: true,
    }),
    'ec-block-2': null,
  },
};
