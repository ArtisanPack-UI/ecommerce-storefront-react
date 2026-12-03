import type { Meta, StoryObj } from '@storybook/react-vite';

import { Skeleton } from './Skeleton';

const meta: Meta<typeof Skeleton> = { title: 'Components/Skeleton', component: Skeleton };

export default meta;

type Story = StoryObj<typeof Skeleton>;

export const Text: Story = { args: { variant: 'text', count: 3 } };
export const Cards: Story = { args: { variant: 'card', count: 3, label: 'Loading products' } };
export const Image: Story = { args: { variant: 'image' } };
