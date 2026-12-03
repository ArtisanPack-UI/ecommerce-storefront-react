import type { StorefrontBlockName } from '@artisanpack-ui/ecommerce-storefront-core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, type ReactElement } from 'react';
import { expect, within } from 'storybook/test';

import {
  blockProps,
  cartPreviewProps,
  categoryHeader,
  catalogListing,
  checkoutProps,
  pageProps,
  presentation,
} from '../../fixtures';
import { configureStorefrontBlocks, resetStorefrontBlockSettings } from './blockRoot';
import { hydrateStorefrontBlocks } from './islands';
import { StorefrontBlock } from './StorefrontBlock';

const meta: Meta = {
  title: 'Visual editor/Blocks',
  parameters: { inertiaPage: { props: pageProps() } },
};

export default meta;

type Story = StoryObj;

const block = (name: StorefrontBlockName, overrides = {}): Story => ({
  render: () => <StorefrontBlock presentation={presentation(name, overrides)} />,
});

export const ProductGrid: Story = block('artisanpack-commerce/product-grid', {
  attributes: { source: 'featured' },
});
export const CategoryGrid: Story = block('artisanpack-commerce/category-grid');
export const RelatedProducts: Story = block('artisanpack-commerce/related-products');
export const RecentlyViewed: Story = block('artisanpack-commerce/recently-viewed');
export const SingleProduct: Story = block('artisanpack-commerce/single-product');
export const SingleProductSample: Story = block('artisanpack-commerce/single-product', {
  sample: true,
});
export const ProductGallery: Story = block('artisanpack-commerce/product-gallery');
export const ProductPrice: Story = block('artisanpack-commerce/product-price');
export const AddToCart: Story = block('artisanpack-commerce/add-to-cart', {
  props: { ...blockProps['artisanpack-commerce/add-to-cart'], buttonText: 'Buy now' },
});
export const AddToCartUnavailable: Story = block('artisanpack-commerce/add-to-cart', {
  props: {
    ...blockProps['artisanpack-commerce/add-to-cart'],
    form: null,
    unavailable: "This product can't be purchased online",
  },
});
export const ProductReviews: Story = block('artisanpack-commerce/product-reviews');
export const ProductReviewsWithoutForm: Story = block('artisanpack-commerce/product-reviews', {
  props: { ...blockProps['artisanpack-commerce/product-reviews'], showForm: false },
});
export const ProductCatalog: Story = block('artisanpack-commerce/product-catalog');
export const ProductCatalogOnCategoryPage: Story = {
  ...block('artisanpack-commerce/product-catalog', {
    props: { page: 'category', headingLevel: 2, header: null, listing: null },
  }),
  parameters: {
    inertiaPage: { props: pageProps({ category: categoryHeader, listing: catalogListing() }) },
  },
};
export const ProductCatalogEmpty: Story = block('artisanpack-commerce/product-catalog', {
  props: {
    ...blockProps['artisanpack-commerce/product-catalog'],
    listing: catalogListing({ products: [], total: 0 }),
  },
});
export const CartContents: Story = block('artisanpack-commerce/cart-contents');
export const CartContentsPreview: Story = {
  ...block('artisanpack-commerce/cart-contents', { props: cartPreviewProps }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Checkout' })).toBeDisabled();
  },
};
export const CheckoutStepsPreview: Story = block('artisanpack-commerce/checkout-steps');
export const CheckoutStepsSinglePagePreview: Story = block('artisanpack-commerce/checkout-steps', {
  props: { ...blockProps['artisanpack-commerce/checkout-steps'], layout: 'single_page' },
});
export const CheckoutStepsOnCheckoutPage: Story = {
  ...block('artisanpack-commerce/checkout-steps', {
    props: { ...blockProps['artisanpack-commerce/checkout-steps'], layout: 'single_page' },
  }),
  parameters: {
    inertiaPage: {
      component: 'EcommerceStorefront/Checkout/Index',
      props: pageProps(checkoutProps() as unknown as Record<string, unknown>),
    },
  },
};
export const NothingToShow: Story = {
  render: () => <StorefrontBlock presentation={null} />,
};

/** The server's island markup, hydrated on mount with props from a stand-in `blocks.props`. */
function Island(): ReactElement {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;

    if (null === element) {
      return;
    }

    element.innerHTML = `<div class="ec-commerce-block ec-commerce-block--product-grid" data-commerce-block="product-grid" data-ec-block="artisanpack-commerce/product-grid" data-ec-block-attributes="{}" data-ec-block-props="${JSON.stringify(
      blockProps['artisanpack-commerce/product-grid'],
    )
      .replace(/&/g, '&amp;')
      .replace(
        /"/g,
        '&quot;',
      )}" data-ec-block-interactive><div class="ec-commerce-block__fallback" data-ec-block-fallback><h2 class="ec-commerce-block__heading">Featured</h2></div></div>`;

    // The island's props come from the `blocks.props` route: answer it here.
    const realFetch = window.fetch;

    window.fetch = async (input, init) =>
      String(input).startsWith('/shop/blocks/props')
        ? new Response(
            JSON.stringify({
              block: presentation('artisanpack-commerce/product-grid', { interactive: true }),
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          )
        : realFetch(input, init);
    configureStorefrontBlocks({ storefrontUrl: '/shop' });

    const dispose = hydrateStorefrontBlocks(element);

    return () => {
      dispose();
      window.fetch = realFetch;
      resetStorefrontBlockSettings();
    };
  }, []);

  return <div ref={root} />;
}

export const HydratedIsland: Story = { render: () => <Island /> };

export const Dark: Story = { ...SingleProduct, globals: { theme: 'dark' } };

export const RightToLeft: Story = { ...CartContentsPreview, globals: { dir: 'rtl' } };
