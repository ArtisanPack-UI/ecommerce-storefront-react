import type { CatalogIndexPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { catalogHeader, catalogListing, filteredListing, pageProps } from '../../../fixtures';
import { storefrontLayout } from '../../layout/StorefrontLayout';
import CatalogIndex from './Index';

const props = (listing = catalogListing()): CatalogIndexPageProps =>
  pageProps({ header: catalogHeader, listing });

const story = (pageProps: CatalogIndexPageProps): StoryObj<typeof CatalogIndex> => ({
  args: pageProps,
  parameters: {
    inertiaPage: { component: 'EcommerceStorefront/Catalog/Index', props: pageProps },
  },
});

const meta: Meta<typeof CatalogIndex> = {
  title: 'Pages/Catalog/Index',
  component: CatalogIndex,
  parameters: { layout: 'fullscreen' },
  render: (args) => storefrontLayout(<CatalogIndex {...args} />),
};

export default meta;

export const Populated = story(props());
export const Filtered = story(props(filteredListing()));
export const NoMatch = story(props(filteredListing({ products: [], total: 0 })));
export const Empty = story(props(catalogListing({ products: [], total: 0, groups: [] })));
