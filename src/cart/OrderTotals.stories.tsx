import type { Meta, StoryObj } from '@storybook/react-vite';

import { cartTotals, money } from '../../fixtures';
import { OrderTotals } from './OrderTotals';

const meta: Meta<typeof OrderTotals> = {
  title: 'Cart/OrderTotals',
  component: OrderTotals,
  args: { totals: cartTotals },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 380 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof OrderTotals>;

export const Estimated: Story = {};

export const ChosenRate: Story = {
  args: {
    totals: {
      ...cartTotals,
      shipping: { state: 'chosen', label: 'Express', amount: money(1500) },
      tax: { amount: money(840), estimated: false, inclusive: false },
      total: money(11790),
    },
  },
};

export const FreeShippingIncludedTax: Story = {
  args: {
    totals: {
      ...cartTotals,
      discounts: [{ label: 'FREESHIP', amount: money(0), freeShipping: true }],
      shipping: { state: 'free', label: null, amount: money(0) },
      tax: { amount: money(1750), estimated: false, inclusive: true },
    },
  },
};
