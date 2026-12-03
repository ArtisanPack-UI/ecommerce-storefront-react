import type { Meta, StoryObj } from '@storybook/react-vite';

import { cartLine, cartPageProps, cartSummary, emptyCartSummary, pageProps } from '../../fixtures';
import { Cart } from './Cart';

const shared = { cart: { url: '/shop/cart', count: 3, open: false } };

const meta: Meta<typeof Cart> = {
  title: 'Cart/Cart page',
  component: Cart,
  parameters: { inertiaPage: { props: pageProps({}, shared) } },
  args: cartPageProps(),
};

export default meta;

type Story = StoryObj<typeof Cart>;

export const Populated: Story = {};

export const Empty: Story = { args: { cart: emptyCartSummary } };

export const AfterARemoval: Story = {
  args: {
    cart: cartSummary({ lines: [cartLine({ quantity: 2 })], count: 2 }),
    feedback: {
      announcement: 'Enamel mug was removed from your cart.',
      removedLine: { name: 'Enamel mug', undoable: true },
      restoredLineId: null,
    },
  },
};

export const Errors: Story = {
  parameters: {
    inertiaPage: {
      props: {
        ...pageProps({}, shared),
        errors: { code: 'This coupon has expired.', 'quantities.1': 'Only 2 are left in stock.' },
      },
    },
  },
};

export const CheckoutBlocked: Story = {
  args: {
    cart: cartSummary({
      lines: [
        cartLine({ quantity: 5, unsellable: 'Only 2 are left in stock.', short: true }),
        cartLine({
          id: 2,
          name: 'Enamel mug',
          options: [],
          unsellable: 'This product is no longer available.',
        }),
      ],
      checkoutBlocked: 'unsellable',
    }),
  },
};

export const NothingShips: Story = {
  args: { cart: cartSummary({ requiresShipping: false }), estimate: null, showCoupon: false },
};
