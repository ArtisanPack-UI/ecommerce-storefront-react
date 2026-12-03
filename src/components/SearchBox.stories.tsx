import type { Meta, StoryObj } from '@storybook/react-vite';

import { pageProps } from '../../fixtures';
import { SearchBox } from './SearchBox';

const meta: Meta<typeof SearchBox> = {
  title: 'Components/SearchBox',
  component: SearchBox,
  parameters: { inertiaPage: { props: pageProps() } },
};

export default meta;

export const Default: StoryObj<typeof SearchBox> = {};
