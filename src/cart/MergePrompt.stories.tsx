import type { Meta, StoryObj } from '@storybook/react-vite';

import { cartMerge, pageProps } from '../../fixtures';
import { MergePrompt } from './MergePrompt';

const meta: Meta<typeof MergePrompt> = {
  title: 'Cart/MergePrompt',
  component: MergePrompt,
  parameters: { inertiaPage: { props: pageProps({}, { cartMerge }) } },
};

export default meta;

type Story = StoryObj<typeof MergePrompt>;

export const Open: Story = {};

export const NothingToMerge: Story = {
  parameters: { inertiaPage: { props: pageProps({}, { cartMerge: null }) } },
};
