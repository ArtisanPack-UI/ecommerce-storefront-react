import type { Meta, StoryObj } from '@storybook/react-vite';

import { priceRange } from '../../fixtures';
import { PriceRange } from './PriceRange';

const meta: Meta<typeof PriceRange> = { title: 'Components/PriceRange', component: PriceRange };

export default meta;

type Story = StoryObj<typeof PriceRange>;

export const Filtered: Story = { args: { range: priceRange, label: 'Price' } };
export const Open: Story = {
  args: { range: { ...priceRange, from: null, to: null }, label: 'Price' },
};
