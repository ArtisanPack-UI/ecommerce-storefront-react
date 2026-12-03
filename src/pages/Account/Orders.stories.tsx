import type { Meta, StoryObj } from '@storybook/react-vite';

import { ordersProps, pageProps } from '../../../fixtures';
import AccountOrdersPage from './Orders';

const props = (page: object = ordersProps()) => pageProps(page as Record<string, unknown>);

const meta: Meta<typeof AccountOrdersPage> = {
  title: 'Pages/Account/Orders',
  component: AccountOrdersPage,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props() as never,
  render: (args) => AccountOrdersPage.layout(<AccountOrdersPage {...args} />),
};

export default meta;

type Story = StoryObj<typeof AccountOrdersPage>;

export const Populated: Story = {};

export const Empty: Story = {
  parameters: { inertiaPage: { props: props(ordersProps({ orders: [], pagination: null })) } },
  args: props(ordersProps({ orders: [], pagination: null })) as never,
};

export const Filtered: Story = {
  parameters: {
    inertiaPage: {
      props: props(ordersProps({ orders: [], pagination: null, status: 'cancelled' })),
    },
  },
  args: props(ordersProps({ orders: [], pagination: null, status: 'cancelled' })) as never,
};

export const Error: Story = {
  parameters: {
    inertiaPage: { props: props(ordersProps({ orders: [], pagination: null, failed: true })) },
  },
  args: props(ordersProps({ orders: [], pagination: null, failed: true })) as never,
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
