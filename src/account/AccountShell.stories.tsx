import type { Meta, StoryObj } from '@storybook/react-vite';

import { accountShell, pageProps } from '../../fixtures';
import { AccountShell } from './AccountShell';

const meta: Meta<typeof AccountShell> = {
  title: 'Account/AccountShell',
  component: AccountShell,
  parameters: { layout: 'padded', inertiaPage: { props: pageProps() } },
  args: {
    shell: accountShell('profile'),
    title: 'Profile',
    children: <p>The page&apos;s content.</p>,
  },
};

export default meta;

type Story = StoryObj<typeof AccountShell>;

export const Default: Story = {};

export const ContentHeading: Story = {
  args: { shell: accountShell('orders.index'), title: null, children: <h1>Orders</h1> },
};

export const WithoutSignOut: Story = {
  args: { shell: accountShell('dashboard', { signOutUrl: null }) },
};

export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
