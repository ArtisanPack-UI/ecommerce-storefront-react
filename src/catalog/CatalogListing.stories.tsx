import type { Meta, StoryObj } from '@storybook/react-vite';

import { catalogListing, filteredListing, pageProps } from '../../fixtures';
import { CatalogListing } from './CatalogListing';

const meta: Meta<typeof CatalogListing> = {
  title: 'Catalog/CatalogListing',
  component: CatalogListing,
  parameters: { layout: 'padded', inertiaPage: { props: pageProps() } },
  args: { listing: catalogListing() },
};

export default meta;

type Story = StoryObj<typeof CatalogListing>;

export const Populated: Story = {};
export const Filtered: Story = { args: { listing: filteredListing() } };
export const Loading: Story = { args: { loading: true } };
export const WithHeading: Story = {
  args: { listing: catalogListing({ heading: 'New arrivals', groups: [] }) },
};
export const NoMatch: Story = {
  args: { listing: filteredListing({ products: [], total: 0 }) },
};
export const Empty: Story = {
  args: { listing: catalogListing({ products: [], total: 0, groups: [] }) },
};
