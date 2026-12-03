import type { Meta, StoryObj } from '@storybook/react-vite';

import { cartPageProps, emptyCartSummary, pageProps } from '../../../fixtures';
import CartIndex from './Index';

const props = (overrides: Parameters<typeof cartPageProps>[0] = {}, count = 3) =>
  pageProps({ ...cartPageProps(overrides) }, { cart: { url: '/shop/cart', count, open: false } });

const meta: Meta<typeof CartIndex> = {
  title: 'Pages/Cart/Index',
  component: CartIndex,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props(),
  render: (args) => CartIndex.layout(<CartIndex {...args} />),
};

export default meta;

type Story = StoryObj<typeof CartIndex>;

export const Populated: Story = {};

export const Empty: Story = {
  parameters: { inertiaPage: { props: props({ cart: emptyCartSummary }, 0) } },
  args: props({ cart: emptyCartSummary }, 0),
};
