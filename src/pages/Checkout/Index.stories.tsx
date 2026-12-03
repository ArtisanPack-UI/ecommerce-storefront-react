import type { Meta, StoryObj } from '@storybook/react-vite';

import {
  checkoutProps,
  emptyCartSummary,
  pageProps,
  redirectSetup,
  unpaidOrder,
  type CheckoutFixture,
} from '../../../fixtures';
import CheckoutIndex from './Index';

const props = (
  step = 'contact',
  overrides: Partial<CheckoutFixture> = {},
  errors: Record<string, string> = {},
) => ({ ...pageProps(checkoutProps(step, overrides)), errors });

const story = (
  step = 'contact',
  overrides: Partial<CheckoutFixture> = {},
  errors: Record<string, string> = {},
): Story => ({
  parameters: { inertiaPage: { props: props(step, overrides, errors) } },
  args: props(step, overrides, errors),
});

const base = checkoutProps('payment');

const meta: Meta<typeof CheckoutIndex> = {
  title: 'Pages/Checkout/Index',
  component: CheckoutIndex,
  parameters: { layout: 'fullscreen', inertiaPage: { props: props() } },
  args: props(),
  render: (args) => CheckoutIndex.layout(<CheckoutIndex {...args} />),
};

export default meta;

type Story = StoryObj<typeof CheckoutIndex>;

export const Contact: Story = {};

export const Address: Story = story('address');

export const Shipping: Story = story('shipping');

export const NoRates: Story = story('shipping', {
  shipping: { ...checkoutProps('shipping').shipping, rates: [] },
});

export const Review: Story = story('review');

export const Payment: Story = story('payment');

export const PaymentRedirect: Story = story('payment', {
  forms: { ...base.forms!, gateway: 'paypal' },
  payment: { ...base.payment, setup: redirectSetup },
});

export const PaymentConfirmed: Story = story('payment', {
  payment: { ...base.payment, confirmed: true },
});

export const FreeOrder: Story = story('payment', {
  payment: { ...base.payment, required: false },
});

export const Errors: Story = story(
  'address',
  {},
  { 'shipping.address1': 'Enter the street address.', 'shipping.city': 'Enter the city.' },
);

export const SinglePage: Story = story('address', { layout: 'single_page' });

export const Placement: Story = story('payment', {
  placement: { number: 'ORD-1042', order: unpaidOrder },
  payment: { ...base.payment, setup: redirectSetup, problem: 'Your card was declined.' },
});

export const Placed: Story = story('payment', {
  status: { ...base.status, placedOrder: 'ORD-1001' },
});

export const Unavailable: Story = story('contact', {
  status: { ...base.status, unavailable: 'Your cart is empty.' },
  summary: emptyCartSummary,
});

export const SignInRequired: Story = story('contact', {
  status: { ...base.status, signInRequired: true },
});

export const Dark: Story = { ...story('shipping'), globals: { theme: 'dark' } };

export const RightToLeft: Story = { ...story('shipping'), globals: { dir: 'rtl' } };
