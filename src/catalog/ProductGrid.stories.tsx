import type { Meta, StoryObj } from '@storybook/react-vite';

import { pageProps, productGrid } from '../../fixtures';
import { ProductGrid } from './ProductGrid';

const meta: Meta<typeof ProductGrid> = {
  title: 'Catalog/ProductGrid',
  component: ProductGrid,
  parameters: { layout: 'padded', inertiaPage: { props: pageProps() } },
  args: { grid: productGrid, source: 'featured' },
};

export default meta;

type Story = StoryObj<typeof ProductGrid>;

export const Populated: Story = {};
export const WithoutHeading: Story = {
  args: { grid: { ...productGrid, heading: null, columns: 3 } },
};
export const WithoutAddToCart: Story = {
  args: {
    grid: { ...productGrid, showAddToCart: false, showRating: false, addToCartUrl: null },
  },
};
/** No products: only the wrapper renders. */
export const Empty: Story = { args: { grid: { ...productGrid, products: [] } } };
