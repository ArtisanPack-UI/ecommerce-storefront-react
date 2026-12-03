import type { Meta, StoryObj } from '@storybook/react-vite';

import { pageProps, profileProps } from '../../../fixtures';
import AccountProfilePage from './Profile';

const props = (page: object = profileProps()) => pageProps(page as Record<string, unknown>);

const meta: Meta<typeof AccountProfilePage> = {
  title: 'Pages/Account/Profile',
  component: AccountProfilePage,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props() as never,
  render: (args) => AccountProfilePage.layout(<AccountProfilePage {...args} />),
};

export default meta;

type Story = StoryObj<typeof AccountProfilePage>;

export const Default: Story = {};

export const Consented: Story = {
  parameters: {
    inertiaPage: {
      props: props(
        profileProps({
          consented: true,
          profile: { first_name: 'Ada', last_name: 'Lovelace', phone: '', accepts_marketing: true },
        }),
      ),
    },
  },
  args: props(
    profileProps({
      consented: true,
      profile: { first_name: 'Ada', last_name: 'Lovelace', phone: '', accepts_marketing: true },
    }),
  ) as never,
};

export const Invalid: Story = {
  parameters: {
    inertiaPage: {
      props: props({
        ...profileProps(),
        errors: { phone: 'Use only numbers, spaces, and + ( ) - .' },
      }),
    },
  },
  args: props({
    ...profileProps(),
    errors: { phone: 'Use only numbers, spaces, and + ( ) - .' },
  }) as never,
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
