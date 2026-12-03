import type { Meta, StoryObj } from '@storybook/react-vite';

import { pageProps, sharedProps } from '../../fixtures';
import { CurrencySwitcher } from './CurrencySwitcher';

const meta: Meta<typeof CurrencySwitcher> = {
  title: 'Components/CurrencySwitcher',
  component: CurrencySwitcher,
  parameters: { inertiaPage: { props: pageProps() } },
};

export default meta;

type Story = StoryObj<typeof CurrencySwitcher>;

export const Header: Story = {};
export const WithError: Story = {
  parameters: {
    inertiaPage: {
      props: { ...pageProps(), errors: { currency: 'Choose one of the listed currencies.' } },
    },
  },
};
export const SingleCurrency: Story = {
  parameters: {
    inertiaPage: { props: pageProps({}, { currency: { ...sharedProps().currency, show: false } }) },
  },
};
