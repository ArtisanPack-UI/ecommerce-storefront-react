import type { Meta, StoryObj } from '@storybook/react-vite';

import CatalogIndex from './Index';

const meta: Meta<typeof CatalogIndex> = {
  title: 'Pages/Catalog/Index',
  component: CatalogIndex,
  parameters: { layout: 'fullscreen' },
};

export default meta;

export const Empty: StoryObj<typeof CatalogIndex> = {};
