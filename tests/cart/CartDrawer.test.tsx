import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { cartDrawer, cartLine, cartSummary, sharedProps } from '../../fixtures';
import { CartDrawer, CartDrawerProvider, CartHeaderButton } from '../../src';
import { renderWithPage, type TestPage } from '../support/render';

const ONLY = ['ecommerceStorefront', 'ecommerceStorefrontCart'];

function renderDrawer(page: TestPage = {}, open = true) {
  return renderWithPage(
    <CartDrawerProvider openRequested={open}>
      <CartHeaderButton />
      <CartDrawer />
    </CartDrawerProvider>,
    page,
  );
}

function withCart(count: number, props: Record<string, unknown> = {}): TestPage {
  return {
    props: {
      ecommerceStorefront: sharedProps({ cart: { url: '/shop/cart', count, open: false } }),
      ...props,
    },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('CartDrawer', () => {
  it('asks for its lines when it opens without them, and says it is loading', () => {
    const reload = vi.spyOn(router, 'reload');
    renderDrawer(withCart(3));

    const dialog = screen.getByRole('dialog', { name: 'Your cart' });

    expect(dialog).toHaveAccessibleDescription('3 items');
    expect(within(dialog).getByText('Loading…').parentElement).toHaveAttribute('aria-busy', 'true');
    expect(reload).toHaveBeenCalledWith({ only: ONLY });
  });

  it('draws an empty cart without waiting, with "Continue shopping"', () => {
    renderDrawer(withCart(0));

    const dialog = screen.getByRole('dialog', { name: 'Your cart' });
    const empty = dialog.querySelector('[data-cart-empty]');

    expect(empty).toHaveAttribute('role', 'status');
    expect(empty).toHaveTextContent('Your cart is empty');
    expect(within(dialog).getByRole('link', { name: 'Continue shopping' })).toHaveAttribute(
      'href',
      'https://shop.test/shop',
    );
  });

  it('lists the lines, the free-shipping meter and the footer', () => {
    const reload = vi.spyOn(router, 'reload');
    renderDrawer(withCart(3, { ecommerceStorefrontCart: cartDrawer() }));

    const dialog = screen.getByRole('dialog', { name: 'Your cart' });

    expect(reload).not.toHaveBeenCalled();
    expect(within(dialog).getByText('Add $45.00 more for free shipping')).toBeInTheDocument();
    expect(within(dialog).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '70');

    const lines = dialog.querySelectorAll('[data-cart-line]');

    expect(lines).toHaveLength(3);
    expect(
      within(lines[0] as HTMLElement).getByRole('link', { name: 'Linen shirt' }),
    ).toBeInTheDocument();
    expect(within(lines[0] as HTMLElement).getByText('Size: M · Colour: Sand')).toBeInTheDocument();
    expect(
      within(lines[0] as HTMLElement).getByRole('spinbutton', { name: 'Quantity, Linen shirt' }),
    ).toHaveValue(2);
    expect(within(lines[0] as HTMLElement).getByText('$96.00')).toBeInTheDocument();

    // A free gift: "Free", a badge, no stepper and no remove.
    const gift = lines[2] as HTMLElement;

    expect(within(gift).getByText('Free gift')).toBeInTheDocument();
    expect(within(gift).queryByRole('spinbutton')).toBeNull();
    expect(gift.querySelector('[data-cart-line-total]')).toHaveTextContent('Free');

    expect(dialog.querySelector('[data-cart-subtotal]')).toHaveTextContent('$105.00');
    expect(
      within(dialog).getByText('Shipping and tax are calculated at checkout.'),
    ).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: 'View cart' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/cart',
    );
    expect(within(dialog).getByRole('link', { name: 'Checkout' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/checkout',
    );
  });

  it('says when free shipping is unlocked', () => {
    renderDrawer(
      withCart(3, {
        ecommerceStorefrontCart: cartDrawer({
          freeShipping: { unlocked: true, remaining: null, percent: 100 },
        }),
      }),
    );

    expect(
      screen.getByText("You've unlocked free shipping").closest('[data-cart-free-shipping]'),
    ).toHaveAttribute('data-unlocked');
  });

  it('blocks checkout while a line can’t be bought', () => {
    renderDrawer(
      withCart(1, {
        ecommerceStorefrontCart: cartDrawer({
          ...cartSummary({
            lines: [cartLine({ unsellable: 'This product is no longer available.' })],
            checkoutBlocked: 'unsellable',
          }),
        }),
      }),
    );

    const dialog = screen.getByRole('dialog', { name: 'Your cart' });

    expect(within(dialog).getByText('This product is no longer available.')).toHaveAttribute(
      'data-cart-line-unsellable',
    );
    expect(within(dialog).queryByRole('spinbutton')).toBeNull();
    expect(within(dialog).getByRole('button', { name: 'Remove Linen shirt' })).toBeInTheDocument();
    expect(
      within(dialog).getByText("Remove the items that can't be bought to check out."),
    ).toBeInTheDocument();
    expect(within(dialog).queryByRole('link', { name: 'Checkout' })).toBeNull();
  });

  it('keeps the stepper on a line that asks for more than is left', () => {
    renderDrawer(
      withCart(1, {
        ecommerceStorefrontCart: cartDrawer({
          ...cartSummary({
            lines: [
              cartLine({ quantity: 5, unsellable: 'Only 2 are left in stock.', short: true }),
            ],
            checkoutBlocked: 'short',
          }),
        }),
      }),
    );

    const dialog = screen.getByRole('dialog', { name: 'Your cart' });

    expect(within(dialog).getByText('Only 2 are left in stock.')).toHaveAttribute(
      'data-cart-line-short',
    );
    expect(within(dialog).getByRole('spinbutton')).toHaveValue(5);
    expect(
      within(dialog).getByText('Lower the quantities marked to check out.'),
    ).toBeInTheDocument();
  });

  it('sends a changed quantity with the drawer props, and shows its error', async () => {
    const patch = vi.spyOn(router, 'patch');
    renderDrawer(
      withCart(3, {
        ecommerceStorefrontCart: cartDrawer(),
        errors: { 'quantities.1': 'Only 2 are left in stock.' },
      }),
    );

    expect(screen.getByText('Only 2 are left in stock.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity, Linen shirt' }));

    await waitFor(() =>
      expect(patch).toHaveBeenCalledWith(
        '/shop/cart/lines/1',
        { quantity: 3 },
        { only: ONLY, preserveScroll: true, preserveState: true },
      ),
    );
  });

  it('reloads the cart page too when a change is made on it', async () => {
    const remove = vi.spyOn(router, 'delete');
    renderDrawer({
      ...withCart(3, { ecommerceStorefrontCart: cartDrawer() }),
      component: 'EcommerceStorefront/Cart/Index',
    });

    await userEvent.click(screen.getByRole('button', { name: 'Remove Enamel mug' }));

    expect(remove).toHaveBeenCalledWith(
      '/shop/cart/lines/2',
      expect.objectContaining({
        only: [...ONLY, 'cart', 'estimate', 'feedback', 'sections', 'relatedProducts'],
      }),
    );
  });

  it('removes a line, then offers "Undo" and announces the change', async () => {
    const remove = vi.spyOn(router, 'delete');
    const post = vi.spyOn(router, 'post');
    const { rerenderWithPage } = renderDrawer(
      withCart(3, { ecommerceStorefrontCart: cartDrawer() }),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Remove Enamel mug' }));

    expect(remove).toHaveBeenCalledWith(
      '/shop/cart/lines/2',
      expect.objectContaining({ only: ONLY, preserveScroll: true }),
    );

    act(() =>
      rerenderWithPage(
        <CartDrawerProvider openRequested>
          <CartHeaderButton />
          <CartDrawer />
        </CartDrawerProvider>,
        withCart(2, {
          ecommerceStorefrontCart: cartDrawer({
            feedback: {
              announcement: 'Enamel mug was removed from your cart.',
              removedLine: { name: 'Enamel mug', undoable: true },
              restoredLineId: null,
            },
          }),
        }),
      ),
    );

    const dialog = screen.getByRole('dialog', { name: 'Your cart' });

    expect(within(dialog).getAllByRole('status')[0]).toHaveTextContent(
      'Enamel mug was removed from your cart.',
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Undo' }));

    expect(post).toHaveBeenCalledWith(
      '/shop/cart/undo',
      {},
      expect.objectContaining({ only: ONLY }),
    );
  });

  it('moves focus to the restored line when focus was lost', async () => {
    const lines = withCart(3, { ecommerceStorefrontCart: cartDrawer() });
    const { rerenderWithPage } = renderDrawer(lines);
    const dialog = screen.getByRole('dialog', { name: 'Your cart' });

    // Let the dialog's own opening focus settle before focus is lost, so
    // the change below is the only thing moving it.
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    (document.activeElement as HTMLElement | null)?.blur();

    rerenderWithPage(
      <CartDrawerProvider openRequested>
        <CartHeaderButton />
        <CartDrawer />
      </CartDrawerProvider>,
      withCart(3, {
        ecommerceStorefrontCart: cartDrawer({
          feedback: {
            announcement: 'Enamel mug is back in your cart.',
            removedLine: null,
            restoredLineId: 2,
          },
        }),
      }),
    );

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Remove Enamel mug' })).toHaveFocus(),
    );
  });

  it('opens from the header button and gives it focus back on close', async () => {
    renderDrawer(withCart(3, { ecommerceStorefrontCart: cartDrawer() }), false);

    const button = screen.getByRole('link', { name: 'Cart, 3 items' });

    await userEvent.click(button);

    const dialog = await screen.findByRole('dialog', { name: 'Your cart' });

    await userEvent.click(within(dialog).getByRole('button', { name: 'Close cart' }));

    await waitFor(() => expect(button).toHaveFocus(), { timeout: 3000 });
  });
});
