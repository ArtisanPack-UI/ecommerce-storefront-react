import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { backInStock, pageProps, productShow, simpleForm, variableForm } from '../../fixtures';
import { getRegistries, resolveEcommerceStorefrontPage, type SoldOutNoticeProps } from '../../src';
import ProductShow from '../../src/pages/Product/Show';
import { renderWithPage } from '../support/render';

function renderShow(overrides = {}) {
  const props = productShow(overrides);

  return renderWithPage(<ProductShow {...props} />, {
    props: pageProps(props as unknown as Record<string, unknown>),
    url: '/shop/products/linen-shirt',
    component: 'EcommerceStorefront/Product/Show',
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Product/Show', () => {
  it('is served by the resolver, in the storefront layout', async () => {
    const Page = await resolveEcommerceStorefrontPage('EcommerceStorefront/Product/Show');

    expect(typeof Page.layout).toBe('function');
  });

  it('draws the breadcrumbs, gallery and summary', () => {
    const { container } = renderShow();

    const article = screen.getByRole('article', { name: 'Linen shirt' });

    expect(article).toHaveAttribute('data-product-page', '7');
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Linen shirt' })).toHaveAttribute(
      'id',
      'ec-product-7-name',
    );
    expect(container.querySelector('a[data-product-category]')).toHaveTextContent('Shirts');
    expect(container.querySelector('[data-product-price]')).toHaveTextContent('$48.00');
    expect(container.querySelector('[data-product-short-description]')).toHaveTextContent(
      'A breezy shirt in washed linen.',
    );
    expect(container.querySelector('[data-product-stock]')).toHaveTextContent('In stock');
    expect(container.querySelector('[data-product-sku] code')).toHaveTextContent('LIN-001');
    expect(screen.getByText('Free shipping over $75.00')).toBeInTheDocument();
  });

  it('draws the purchase form from the registry', () => {
    renderShow();

    const form = document.querySelector<HTMLElement>('[data-purchase-form="simple"]');

    expect(form).not.toBeNull();
    expect(within(form!).getByRole('button', { name: /Add to cart/ })).toBeInTheDocument();
  });

  it('draws a satellite form registered for its product type', () => {
    getRegistries().productForms.register(
      'subscription',
      ({ productId }: { productId: number }) => <p>Subscribe to {productId}</p>,
    );

    renderShow({ form: { component: 'subscription', props: simpleForm() } });

    expect(screen.getByText('Subscribe to 7')).toBeInTheDocument();
  });

  it("says a product without a form can't be bought online", () => {
    renderShow({ form: null });

    expect(screen.getByText("This product can't be purchased online")).toBeInTheDocument();
  });

  it('shows the sold-out notice from the sections registry', () => {
    renderShow({
      form: { component: 'simple', props: simpleForm({ canAdd: false, backInStock }) },
      soldOut: { component: 'sold-out' },
    });

    expect(screen.getByText('This item is sold out')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notify me' })).toBeInTheDocument();
  });

  it("hands a sold-out notice of the host's the product's id", () => {
    getRegistries().productSections.register(
      'preorder-notice',
      ({ productId }: SoldOutNoticeProps) => <p>Pre-order {productId}</p>,
    );

    renderShow({ soldOut: { component: 'preorder-notice' } });

    expect(screen.getByText('Pre-order 7')).toBeInTheDocument();
  });

  it('draws the details accordion with the description open', () => {
    renderShow();

    const details = screen.getByRole('region', { name: 'Product details' });

    expect(within(details).getByRole('button', { name: 'Description' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(within(details).getByRole('button', { name: 'Specifications' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('leaves the details out without any', () => {
    renderShow({ description: null, specifications: [], shippingReturns: null });

    expect(screen.queryByRole('heading', { name: 'Product details' })).toBeNull();
  });

  it('draws the sections in order, skipping unregistered ones', () => {
    const { container } = renderShow({
      sections: [
        ...productShow().sections,
        { key: 'size-guide', component: 'size-guide', props: {} },
      ],
    });

    expect(
      [...container.querySelectorAll('[data-product-section]')].map((section) =>
        section.getAttribute('data-product-section'),
      ),
    ).toEqual(['reviews', 'upsells', 'related']);
    expect(screen.getByRole('heading', { name: 'You may also like' })).toBeInTheDocument();
  });

  it('gives the variable form the page URL and variant', () => {
    renderShow({ form: { component: 'variable', props: variableForm() } });

    expect(document.querySelector('[data-purchase-form="variable"]')).not.toBeNull();
  });

  it('shows the gallery image of a new variant', () => {
    const listener = vi.fn();
    window.addEventListener('ecommerce-gallery-show', listener);
    const props = productShow();
    const { rerenderWithPage } = renderShow();

    const next = { ...props, gallery: { ...props.gallery, active: 1 } };
    rerenderWithPage(<ProductShow {...next} />, {
      props: pageProps(next as unknown as Record<string, unknown>),
    });

    expect((listener.mock.calls[0]![0] as CustomEvent).detail).toEqual({
      scope: 'product-7',
      url: props.gallery.items[1]!.url,
    });
    window.removeEventListener('ecommerce-gallery-show', listener);
  });
});
