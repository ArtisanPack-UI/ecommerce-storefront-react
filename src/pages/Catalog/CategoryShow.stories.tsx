import type { CatalogCategoryShowPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { catalogListing, categoryHeader, pageProps } from '../../../fixtures';
import { storefrontLayout } from '../../layout/StorefrontLayout';
import CatalogCategoryShow from './CategoryShow';

const story = (
  props: Partial<CatalogCategoryShowPageProps>,
): StoryObj<typeof CatalogCategoryShow> => {
  const all = pageProps({ category: categoryHeader, listing: catalogListing(), ...props });

  return {
    args: all,
    parameters: {
      inertiaPage: { component: 'EcommerceStorefront/Catalog/CategoryShow', props: all },
    },
  };
};

const meta: Meta<typeof CatalogCategoryShow> = {
  title: 'Pages/Catalog/CategoryShow',
  component: CatalogCategoryShow,
  parameters: { layout: 'fullscreen' },
  render: (args) => storefrontLayout(<CatalogCategoryShow {...args} />),
};

export default meta;

export const Populated = story({});
export const WithoutImage = story({
  category: { ...categoryHeader, image: null, description: null, subcategories: [] },
});
export const Empty = story({ listing: catalogListing({ products: [], total: 0, groups: [] }) });
