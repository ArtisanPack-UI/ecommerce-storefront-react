import type { Meta, StoryObj } from '@storybook/react-vite';

import { pageProps, productCards, toasts } from '../../fixtures';
import { ProductCard } from '../components/ProductCard';
import { StorefrontLayout } from './StorefrontLayout';

const page = (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
      gap: 24,
    }}
  >
    {productCards.map((card) => (
      <ProductCard key={card.id} card={card} />
    ))}
  </div>
);

const meta: Meta<typeof StorefrontLayout> = {
  title: 'Layout/StorefrontLayout',
  component: StorefrontLayout,
  parameters: { layout: 'fullscreen', inertiaPage: { props: pageProps() } },
  args: { children: page },
};

export default meta;

type Story = StoryObj<typeof StorefrontLayout>;

export const Default: Story = {};
export const WithToast: Story = {
  parameters: {
    inertiaPage: {
      props: pageProps({}, { toasts: [toasts.removed], cart: { url: '#', count: 2, open: false } }),
    },
  },
};
export const SignedOutSingleCurrency: Story = {
  parameters: {
    inertiaPage: {
      props: pageProps(
        {},
        {
          account: { url: '#', label: 'Sign in', signedIn: false },
          currency: { current: 'USD', show: false, items: [], url: null },
          store: { name: 'Northwind Goods', mark: 'NG', url: '#', tagline: null },
        },
      ),
    },
  },
};
export const Checkout: Story = { args: { chrome: 'checkout', children: <p>Checkout steps</p> } };
