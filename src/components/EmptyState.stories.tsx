import { Button } from '@artisanpack-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { EmptyState } from './EmptyState';

const meta: Meta<typeof EmptyState> = { title: 'Components/EmptyState', component: EmptyState };

export default meta;

type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: {
    title: 'Your cart is empty',
    description: 'Find something you like in the shop.',
    icon: 'shopping-bag',
    children: <Button href="#">Continue shopping</Button>,
  },
};
export const InCard: Story = { args: { title: 'No orders yet', card: true, size: 'sm' } };
export const Live: Story = { args: { title: 'No products match these filters', live: true } };
