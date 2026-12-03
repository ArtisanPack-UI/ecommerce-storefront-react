import type { Meta, StoryObj } from '@storybook/react-vite';

import { addressesProps, pageProps } from '../../../fixtures';
import AccountAddressesPage from './Addresses';

const props = (page: object = addressesProps()) => pageProps(page as Record<string, unknown>);

const meta: Meta<typeof AccountAddressesPage> = {
  title: 'Pages/Account/Addresses',
  component: AccountAddressesPage,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props() as never,
  render: (args) => AccountAddressesPage.layout(<AccountAddressesPage {...args} />),
};

export default meta;

type Story = StoryObj<typeof AccountAddressesPage>;

export const Populated: Story = {};

export const Empty: Story = {
  parameters: { inertiaPage: { props: props(addressesProps({ addresses: [] })) } },
  args: props(addressesProps({ addresses: [] })) as never,
};

export const Error: Story = {
  parameters: { inertiaPage: { props: props(addressesProps({ addresses: [], failed: true })) } },
  args: props(addressesProps({ addresses: [], failed: true })) as never,
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
