import type { Meta, StoryObj } from '@storybook/react-vite';

import { prices } from '../../fixtures';
import { Price } from './Price';

const meta: Meta<typeof Price> = { title: 'Components/Price', component: Price };

export default meta;

type Story = StoryObj<typeof Price>;

export const Regular: Story = { args: { price: prices.regular } };
export const Sale: Story = { args: { price: prices.sale } };
export const Range: Story = { args: { price: prices.range } };
export const RangeOnSale: Story = { args: { price: prices.rangeSale } };
export const FromRange: Story = { args: { price: prices.range, from: true } };
export const Free: Story = { args: { price: prices.free } };
export const WithTaxNote: Story = { args: { price: prices.taxed, size: 'lg' } };
export const Unavailable: Story = { args: { price: null } };
