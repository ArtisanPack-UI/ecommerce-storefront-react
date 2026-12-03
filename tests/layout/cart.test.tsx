import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';

import { sharedProps } from '../../fixtures';
import {
  CartDrawer,
  CartDrawerProvider,
  CartHeaderButton,
  MergePrompt,
  useCartDrawer,
  useRegisterCartDrawer,
  useStorefrontCart,
  useStorefrontTemplate,
} from '../../src';
import { renderWithPage } from '../support/render';

function FakeDrawer(): ReactElement {
  useRegisterCartDrawer();
  const { open } = useCartDrawer();

  return <p>{open ? 'drawer open' : 'drawer closed'}</p>;
}

describe('the cart pieces', () => {
  it('links to the cart with the count', () => {
    renderWithPage(<CartHeaderButton />, {
      props: {
        ecommerceStorefront: sharedProps({ cart: { url: '/shop/cart', count: 3, open: false } }),
      },
    });
    const link = screen.getByRole('link', { name: 'Cart, 3 items' });

    expect(link).toHaveAttribute('aria-controls', 'ecommerce-cart-drawer-content');
    expect(link.querySelector('[data-cart-count]')).toHaveTextContent('3');
  });

  it('opens the drawer instead of following the link when one is on the page', async () => {
    renderWithPage(
      <CartDrawerProvider openRequested={false}>
        <CartHeaderButton />
        <FakeDrawer />
      </CartDrawerProvider>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'Cart, 0 items' }));

    expect(screen.getByText('drawer open')).toBeInTheDocument();
  });

  it('opens the drawer when the shared cart asks', () => {
    const { rerenderWithPage } = renderWithPage(
      <CartDrawerProvider openRequested={false}>
        <FakeDrawer />
      </CartDrawerProvider>,
    );

    expect(screen.getByText('drawer closed')).toBeInTheDocument();

    act(() =>
      rerenderWithPage(
        <CartDrawerProvider openRequested>
          <FakeDrawer />
        </CartDrawerProvider>,
      ),
    );

    expect(screen.getByText('drawer open')).toBeInTheDocument();
  });

  it('draws no link without a cart page, and the stubs draw nothing', () => {
    const { container } = renderWithPage(
      <>
        <CartHeaderButton />
        <CartDrawer />
        <MergePrompt />
      </>,
      {
        props: { ecommerceStorefront: sharedProps({ cart: { url: null, count: 0, open: false } }) },
      },
    );

    expect(container.querySelector('a')).toBeNull();
  });

  it('reads the optional shared props as null until sent', () => {
    function Probe(): ReactElement {
      const cart = useStorefrontCart();
      const template = useStorefrontTemplate();

      return <p>{`${String(cart)} ${String(template)}`}</p>;
    }

    renderWithPage(<Probe />);

    expect(screen.getByText('null null')).toBeInTheDocument();
  });
});
