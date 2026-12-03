import type { Meta, StoryObj } from '@storybook/react-vite';

import { OrderLookupLink } from './OrderLookupLink';

const meta: Meta<typeof OrderLookupLink> = {
  title: 'Order/OrderLookupLink',
  component: OrderLookupLink,
  args: { href: '#' },
};

export default meta;

type Story = StoryObj<typeof OrderLookupLink>;

export const Default: Story = {};

export const Dark: Story = { globals: { theme: 'dark' } };
