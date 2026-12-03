import type { Meta, StoryObj } from '@storybook/react-vite';

import { Money } from './Money';

const meta: Meta<typeof Money> = { title: 'Components/Money', component: Money };

export default meta;

type Story = StoryObj<typeof Money>;

const base = {
  amount: 4800,
  currency: 'USD',
  formatted: '$48.00',
  magnitude: '$48.00',
  negative: false,
  equivalent: null,
};

export const Populated: Story = { args: { money: base } };
export const Negative: Story = {
  args: {
    money: { ...base, amount: -500, formatted: '−$5.00', magnitude: '$5.00', negative: true },
  },
};
export const WithEquivalent: Story = {
  args: {
    money: {
      ...base,
      currency: 'EUR',
      formatted: '€44.00',
      magnitude: '€44.00',
      equivalent: '$48.00',
    },
  },
};
export const Empty: Story = { args: { money: null } };
