import type { Meta, StoryObj } from '@storybook/react-vite';

import { lookupProps, pageProps } from '../../../fixtures';
import OrderLookupPage from './Lookup';

const props = (page: object = lookupProps()) => pageProps(page as Record<string, unknown>);

const meta: Meta<typeof OrderLookupPage> = {
  title: 'Pages/Order/Lookup',
  component: OrderLookupPage,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props() as never,
  render: (args) => OrderLookupPage.layout(<OrderLookupPage {...args} />),
};

export default meta;

type Story = StoryObj<typeof OrderLookupPage>;

export const Default: Story = {};

export const NotFound: Story = {
  parameters: {
    inertiaPage: {
      props: props(
        lookupProps({
          failure: {
            message: "We couldn't find an order with that email address and order number.",
            notFound: true,
          },
        }),
      ),
    },
  },
  args: props(
    lookupProps({
      failure: {
        message: "We couldn't find an order with that email address and order number.",
        notFound: true,
      },
    }),
  ) as never,
};

export const Invalid: Story = {
  parameters: {
    inertiaPage: {
      props: props({
        ...lookupProps(),
        errors: { email: 'Enter a valid email address.', order_number: 'Enter the order number.' },
      }),
    },
  },
  args: props({
    ...lookupProps(),
    errors: { email: 'Enter a valid email address.', order_number: 'Enter the order number.' },
  }) as never,
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
