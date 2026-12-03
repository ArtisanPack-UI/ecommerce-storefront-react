import type { CatalogTagShowPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { catalogListing, pageProps, tagHeader } from '../../../fixtures';
import { storefrontLayout } from '../../layout/StorefrontLayout';
import CatalogTagShow from './TagShow';

const story = (props: Partial<CatalogTagShowPageProps>): StoryObj<typeof CatalogTagShow> => {
  const all = pageProps({ tag: tagHeader, listing: catalogListing(), ...props });

  return {
    args: all,
    parameters: { inertiaPage: { component: 'EcommerceStorefront/Catalog/TagShow', props: all } },
  };
};

const meta: Meta<typeof CatalogTagShow> = {
  title: 'Pages/Catalog/TagShow',
  component: CatalogTagShow,
  parameters: { layout: 'fullscreen' },
  render: (args) => storefrontLayout(<CatalogTagShow {...args} />),
};

export default meta;

export const Populated = story({});
export const Empty = story({ listing: catalogListing({ products: [], total: 0, groups: [] }) });
