import type { Meta, StoryObj } from '@storybook/react-vite';

import { dashboardProps, emptyDashboardProps, pageProps } from '../../../fixtures';
import AccountDashboardPage from './Dashboard';

const props = (page: object = dashboardProps()) => pageProps(page as Record<string, unknown>);

const meta: Meta<typeof AccountDashboardPage> = {
  title: 'Pages/Account/Dashboard',
  component: AccountDashboardPage,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props() as never,
  render: (args) => AccountDashboardPage.layout(<AccountDashboardPage {...args} />),
};

export default meta;

type Story = StoryObj<typeof AccountDashboardPage>;

export const Populated: Story = {};

export const Empty: Story = {
  parameters: { inertiaPage: { props: props(emptyDashboardProps()) } },
  args: props(emptyDashboardProps()) as never,
};

export const Error: Story = {
  parameters: { inertiaPage: { props: props(dashboardProps({ failed: true, orders: [] })) } },
  args: props(dashboardProps({ failed: true, orders: [] })) as never,
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
