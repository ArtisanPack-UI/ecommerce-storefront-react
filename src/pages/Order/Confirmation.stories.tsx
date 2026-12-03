import type { Meta, StoryObj } from '@storybook/react-vite';

import { confirmationProps, guestConfirmationProps, pageProps } from '../../../fixtures';
import OrderConfirmationPage from './Confirmation';

const props = (page: object = confirmationProps()) => pageProps(page as Record<string, unknown>);

const meta: Meta<typeof OrderConfirmationPage> = {
  title: 'Pages/Order/Confirmation',
  component: OrderConfirmationPage,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props() as never,
  render: (args) => OrderConfirmationPage.layout(<OrderConfirmationPage {...args} />),
};

export default meta;

type Story = StoryObj<typeof OrderConfirmationPage>;

export const Owner: Story = {};

export const Guest: Story = {
  parameters: { inertiaPage: { props: props(guestConfirmationProps()) } },
  args: props(guestConfirmationProps()) as never,
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
