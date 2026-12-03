import type { Meta, StoryObj } from '@storybook/react-vite';

import { pageProps, redirectSetup, stripeSetup } from '../../../fixtures';
import { RedirectPayment } from './RedirectPayment';
import { StripePayment } from './StripePayment';
import type { StripeLoader } from './stripeDriver';

const report = async (): Promise<void> => undefined;
const stillPayable = async (): Promise<boolean> => true;

/** Stripe.js that never arrives: the loading state. */
const pending: StripeLoader = () => new Promise(() => undefined);

/** Stripe.js that can't load: the error state. */
const failing: StripeLoader = async () => null;

const meta: Meta = {
  title: 'Checkout/PaymentDrivers',
  parameters: { inertiaPage: { props: pageProps() } },
};

export default meta;

type Story = StoryObj;

export const Redirect: Story = {
  render: () => (
    <RedirectPayment
      context={{ payment: redirectSetup as never, returnUrl: null, stillPayable }}
      report={report}
      failure={null}
    />
  ),
};

export const RedirectUnavailable: Story = {
  render: () => (
    <RedirectPayment
      context={
        {
          payment: { ...redirectSetup, props: { redirectUrl: null } },
          returnUrl: null,
          stillPayable,
        } as never
      }
      report={report}
      failure={null}
    />
  ),
};

export const StripeLoading: Story = {
  render: () => (
    <StripePayment
      context={{ payment: stripeSetup as never, returnUrl: null, stillPayable }}
      report={report}
      failure={null}
      loader={pending}
    />
  ),
};

export const StripeLoadError: Story = {
  render: () => (
    <StripePayment
      context={{ payment: stripeSetup as never, returnUrl: null, stillPayable }}
      report={report}
      failure={null}
      loader={failing}
    />
  ),
};

export const StripeUnavailable: Story = {
  render: () => (
    <StripePayment
      context={{
        payment: { ...stripeSetup, props: { ...stripeSetup.props, available: false } } as never,
        returnUrl: null,
        stillPayable,
      }}
      report={report}
      failure={null}
    />
  ),
};
