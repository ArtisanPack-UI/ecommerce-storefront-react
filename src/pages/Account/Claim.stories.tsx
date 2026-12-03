import type { Meta, StoryObj } from '@storybook/react-vite';

import { claimProps, pageProps } from '../../../fixtures';
import AccountClaimPage from './Claim';

const props = (page: object = claimProps()) => pageProps(page as Record<string, unknown>);

const meta: Meta<typeof AccountClaimPage> = {
  title: 'Pages/Account/Claim',
  component: AccountClaimPage,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props() as never,
  render: (args) => AccountClaimPage.layout(<AccountClaimPage {...args} />),
};

export default meta;

type Story = StoryObj<typeof AccountClaimPage>;

export const Default: Story = {};

export const Claimed: Story = {
  parameters: {
    inertiaPage: { props: props(claimProps({ claimed: { count: 2, number: 'NW-900' } })) },
  },
  args: props(claimProps({ claimed: { count: 2, number: 'NW-900' } })) as never,
};

export const Failed: Story = {
  parameters: {
    inertiaPage: {
      props: props(
        claimProps({
          failure:
            "We couldn't find a guest order with that order number and postcode under your email address.",
        }),
      ),
    },
  },
  args: props(
    claimProps({
      failure:
        "We couldn't find a guest order with that order number and postcode under your email address.",
    }),
  ) as never,
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
