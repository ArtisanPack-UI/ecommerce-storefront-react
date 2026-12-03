import type { Meta, StoryObj } from '@storybook/react-vite';

import { cartDrawer, cartLine, cartSummary, pageProps } from '../../fixtures';
import { CartDrawer } from './CartDrawer';
import { CartDrawerProvider } from './cartDrawerState';

const shared = (count: number) => ({ cart: { url: '/shop/cart', count, open: false } });

const meta: Meta<typeof CartDrawer> = {
  title: 'Cart/CartDrawer',
  component: CartDrawer,
  decorators: [
    (Story) => (
      <CartDrawerProvider openRequested>
        <Story />
      </CartDrawerProvider>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    inertiaPage: { props: pageProps({ ecommerceStorefrontCart: cartDrawer() }, shared(3)) },
  },
};

export default meta;

type Story = StoryObj<typeof CartDrawer>;

export const Populated: Story = {};

export const Loading: Story = {
  parameters: { inertiaPage: { props: pageProps({}, shared(3)) } },
};

export const Empty: Story = {
  parameters: { inertiaPage: { props: pageProps({}, shared(0)) } },
};

export const FreeShippingUnlocked: Story = {
  parameters: {
    inertiaPage: {
      props: pageProps(
        {
          ecommerceStorefrontCart: cartDrawer({
            freeShipping: { unlocked: true, remaining: null, percent: 100 },
          }),
        },
        shared(3),
      ),
    },
  },
};

export const Error: Story = {
  parameters: {
    inertiaPage: {
      props: {
        ...pageProps(
          {
            ecommerceStorefrontCart: cartDrawer({
              ...cartSummary({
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
            }),
          },
          shared(6),
        ),
        errors: { 'quantities.1': 'Only 2 are left in stock.' },
      },
    },
  },
};

export const AfterARemoval: Story = {
  parameters: {
    inertiaPage: {
      props: pageProps(
        {
          ecommerceStorefrontCart: cartDrawer({
            feedback: {
              announcement: 'Enamel mug was removed from your cart.',
              removedLine: { name: 'Enamel mug', undoable: true },
              restoredLineId: null,
            },
          }),
        },
        shared(3),
      ),
    },
  },
};
