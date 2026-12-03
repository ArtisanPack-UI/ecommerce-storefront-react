import type { Meta, StoryObj } from '@storybook/react-vite';

import { pageProps } from '../../../fixtures';
import { storefrontLayout } from '../../layout/StorefrontLayout';
import CatalogIndex from './Index';

const meta: Meta<typeof CatalogIndex> = {
  title: 'Pages/Catalog/Index',
  component: CatalogIndex,
  parameters: {
    layout: 'fullscreen',
    inertiaPage: { component: 'EcommerceStorefront/Catalog/Index', props: pageProps() },
  },
  render: () => storefrontLayout(<CatalogIndex />),
};

export default meta;

export const Empty: StoryObj<typeof CatalogIndex> = {};
