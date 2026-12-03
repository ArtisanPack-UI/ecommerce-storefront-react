import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import {
  cartLine,
  cartPageProps,
  cartSummary,
  emptyCartSummary,
  sharedProps,
  shippingRates,
} from '../../fixtures';
import {
  Cart,
  getRegistries,
  getStorefrontToaster,
  resolveEcommerceStorefrontPage,
} from '../../src';
import type { CartProps } from '../../src';
import { storefrontLayout } from '../../src/layout/StorefrontLayout';
import { RelatedProducts } from '../../src/product/sections/RelatedProducts';
import { renderWithPage, type TestPage } from '../support/render';

function page(props: Record<string, unknown> = {}): TestPage {
  return {
    props: {
      ecommerceStorefront: sharedProps({
        cart: { url: 'https://shop.test/shop/cart', count: 3, open: false },
      }),
      ...props,
    },
  };
}

function renderCart(overrides: Partial<CartProps> = {}, extra: Record<string, unknown> = {}) {
  return renderWithPage(<Cart {...cartPageProps(overrides)} />, page(extra));
}

function answer(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Cart', () => {
  it('draws an empty cart as a card with "Continue shopping"', () => {
    const { container } = renderCart({ cart: emptyCartSummary });

    expect(screen.getByRole('heading', { level: 1, name: 'Your cart' })).toBeInTheDocument();
    expect(container.querySelector('[data-cart-item-count]')).toBeNull();

    const empty = container.querySelector('[data-cart-empty]') as HTMLElement;

    expect(empty).toHaveClass('ec-empty-state-card');
    expect(within(empty).getByRole('status')).toHaveTextContent('Your cart is empty');
    expect(within(empty).getByRole('link', { name: 'Continue shopping' })).toHaveAttribute(
      'href',
      'https://shop.test/shop',
    );
    expect(container.querySelector('[data-cart-summary]')).toBeNull();
  });

  it('lists the lines beside the order summary', () => {
    const { container } = renderCart();

    expect(screen.getByText('3 items')).toHaveAttribute('data-cart-item-count');
    expect(screen.getByRole('heading', { level: 2, name: 'Items in your cart' })).toHaveClass(
      'apui-sr-only',
    );

    const lines = container.querySelectorAll('[data-cart-line]');

    expect(lines).toHaveLength(3);

    const shirt = lines[0] as HTMLElement;

    expect(shirt.querySelector('[data-cart-line-total]')).toHaveTextContent('Line total:$96.00');
    expect(within(shirt).getByText('Price each:').parentElement).toHaveTextContent(
      'Price each:$48.00 each',
    );
    expect(within(shirt).getByRole('button', { name: 'Remove Linen shirt' })).toHaveAttribute(
      'data-cart-line-remove',
    );

    const gift = lines[2] as HTMLElement;

    expect(gift.querySelector('[data-cart-line-total]')).toHaveTextContent('Free');
    expect(within(gift).queryByRole('spinbutton')).toBeNull();
    expect(within(gift).queryByRole('button')).toBeNull();

    expect(screen.getByRole('link', { name: 'Continue shopping' })).toHaveAttribute(
      'data-cart-continue',
    );

    const summary = screen.getByRole('region', { name: 'Order summary' });

    expect(summary.querySelector('[data-cart-coupon-code]')).toHaveTextContent('SPRING10');
    expect(summary.querySelector('[data-cart-total]')).toHaveTextContent('$94.50');
    expect(within(summary).getByRole('link', { name: 'Checkout' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/checkout',
    );
    expect(
      within(summary).getByText('Taxes are estimated until you enter your address.'),
    ).toBeInTheDocument();
  });

  it('disables checkout and says why while a line can’t be bought', () => {
    renderCart({
      cart: cartSummary({
        lines: [cartLine({ unsellable: 'This product is no longer available.' })],
        checkoutBlocked: 'unsellable',
      }),
    });

    const checkout = screen.getByRole('button', { name: 'Checkout' });

    expect(checkout).toBeDisabled();
    expect(checkout).toHaveAccessibleDescription(
      "Remove the items that can't be bought to check out.",
    );
    expect(screen.queryByRole('spinbutton')).toBeNull();
    expect(screen.getByRole('button', { name: 'Remove Linen shirt' })).toHaveTextContent('Remove');
  });

  it('sends a quantity once the shopper leaves the stepper', async () => {
    const patch = vi.spyOn(router, 'patch');
    renderCart({}, { errors: { 'quantities.2': 'Only 4 are left in stock.' } });

    expect(screen.getByText('Only 4 are left in stock.')).toBeInTheDocument();

    const input = screen.getByRole('spinbutton', { name: 'Quantity, Linen shirt' });

    await userEvent.clear(input);
    await userEvent.type(input, '4');
    await userEvent.click(document.body);

    expect(patch).toHaveBeenCalledTimes(1);
    expect(patch).toHaveBeenCalledWith(
      '/shop/cart/lines/1',
      { quantity: 4 },
      { preserveScroll: true, preserveState: true },
    );
  });

  it('removes a line, announces it and offers "Undo"', async () => {
    const remove = vi.spyOn(router, 'delete');
    const post = vi.spyOn(router, 'post');
    const { rerenderWithPage, container } = renderCart();

    await userEvent.click(screen.getByRole('button', { name: 'Remove Enamel mug' }));

    expect(remove).toHaveBeenCalledWith(
      '/shop/cart/lines/2',
      expect.objectContaining({ preserveScroll: true }),
    );

    const feedback = {
      announcement: 'Enamel mug was removed from your cart.',
      removedLine: { name: 'Enamel mug', undoable: true },
      restoredLineId: null,
    };

    const remaining = cartSummary({ lines: [cartLine({ quantity: 2 })], count: 2 });

    act(() => rerenderWithPage(<Cart {...cartPageProps({ cart: remaining, feedback })} />, page()));

    expect(container.querySelector('[data-cart-announcement]')).toHaveTextContent(
      'Enamel mug was removed from your cart.',
    );
    expect(container.querySelector('[data-cart-undo]')).toHaveTextContent(
      'Enamel mug was removed from your cart.',
    );

    // The removed line's button had focus and is gone, so "Undo" takes it.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus());

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));

    expect(post).toHaveBeenCalledWith(
      '/shop/cart/undo',
      {},
      expect.objectContaining({ preserveScroll: true }),
    );
  });

  it('moves focus to a restored line', async () => {
    renderCart({
      feedback: { announcement: 'Enamel mug is back.', removedLine: null, restoredLineId: 2 },
    });
    (document.activeElement as HTMLElement | null)?.blur();

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Remove Enamel mug' })).toHaveFocus(),
    );
  });

  it('applies and removes a coupon, and shows its error', async () => {
    const post = vi.spyOn(router, 'post');
    const remove = vi.spyOn(router, 'delete');
    renderCart({}, { errors: { code: 'This coupon has expired.' } });

    const field = screen.getByRole('textbox', { name: 'Coupon code' });

    expect(field).toHaveAccessibleDescription('This coupon has expired.');

    await userEvent.type(field, 'WINTER');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(post).toHaveBeenCalledWith(
      '/shop/cart/coupon',
      { code: 'WINTER' },
      expect.objectContaining({ preserveScroll: true, preserveState: true }),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Remove coupon SPRING10' }));

    expect(remove).toHaveBeenCalledWith(
      '/shop/cart/coupon',
      expect.objectContaining({ data: { code: 'SPRING10' } }),
    );
  });

  it('hides the coupon form and the estimate when the page says so', () => {
    const { container } = renderCart({
      showCoupon: false,
      showTitle: false,
      cart: cartSummary({ requiresShipping: false }),
    });

    expect(container.querySelector('[data-cart-coupon]')).toBeNull();
    expect(container.querySelector('[data-cart-estimate-disclosure]')).toBeNull();
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    expect(screen.queryByText('Taxes are estimated until you enter your address.')).toBeNull();
  });

  it('quotes shipping rates and chooses one', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        answer(200, { rates: shippingRates, announcement: '2 shipping options found.' }),
      );
    const post = vi.spyOn(router, 'post');
    const { container } = renderCart();

    await userEvent.click(screen.getByText('Estimate shipping'));
    await userEvent.type(screen.getByRole('textbox', { name: 'ZIP code' }), '94110');
    await userEvent.click(screen.getByRole('button', { name: 'Get shipping rates' }));

    const [url, init] = fetch.mock.calls[0]!;

    expect(url).toBe('/shop/cart/shipping-rates');
    expect(JSON.parse(String(init?.body))).toEqual({
      country: 'US',
      region: '',
      postcode: '94110',
    });

    const rates = await screen.findByRole('group', { name: 'Shipping option' });

    expect(container.querySelector('[data-cart-announcement]')).toHaveTextContent(
      '2 shipping options found.',
    );
    expect(container.querySelector('[data-cart-estimate-disclosure]')).toHaveAttribute('open');

    await userEvent.click(within(rates).getByRole('radio', { name: /Express/ }));

    expect(post).toHaveBeenCalledWith(
      '/shop/cart/shipping',
      { country: 'US', region: '', postcode: '94110', rate: 'express' },
      { preserveScroll: true, preserveState: true },
    );
  });

  it('says when no rate fits, and shows field errors from the quote', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        answer(200, { rates: [], announcement: 'No shipping options for this address.' }),
      )
      .mockResolvedValueOnce(answer(422, { errors: { postcode: ['Enter a valid ZIP code.'] } }));
    renderCart();

    await userEvent.click(screen.getByText('Estimate shipping'));
    await userEvent.click(screen.getByRole('button', { name: 'Get shipping rates' }));

    expect(
      await screen.findByText('No shipping options for this address.', {
        selector: 'p[data-cart-estimate-none]',
      }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Get shipping rates' }));

    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'ZIP code' })).toHaveAccessibleDescription(
        'Enter a valid ZIP code.',
      ),
    );
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('shows the throttle toast from a 429 quote', async () => {
    const create = vi.spyOn(getStorefrontToaster(), 'create');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      answer(429, {
        rates: null,
        announcement: 'Slow down',
        toasts: [{ title: 'Slow down', description: 'Too many attempts.', color: 'warning' }],
      }),
    );
    renderCart();

    await userEvent.click(screen.getByText('Estimate shipping'));
    await userEvent.click(screen.getByRole('button', { name: 'Get shipping rates' }));

    await waitFor(() =>
      expect(create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Slow down' })),
    );
    expect(screen.queryByRole('group', { name: 'Shipping option' })).toBeNull();
  });

  it("loads a new country's regions", async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      answer(200, {
        country: 'CA',
        regions: [{ value: 'ON', label: 'Ontario' }],
        regionLabel: 'Province',
        postcodeLabel: 'Postal code',
        postcodeRequired: true,
        postcodeHint: null,
      }),
    );
    renderCart();

    await userEvent.click(screen.getByText('Estimate shipping'));
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Country' }), 'CA');

    expect(await screen.findByRole('textbox', { name: 'Postal code' })).toBeInTheDocument();
    expect(String(fetch.mock.calls[0]![0])).toBe(
      'https://shop.test/shop/address-format?country=CA',
    );
  });

  // Pages load on demand, so the cart registers its cross-sells itself: a
  // shopper may reach it before any product page.
  it('registers the related products as its built-in cross-sells section', () => {
    expect(getRegistries().cartSections.get('related-products')?.component).toBe(RelatedProducts);
  });

  it('draws each section with its registered component, and nothing for an unknown one', () => {
    function GiftMessage({
      message,
      sectionKey,
    }: {
      message: string;
      sectionKey: string;
    }): ReactElement {
      return <p>{`${sectionKey}: ${message}`}</p>;
    }

    getRegistries().cartSections.register('gift-message', GiftMessage);

    const { container } = renderCart({
      sections: [
        { key: 'gift', component: 'gift-message', props: { message: 'Happy birthday' } },
        { key: 'mystery', component: 'mystery', props: {} },
      ],
    });

    expect(container.querySelector('[data-cart-section="gift"]')).toHaveTextContent(
      'gift: Happy birthday',
    );
    expect(container.querySelector('[data-cart-section="mystery"]')).toBeNull();
  });
});

describe('EcommerceStorefront/Cart/Index', () => {
  it('draws the cart in the storefront layout', async () => {
    const Page = await resolveEcommerceStorefrontPage('EcommerceStorefront/Cart/Index');

    expect(Page.layout).toBe(storefrontLayout);

    renderWithPage(<Page {...cartPageProps()} {...page().props} />, page());

    expect(screen.getByRole('heading', { level: 1, name: 'Your cart' })).toBeInTheDocument();
  });
});
