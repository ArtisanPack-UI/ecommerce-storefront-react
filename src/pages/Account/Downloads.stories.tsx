import type { Meta, StoryObj } from '@storybook/react-vite';

import { downloadsProps, pageProps } from '../../../fixtures';
import AccountDownloadsPage from './Downloads';

const props = (page: object = downloadsProps()) => pageProps(page as Record<string, unknown>);

const meta: Meta<typeof AccountDownloadsPage> = {
  title: 'Pages/Account/Downloads',
  component: AccountDownloadsPage,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props() as never,
  render: (args) => AccountDownloadsPage.layout(<AccountDownloadsPage {...args} />),
};

export default meta;

type Story = StoryObj<typeof AccountDownloadsPage>;

export const Populated: Story = {};

export const Empty: Story = {
  parameters: {
    inertiaPage: {
      props: props(
        downloadsProps({
          downloads: { items: [], pagination: null },
          licenses: { items: [], pagination: null },
        }),
      ),
    },
  },
  args: props(
    downloadsProps({
      downloads: { items: [], pagination: null },
      licenses: { items: [], pagination: null },
    }),
  ) as never,
};

export const Error: Story = {
  parameters: {
    inertiaPage: {
      props: props(
        downloadsProps({
          downloads: { items: [], pagination: null },
          licenses: { items: [], pagination: null },
          failed: true,
        }),
      ),
    },
  },
  args: props(
    downloadsProps({
      downloads: { items: [], pagination: null },
      licenses: { items: [], pagination: null },
      failed: true,
    }),
  ) as never,
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
