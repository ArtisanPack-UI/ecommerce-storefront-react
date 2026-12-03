import type { Meta, StoryObj } from '@storybook/react-vite';

import { categoryTiles } from '../../fixtures';
import { CategoryGrid } from './CategoryGrid';

const meta: Meta<typeof CategoryGrid> = {
  title: 'Components/CategoryGrid',
  component: CategoryGrid,
};

export default meta;

type Story = StoryObj<typeof CategoryGrid>;

const grid = {
  tiles: categoryTiles,
  columns: 3,
  showCounts: true,
  showImages: true,
  heading: 'Shop by category',
};

export const Populated: Story = { args: { grid } };
export const WithoutImages: Story = {
  args: { grid: { ...grid, showImages: false, heading: null } },
};
export const Empty: Story = { args: { grid: { ...grid, tiles: [] } } };
