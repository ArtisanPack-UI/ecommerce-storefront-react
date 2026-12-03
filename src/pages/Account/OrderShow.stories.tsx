import type { Meta, StoryObj } from '@storybook/react-vite';

import { accountShell, guestOrderShowProps, orderShowProps, pageProps } from '../../../fixtures';
import AccountOrderShowPage from './OrderShow';

const props = (page: object = { ...orderShowProps(), shell: accountShell('orders.index') }) =>
  pageProps(page as Record<string, unknown>);

const meta: Meta<typeof AccountOrderShowPage> = {
  title: 'Pages/Account/OrderShow',
  component: AccountOrderShowPage,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props() as never,
  render: (args) => AccountOrderShowPage.layout(<AccountOrderShowPage {...args} />),
};

export default meta;

type Story = StoryObj<typeof AccountOrderShowPage>;

export const Account: Story = {};

export const GuestReadOnly: Story = {
  parameters: { inertiaPage: { props: props(guestOrderShowProps()) } },
  args: props(guestOrderShowProps()) as never,
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
