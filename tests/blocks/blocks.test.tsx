import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import {
  blockProps,
  cartPreviewProps,
  categoryHeader,
  catalogListing,
  checkoutProps,
  presentation,
  searchListing,
  simpleForm,
  tagHeader,
} from '../../fixtures';
import {
  StorefrontBlock,
  StorefrontBlockBody,
  getStorefrontBlock,
  registerStorefrontBlock,
  resetStorefrontBlocks,
  storefrontBlockNames,
  storefrontBlockSlug,
} from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  resetStorefrontBlocks();
});

describe('StorefrontBlock', () => {
  it('wraps a block in the commerce block frame', () => {
    const { container } = renderWithPage(
      <StorefrontBlock presentation={presentation('artisanpack-commerce/product-price')} />,
    );
    const frame = container.firstElementChild;

    expect(frame).toHaveClass('ec-commerce-block');
    expect(frame).toHaveAttribute('data-commerce-block', 'product-price');
    expect(frame?.querySelector('[data-product-price]')).not.toBeNull();
    expect(frame?.querySelector('[data-commerce-sample]')).toBeNull();
  });

  it('puts the sample notice above a sample product', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/product-price', { sample: true })}
      />,
    );

    const notice = document.querySelector('[data-commerce-sample]');

    expect(notice).toHaveClass('ec-block-notice', 'ec-block-notice--sample');
    expect(notice).toHaveTextContent('Sample product');
    expect(notice).toHaveTextContent('Showing the newest product as a sample.');
    expect(notice?.nextElementSibling).toHaveAttribute('data-product-price');
  });

  it('draws nothing for a block with nothing to show or no component', () => {
    const { container } = renderWithPage(
      <>
        <StorefrontBlock presentation={null} />
        <StorefrontBlockBody presentation={null} />
        <StorefrontBlock
          presentation={{
            ...presentation('artisanpack-commerce/product-price'),
            name: 'artisanpack-commerce/gift-card' as never,
          }}
        />
      </>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('draws a registered block of your own', () => {
    registerStorefrontBlock('artisanpack-commerce/gift-card', ({ props }) => (
      <p data-gift-card="">{String((props as { code: string }).code)}</p>
    ));

    renderWithPage(
      <StorefrontBlock
        presentation={{
          name: 'artisanpack-commerce/gift-card' as never,
          attributes: {},
          sample: false,
          interactive: true,
          props: { code: 'GIFT' } as never,
        }}
      />,
    );

    expect(
      document.querySelector('[data-commerce-block="gift-card"] [data-gift-card]'),
    ).toHaveTextContent('GIFT');
    expect(storefrontBlockNames()).toContain('artisanpack-commerce/gift-card');
    expect(storefrontBlockNames()).toHaveLength(13);
  });

  it('knows a component for every built-in block', () => {
    for (const name of Object.keys(blockProps)) {
      expect(getStorefrontBlock(name)).toBeDefined();
    }

    expect(storefrontBlockSlug('artisanpack-commerce/cart-contents')).toBe('cart-contents');
    expect(storefrontBlockSlug('acme/other')).toBe('acme/other');
  });
});

describe('catalog blocks', () => {
  it('draws the Product Grid with its source', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/product-grid', {
          attributes: { source: 'featured' },
        })}
      />,
    );

    expect(document.querySelector('[data-product-grid="featured"]')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Featured' })).toBeInTheDocument();
  });

  it('draws the Category Grid, and nothing without tiles', () => {
    const { rerenderWithPage } = renderWithPage(
      <StorefrontBlock presentation={presentation('artisanpack-commerce/category-grid')} />,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Shop by category' })).toBeInTheDocument();

    rerenderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/category-grid', {
          props: { ...blockProps['artisanpack-commerce/category-grid'], tiles: [] },
        })}
      />,
    );

    expect(document.querySelector('[data-category-grid]')).toBeNull();
  });

  it('draws the whole catalog off a listing page', () => {
    renderWithPage(
      <StorefrontBlock presentation={presentation('artisanpack-commerce/product-catalog')} />,
    );

    expect(document.querySelector('[data-catalog-page]')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'All products' })).toBeInTheDocument();
  });

  it("draws a category page's own listing, its heading stepped down", () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/product-catalog', {
          props: { page: 'category', headingLevel: 2, header: null, listing: null },
        })}
      />,
      {
        component: 'EcommerceStorefront/Catalog/CategoryShow',
        props: { category: categoryHeader, listing: catalogListing() },
      },
    );

    expect(document.querySelector('[data-category-page]')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: categoryHeader.name })).toHaveClass(
      'ec-category-hero__title',
    );
  });

  it("draws a tag page's and the search page's own listing", () => {
    const { rerenderWithPage } = renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/product-catalog', {
          props: { page: 'tag', headingLevel: 1, header: null, listing: null },
        })}
      />,
      { props: { tag: tagHeader, listing: catalogListing() } },
    );

    expect(screen.getByRole('heading', { level: 1, name: tagHeader.name })).toBeInTheDocument();

    rerenderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/product-catalog', {
          props: { page: 'search', headingLevel: 1, header: null, listing: null },
        })}
      />,
      { props: { listing: searchListing() } },
    );

    expect(document.querySelector('[data-search-title]')).not.toBeNull();
  });

  it("draws nothing when the listing page's props are missing", () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/product-catalog', {
          props: { page: 'category', headingLevel: 1, header: null, listing: null },
        })}
      />,
    );

    expect(document.querySelector('[data-commerce-block="product-catalog"]')).toBeEmptyDOMElement();
  });
});

describe('product blocks', () => {
  it('draws the Single Product block with its related products at once', () => {
    renderWithPage(
      <StorefrontBlock presentation={presentation('artisanpack-commerce/single-product')} />,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Linen shirt' })).toBeInTheDocument();
    expect(document.querySelector('[data-related-products="related"] .ec-related')).not.toBeNull();
    expect(document.querySelector('[data-product-reviews="7"]')).not.toBeNull();
  });

  it('draws the gallery and the price', () => {
    renderWithPage(
      <>
        <StorefrontBlock presentation={presentation('artisanpack-commerce/product-gallery')} />
        <StorefrontBlock presentation={presentation('artisanpack-commerce/product-price')} />
      </>,
    );

    expect(
      document.querySelector('[data-commerce-block="product-gallery"] .ec-gallery'),
    ).not.toBeNull();
    expect(document.querySelector('[data-product-price]')).toHaveClass('ec-price');
  });

  it('draws the purchase form with the block button text', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/add-to-cart', {
          props: { ...blockProps['artisanpack-commerce/add-to-cart'], buttonText: 'Buy now' },
        })}
      />,
    );

    expect(screen.getByRole('button', { name: /Buy now/ })).toHaveAttribute('data-add-to-cart');
  });

  it('draws the purchase form without the quantity when the block hides it', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/add-to-cart', {
          props: {
            ...blockProps['artisanpack-commerce/add-to-cart'],
            form: { component: 'simple', props: simpleForm({ showQuantity: false }) },
            showQuantity: false,
          },
        })}
      />,
    );

    expect(screen.getByRole('button', { name: /Add to cart/ })).toBeInTheDocument();
    expect(screen.queryByLabelText('Quantity')).toBeNull();
  });

  it('hides the stepper when the block turns it off, whatever the form says', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/add-to-cart', {
          props: {
            ...blockProps['artisanpack-commerce/add-to-cart'],
            form: { component: 'simple', props: simpleForm({ showQuantity: true }) },
            showQuantity: false,
          },
        })}
      />,
    );

    expect(screen.getByRole('button', { name: /Add to cart/ })).toBeInTheDocument();
    expect(screen.queryByLabelText('Quantity')).toBeNull();
  });

  it("doesn't bring back a stepper the form leaves out", () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/add-to-cart', {
          props: {
            ...blockProps['artisanpack-commerce/add-to-cart'],
            form: { component: 'simple', props: simpleForm({ showQuantity: false }) },
            showQuantity: true,
          },
        })}
      />,
    );

    expect(screen.queryByLabelText('Quantity')).toBeNull();
  });

  it('shows the stepper when both the block and the form allow it', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/add-to-cart', {
          props: {
            ...blockProps['artisanpack-commerce/add-to-cart'],
            form: { component: 'simple', props: simpleForm({ showQuantity: true }) },
            showQuantity: true,
          },
        })}
      />,
    );

    expect(screen.getByLabelText('Quantity')).toBeInTheDocument();
  });

  it('says a product without a purchase form can’t be bought online', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/add-to-cart', {
          props: {
            ...blockProps['artisanpack-commerce/add-to-cart'],
            form: null,
            unavailable: "This product can't be purchased online",
          },
        })}
      />,
    );

    expect(document.querySelector('[data-product-unavailable]')).toHaveTextContent(
      "This product can't be purchased online",
    );
  });

  it('draws the reviews, with and without the form', () => {
    const { rerenderWithPage } = renderWithPage(
      <StorefrontBlock presentation={presentation('artisanpack-commerce/product-reviews')} />,
    );

    expect(screen.getByRole('button', { name: 'Write a review' })).toBeInTheDocument();

    rerenderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/product-reviews', {
          props: { ...blockProps['artisanpack-commerce/product-reviews'], showForm: false },
        })}
      />,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Customer reviews' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Write a review' })).toBeNull();
  });

  it('draws related products and recently viewed rows', () => {
    renderWithPage(
      <>
        <StorefrontBlock presentation={presentation('artisanpack-commerce/related-products')} />
        <StorefrontBlock presentation={presentation('artisanpack-commerce/recently-viewed')} />
      </>,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Related products' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Recently viewed' })).toBeInTheDocument();
  });
});

describe('cart and checkout blocks', () => {
  it("draws the shopper's cart without its title", () => {
    renderWithPage(
      <StorefrontBlock presentation={presentation('artisanpack-commerce/cart-contents')} />,
    );

    expect(document.querySelector('[data-ecommerce-cart]')).not.toBeNull();
    expect(screen.queryByRole('heading', { level: 1, name: 'Your cart' })).toBeNull();
  });

  it('draws the sample cart in an editor preview', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/cart-contents', {
          props: cartPreviewProps,
        })}
      />,
    );

    const preview = document.querySelector('[data-cart-preview]') as HTMLElement;

    expect(within(preview).getByText('Sample cart')).toBeInTheDocument();
    expect(preview.querySelectorAll('[data-cart-preview-line]')).toHaveLength(2);
    expect(within(preview).getByRole('list', { name: 'Items in your cart' })).toBeInTheDocument();
    expect(within(preview).getAllByText('Quantity: 1')).toHaveLength(2);
    expect(within(preview).getByLabelText('Coupon code')).toBeDisabled();
    expect(within(preview).getByRole('button', { name: 'Checkout' })).toBeDisabled();
    expect(within(preview).getByText('Calculated at checkout')).toBeInTheDocument();
    expect(preview.querySelector('[data-cart-preview-cross-sells]')).not.toBeNull();
  });

  it('leaves the coupon and cross-sells out of the preview when the block does', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/cart-contents', {
          props: {
            ...cartPreviewProps,
            showCoupon: false,
            preview: { ...cartPreviewProps.preview!, showCrossSells: false },
          },
        })}
      />,
    );

    expect(screen.queryByLabelText('Coupon code')).toBeNull();
    expect(document.querySelector('[data-cart-preview-cross-sells]')).toBeNull();
  });

  it('previews the checkout steps off the checkout page', () => {
    renderWithPage(
      <StorefrontBlock presentation={presentation('artisanpack-commerce/checkout-steps')} />,
    );

    const preview = document.querySelector('[data-checkout-preview="multi_step"]') as HTMLElement;

    expect(within(preview).getByText('Multi-step')).toBeInTheDocument();
    expect(within(preview).getByRole('list', { name: 'Checkout steps' })).toBeInTheDocument();
    expect(preview.querySelectorAll('[data-checkout-preview-step]')).toHaveLength(4);
    expect(preview.querySelector('.ec-checkout-preview__current')).toHaveTextContent('Contact');
  });

  it('previews the single-page layout as numbered sections', () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/checkout-steps', {
          props: { ...blockProps['artisanpack-commerce/checkout-steps'], layout: 'single_page' },
        })}
      />,
    );

    const steps = document.querySelectorAll('[data-checkout-preview-step]');

    expect(screen.getByText('Single page')).toBeInTheDocument();
    expect(steps).toHaveLength(4);
    expect(steps[0]).toHaveAttribute('aria-current', 'step');
    expect(steps[1]).not.toHaveAttribute('aria-current');
    expect(steps[1]?.querySelector('[data-upcoming]')).not.toBeNull();
    expect(steps[0]?.querySelector('.ec-checkout-preview__marker')).toHaveTextContent('1');
  });

  it("draws the checkout page's checkout in the block's layout", () => {
    renderWithPage(
      <StorefrontBlock
        presentation={presentation('artisanpack-commerce/checkout-steps', {
          props: { ...blockProps['artisanpack-commerce/checkout-steps'], layout: 'single_page' },
        })}
      />,
      {
        component: 'EcommerceStorefront/Checkout/Index',
        props: checkoutProps() as unknown as Record<string, unknown>,
      },
    );

    expect(document.querySelector('[data-ecommerce-checkout]')).toHaveAttribute(
      'data-checkout-layout',
      'single_page',
    );
    expect(document.querySelector('[data-checkout-preview]')).toBeNull();
  });
});
