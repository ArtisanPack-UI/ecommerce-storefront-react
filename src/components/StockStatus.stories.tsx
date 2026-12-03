import type { Meta, StoryObj } from '@storybook/react-vite';

import { stock } from '../../fixtures';
import { StockStatus } from './StockStatus';

const meta: Meta<typeof StockStatus> = { title: 'Components/StockStatus', component: StockStatus };

export default meta;

type Story = StoryObj<typeof StockStatus>;

export const InStock: Story = { args: { stock: stock.inStock } };
export const LowStock: Story = { args: { stock: stock.lowStock } };
export const Backorder: Story = { args: { stock: stock.backorder } };
export const OutOfStock: Story = { args: { stock: stock.outOfStock } };
export const Compact: Story = { args: { stock: stock.lowStock, compact: true } };
