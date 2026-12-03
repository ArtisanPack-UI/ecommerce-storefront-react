import type { Meta, StoryObj } from '@storybook/react-vite';

import { productCard, productCards } from '../../fixtures';
import { ProductCard } from './ProductCard';

const meta: Meta<typeof ProductCard> = {
  title: 'Components/ProductCard',
  component: ProductCard,
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 280 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof ProductCard>;

export const QuickAdd: Story = { args: { card: productCards[0] } };
export const OnSale: Story = { args: { card: productCards[1] } };
export const ChooseOptions: Story = { args: { card: productCards[2] } };
export const SoldOut: Story = { args: { card: productCards[3] } };
export const Adding: Story = { args: { card: productCard(), quickAddPending: true } };
