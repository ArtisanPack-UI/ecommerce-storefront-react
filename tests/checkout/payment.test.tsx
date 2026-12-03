import type {
  PaymentDriver,
  PaymentDriverContext,
  PaymentDriverResult,
  RedirectPaymentDriverProps,
  StripePaymentElementDriverProps,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useMemo } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { checkoutProps, redirectSetup, sharedProps, stripeSetup } from '../../fixtures';
import {
  Checkout,
  RedirectPayment,
  StripePayment,
  getRegistries,
  registerPaymentDrivers,
  stripeAppearance,
  type PaymentDriverComponentProps,
  type PaymentDriverFailure,
  type PaymentReportOutcome,
  type StripeLoader,
  usePaymentDriver,
} from '../../src';
import { renderWithPage } from '../support/render';

type Report = (result: PaymentDriverResult) => Promise<PaymentReportOutcome | void>;

function last<T>(list: T[]): T {
  return list[list.length - 1] as T;
}

function redirectContext(
  redirectUrl: string | null,
): PaymentDriverContext<RedirectPaymentDriverProps> {
  return {
    payment: { ...redirectSetup, props: { redirectUrl } },
    returnUrl: 'https://shop.test/shop/checkout/return',
    stillPayable: async () => true,
  };
}

function stripeContext(
  overrides: Partial<StripePaymentElementDriverProps> = {},
  stillPayable: () => Promise<boolean> = async () => true,
): PaymentDriverContext<StripePaymentElementDriverProps> {
  return {
    payment: {
      ...stripeSetup,
      props: { ...(stripeSetup.props as unknown as StripePaymentElementDriverProps), ...overrides },
    },
    returnUrl: 'https://shop.test/shop/checkout/return',
    stillPayable,
  };
}

/** A stand-in for Stripe.js: the Payment Element fires `ready` when it mounts. */
function fakeStripe(confirm: () => Promise<{ error?: { message?: string; type?: string } }>) {
  const handlers: Record<string, (event?: unknown) => void> = {};
  const element = {
    on: vi.fn((event: string, handler: (event?: unknown) => void) => {
      handlers[event] = handler;
    }),
    mount: vi.fn(() => handlers.ready?.()),
    destroy: vi.fn(),
  };
  const elements = { create: vi.fn(() => element), update: vi.fn() };
  const stripe = { elements: vi.fn(() => elements), confirmPayment: vi.fn(confirm) };
  const loader = vi.fn(async () => stripe) as unknown as StripeLoader;

  return { stripe, elements, element, handlers, loader };
}

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('RedirectPayment', () => {
  it('sends the shopper to the provider', async () => {
    const report = vi.fn<Report>(async () => undefined);

    renderWithPage(
      <RedirectPayment
        context={redirectContext('https://paypal.test/approve/PAY-789')}
        report={report}
        failure={null}
      />,
    );

    expect(screen.getByText('Pay with PayPal')).toHaveClass('ec-redirect__title');
    expect(
      screen.getByText("You'll finish paying on PayPal's site, then come back here."),
    ).toBeInTheDocument();

    const button = screen.getByRole('button', { name: 'Continue to PayPal' });

    await userEvent.click(button);

    expect(report).toHaveBeenCalledWith({
      status: 'redirect',
      url: 'https://paypal.test/approve/PAY-789',
    });
    expect(button).toBeDisabled();
  });

  it('says the method is not available without an http(s) URL', () => {
    const { container } = renderWithPage(
      <RedirectPayment
        context={redirectContext('javascript:alert(1)')}
        report={vi.fn()}
        failure={null}
      />,
    );

    expect(container.querySelector('[data-payment-unavailable]')).toHaveTextContent(
      "This payment method isn't available.",
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('StripePayment', () => {
  it('loads the form, then pays and waits while the order is placed', async () => {
    const fake = fakeStripe(async () => ({}));
    const report = vi.fn<Report>(() => new Promise<void>(() => undefined));
    const { container } = renderWithPage(
      <StripePayment
        context={stripeContext()}
        report={report}
        failure={null}
        loader={fake.loader}
      />,
    );

    expect(container.querySelector('.ec-stripe__field')).toHaveAttribute('data-loading');

    const pay = await screen.findByRole('button', { name: 'Pay now' });

    await waitFor(() => expect(pay).toBeEnabled());
    expect(fake.loader).toHaveBeenCalledWith('pk_test_123', { locale: 'auto' });
    expect(fake.stripe.elements).toHaveBeenCalledWith(
      expect.objectContaining({ clientSecret: 'pi_123_secret_456', locale: 'auto' }),
    );
    expect(fake.element.mount).toHaveBeenCalledWith(
      container.querySelector('[data-stripe-element]'),
    );
    expect(container.querySelector('[data-stripe-loading]')).not.toBeVisible();
    expect(container.querySelector('.ec-stripe__field')).not.toHaveAttribute('data-loading');

    await userEvent.click(pay);

    expect(fake.stripe.confirmPayment).toHaveBeenCalledWith({
      elements: fake.elements,
      confirmParams: { return_url: 'https://shop.test/shop/checkout/return' },
      redirect: 'if_required',
    });
    expect(report).toHaveBeenCalledWith({ status: 'confirmed', reference: 'pi_123' });
    expect(pay).toBeDisabled();
    expect(pay).toHaveAttribute('aria-busy', 'true');
    expect(pay).toHaveTextContent('Placing your order…');
  });

  it('shows a validation error without telling the checkout, as Livewire does', async () => {
    const fake = fakeStripe(async () => ({
      error: { type: 'validation_error', message: 'Your card number is incomplete.' },
    }));
    const report = vi.fn<Report>(async () => undefined);
    const { container } = renderWithPage(
      <StripePayment
        context={stripeContext()}
        report={report}
        failure={null}
        loader={fake.loader}
      />,
    );
    const pay = await screen.findByRole('button', { name: 'Pay now' });

    await waitFor(() => expect(pay).toBeEnabled());
    await userEvent.click(pay);

    expect(container.querySelector('[data-stripe-error]')).toHaveTextContent(
      'Your card number is incomplete.',
    );
    expect(report).not.toHaveBeenCalled();
    expect(pay).toBeEnabled();
  });

  it('shows a declined payment and gives "Pay now" back', async () => {
    const fake = fakeStripe(async () => ({
      error: { type: 'card_error', message: 'Your card was <b>declined</b>.' },
    }));
    const report = vi.fn<Report>(async () => undefined);
    const { container } = renderWithPage(
      <StripePayment
        context={stripeContext()}
        report={report}
        failure={null}
        loader={fake.loader}
      />,
    );
    const pay = await screen.findByRole('button', { name: 'Pay now' });

    await waitFor(() => expect(pay).toBeEnabled());
    await userEvent.click(pay);

    const error = container.querySelector('[data-stripe-error]') as HTMLElement;

    expect(error).toHaveAttribute('role', 'alert');
    expect(error).toHaveTextContent('Your card was declined.');
    expect(report).toHaveBeenCalledWith({ status: 'failed', message: 'Your card was declined.' });
    expect(pay).toBeEnabled();
  });

  it('stops when the order changed in another tab', async () => {
    const fake = fakeStripe(async () => ({}));
    const report = vi.fn<Report>(async () => undefined);

    renderWithPage(
      <StripePayment
        context={stripeContext({}, async () => false)}
        report={report}
        failure={null}
        loader={fake.loader}
      />,
    );

    const pay = await screen.findByRole('button', { name: 'Pay now' });

    await waitFor(() => expect(pay).toBeEnabled());
    await userEvent.click(pay);

    expect(fake.stripe.confirmPayment).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        "Your order changed, so we're updating the payment form. Check the new total, then pay.",
      ),
    ).toBeInTheDocument();
  });

  it('says when Stripe.js could not load', async () => {
    const loader = vi.fn(async () => null) as unknown as StripeLoader;
    const { container } = renderWithPage(
      <StripePayment context={stripeContext()} report={vi.fn()} failure={null} loader={loader} />,
    );

    await waitFor(() =>
      expect(container.querySelector('[data-stripe-error]')).toHaveTextContent(
        "The payment form couldn't load. Check your connection and reload the page.",
      ),
    );
    expect(screen.getByRole('button', { name: 'Pay now' })).toBeDisabled();
  });

  it('says when the form reports a load error', async () => {
    const fake = fakeStripe(async () => ({}));

    fake.element.mount.mockImplementation(() =>
      fake.handlers.loaderror?.({ error: { message: 'Invalid client secret.' } }),
    );

    const { container } = renderWithPage(
      <StripePayment
        context={stripeContext()}
        report={vi.fn()}
        failure={null}
        loader={fake.loader}
      />,
    );

    await waitFor(() =>
      expect(container.querySelector('[data-stripe-error]')).toHaveTextContent(
        'Invalid client secret.',
      ),
    );
  });

  it('shows a refusal from the checkout and gives "Pay now" back', async () => {
    const fake = fakeStripe(async () => ({}));
    const props = (failure: PaymentDriverFailure | null) => (
      <StripePayment
        context={stripeContext()}
        report={vi.fn<Report>(async () => undefined)}
        failure={failure}
        loader={fake.loader}
      />
    );
    const { rerenderWithPage, container } = renderWithPage(props(null));
    const pay = await screen.findByRole('button', { name: 'Pay now' });

    await waitFor(() => expect(pay).toBeEnabled());
    await userEvent.click(pay);
    expect(pay).toBeDisabled();

    rerenderWithPage(props({ id: 1, message: "Your payment couldn't be confirmed. Try again." }));

    expect(container.querySelector('[data-stripe-error]')).toHaveTextContent(
      "Your payment couldn't be confirmed. Try again.",
    );
    expect(pay).toBeEnabled();
  });

  it('says the method is not available without keys', () => {
    const { container } = renderWithPage(
      <StripePayment
        context={stripeContext({ available: false })}
        report={vi.fn()}
        failure={null}
      />,
    );

    expect(container.querySelector('[data-payment-unavailable]')).toHaveTextContent(
      "This payment method isn't available.",
    );
  });

  it('tears the form down when it unmounts', async () => {
    const fake = fakeStripe(async () => ({}));
    const { unmount } = renderWithPage(
      <StripePayment
        context={stripeContext()}
        report={vi.fn()}
        failure={null}
        loader={fake.loader}
      />,
    );

    await waitFor(() => expect(fake.element.mount).toHaveBeenCalled());
    unmount();

    expect(fake.element.destroy).toHaveBeenCalled();
  });
});

describe('stripeAppearance', () => {
  it('puts the gateway appearance on top of the tokens', () => {
    const appearance = stripeAppearance(document.body, {
      theme: 'night',
      variables: { colorPrimary: '#ff0000' },
      rules: { '.Tab': { padding: '4px' } },
    });

    expect(appearance.theme).toBe('night');
    expect(appearance.variables).toMatchObject({ colorPrimary: '#ff0000' });
    expect(appearance.rules).toMatchObject({
      '.Tab': { padding: '4px' },
      '.Input': { boxShadow: 'none' },
    });
  });
});

describe('PaymentDriverHost', () => {
  function renderHost(setup = redirectSetup, token: string | null = 'token-abc') {
    const props = checkoutProps('payment');

    return renderWithPage(
      <Checkout
        {...props}
        forms={{ ...props.forms!, gateway: setup.gateway }}
        payment={{ ...props.payment, setup, token }}
      />,
      { props: { ecommerceStorefront: sharedProps(), errors: {} } },
    );
  }

  it('renders nothing for a driver no component is registered for', () => {
    const { container } = renderWithPage(<Checkout {...checkoutProps('payment')} />, {
      props: { ecommerceStorefront: sharedProps(), errors: {} },
    });

    act(() => undefined);
    expect(container.querySelector('[data-payment-driver]')).toBeNull();
  });

  it('posts a confirmed payment with the token, and hands a refusal back', async () => {
    const reports: Report[] = [];
    let failure: PaymentDriverFailure | null = null;

    function Probe({ report, failure: given }: PaymentDriverComponentProps) {
      reports.push(report);
      failure = given;

      return <p data-payment-driver="probe">probe</p>;
    }

    getRegistries().paymentDrivers.register('probe', Probe);

    const post = vi.spyOn(router, 'post').mockImplementation(((
      _url: string,
      _data: unknown,
      options: { onError: (errors: Record<string, string>) => void; onFinish: () => void },
    ) => {
      options.onError({ gateway: "Your payment couldn't be confirmed. Try again." });
      options.onFinish();
    }) as never);

    renderHost({ ...stripeSetup, gateway: 'stripe', component: 'probe' });

    await act(async () => {
      await last(reports)({ status: 'confirmed', reference: 'pi_123' });
    });

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/payment/confirmed',
      { reference: 'pi_123', token: 'token-abc' },
      expect.objectContaining({ preserveState: true }),
    );
    expect(failure).toEqual({
      id: 1,
      message: "Your payment couldn't be confirmed. Try again.",
      source: 'server',
    });
  });

  it('reports a failed payment to the server', async () => {
    const reports: Report[] = [];

    function Probe({ report }: PaymentDriverComponentProps) {
      reports.push(report);

      return null;
    }

    getRegistries().paymentDrivers.register('probe', Probe);

    const post = vi
      .spyOn(router, 'post')
      .mockImplementation(((_url: string, _data: unknown, options: { onFinish: () => void }) =>
        options.onFinish()) as never);

    renderHost({ ...stripeSetup, gateway: 'stripe', component: 'probe' });

    await act(async () => {
      await last(reports)({ status: 'failed', message: 'Declined.' });
    });

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/payment/failed',
      {},
      expect.anything(),
    );
  });

  it("keeps a failed payment's message when the driver remounts for a new session", async () => {
    let pay: (() => Promise<void>) | null = null;

    function Probe(props: PaymentDriverComponentProps) {
      const driver = useMemo<PaymentDriver>(
        () => ({
          mount: () => undefined,
          confirm: async () => ({ status: 'failed', message: 'Your card was declined.' }),
        }),
        [],
      );
      const state = usePaymentDriver(driver, props);

      pay = state.pay;

      return <p data-payment-driver="probe">{state.error ?? 'no error'}</p>;
    }

    getRegistries().paymentDrivers.register('probe', Probe);
    vi.spyOn(router, 'post').mockImplementation(((
      _url: string,
      _data: unknown,
      options: { onFinish: () => void },
    ) => options.onFinish()) as never);

    const props = checkoutProps('payment');
    const page = { props: { ecommerceStorefront: sharedProps(), errors: {} } };
    const checkout = (reference: string) => (
      <Checkout
        {...props}
        forms={{ ...props.forms!, gateway: 'stripe' }}
        payment={{
          ...props.payment,
          setup: { ...stripeSetup, component: 'probe', reference },
          token: 'token-abc',
        }}
      />
    );
    const { rerenderWithPage } = renderWithPage(checkout('pi_1'), page);

    await act(async () => {
      await pay!();
    });

    expect(screen.getByText('Your card was declined.')).toBeInTheDocument();

    // The server set up a new session: the driver is re-keyed and remounts.
    rerenderWithPage(checkout('pi_2'), page);

    expect(screen.getByText('Your card was declined.')).toBeInTheDocument();
  });

  it('forgets a failed payment when the shopper picks another gateway', async () => {
    const failures: (PaymentDriverFailure | null)[] = [];
    const reports: Report[] = [];

    function Probe({ report, failure }: PaymentDriverComponentProps) {
      reports.push(report);
      failures.push(failure);

      return null;
    }

    getRegistries().paymentDrivers.register('probe', Probe);
    vi.spyOn(router, 'post').mockImplementation(((
      _url: string,
      _data: unknown,
      options: { onFinish?: () => void },
    ) => options.onFinish?.()) as never);

    renderHost({ ...stripeSetup, gateway: 'stripe', component: 'probe' });

    await act(async () => {
      await last(reports)({ status: 'failed', message: 'Declined.' });
    });

    expect(last(failures)).toEqual({ id: 1, message: 'Declined.', source: 'driver' });

    // PayPal, then back to the card: the card's driver starts clean.
    await userEvent.click(screen.getByRole('radio', { name: /PayPal/ }));
    await userEvent.click(screen.getByRole('radio', { name: /Card/ }));

    expect(last(failures)).toBeNull();
  });

  it('asks the server whether the session still pays for the order', async () => {
    const contexts: PaymentDriverContext[] = [];

    function Probe({ context }: PaymentDriverComponentProps) {
      contexts.push(context);

      return null;
    }

    getRegistries().paymentDrivers.register('probe', Probe);

    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ payable: true }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ payable: false }), { status: 200 }));
    const reload = vi.spyOn(router, 'reload');

    renderHost({ ...stripeSetup, gateway: 'stripe', component: 'probe' });

    const context = last(contexts);

    expect(context.returnUrl).toBe('https://shop.test/shop/checkout/return');
    expect(context.payment.reference).toBe('pi_123');
    await expect(context.stillPayable()).resolves.toBe(true);
    expect(fetch).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/payment/payable',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ reference: 'pi_123' }) }),
    );
    expect(reload).not.toHaveBeenCalled();

    await expect(context.stillPayable()).resolves.toBe(false);
    expect(reload).toHaveBeenCalled();
  });

  /**
   * Registers a driver whose `confirm` gives `result`, and shows its
   * status and error.
   */
  function payingProbe(result: PaymentDriverResult): { pay: () => Promise<void> } {
    const handle = { pay: async (): Promise<void> => undefined };

    function Probe(props: PaymentDriverComponentProps) {
      const driver = useMemo<PaymentDriver>(
        () => ({ mount: () => undefined, confirm: async () => result }),
        [],
      );
      const state = usePaymentDriver(driver, props);

      handle.pay = state.pay;

      return (
        <p data-payment-driver="probe">
          {state.status}: {state.error ?? 'no error'}
        </p>
      );
    }

    getRegistries().paymentDrivers.register('probe', Probe);

    return handle;
  }

  it('gives "Pay" back when placing the order ends on the checkout', async () => {
    const handle = payingProbe({ status: 'confirmed', reference: 'pi_123' });

    // Throttled, or the cart was gone: the server redirects back to the checkout.
    vi.spyOn(router, 'post').mockImplementation(((
      _url: string,
      _data: unknown,
      options: { onSuccess: (page: { url: string }) => void; onFinish: () => void },
    ) => {
      options.onSuccess({ url: `${window.location.pathname}?step=payment` });
      options.onFinish();
    }) as never);

    renderHost({ ...stripeSetup, gateway: 'stripe', component: 'probe' });

    await act(async () => {
      await handle.pay();
    });

    expect(screen.getByText('idle: no error')).toBeInTheDocument();
  });

  it('keeps "Pay" busy once the order is placed, even before the checkout unmounts', async () => {
    const handle = payingProbe({ status: 'confirmed', reference: 'pi_123' });

    // Inertia 2 swaps the page without flushSync: the checkout is still
    // mounted when onFinish runs, but the page Inertia swapped in is the
    // confirmation.
    vi.spyOn(router, 'post').mockImplementation(((
      _url: string,
      _data: unknown,
      options: { onSuccess: (page: { url: string }) => void; onFinish: () => void },
    ) => {
      options.onSuccess({ url: '/shop/orders/42/confirmation' });
      options.onFinish();
    }) as never);

    renderHost({ ...stripeSetup, gateway: 'stripe', component: 'probe' });

    await act(async () => {
      await handle.pay();
    });

    expect(screen.queryByText(/^idle:/)).not.toBeInTheDocument();
  });

  it('says so and gives "Pay" back when placing the order gets no answer', async () => {
    const handle = payingProbe({ status: 'confirmed', reference: 'pi_123' });

    // A 419 or a server error: neither onSuccess nor onError.
    vi.spyOn(router, 'post').mockImplementation(((
      _url: string,
      _data: unknown,
      options: { onFinish: () => void },
    ) => options.onFinish()) as never);

    renderHost({ ...stripeSetup, gateway: 'stripe', component: 'probe' });

    await act(async () => {
      await handle.pay();
    });

    expect(
      screen.getByText(
        "idle: Your payment couldn't be completed. Try again or use another payment method.",
      ),
    ).toBeInTheDocument();
  });

  it('doesn\'t leave for a redirect URL that isn\'t http(s), and gives "Pay" back', async () => {
    const assign = vi.fn();

    vi.stubGlobal('location', { ...window.location, assign, href: window.location.href });

    const handle = payingProbe({ status: 'redirect', url: 'javascript:alert(1)' });

    renderHost({ ...stripeSetup, gateway: 'stripe', component: 'probe' });

    await act(async () => {
      await handle.pay();
    });

    expect(assign).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        "idle: Your payment couldn't be completed. Try again or use another payment method.",
      ),
    ).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("doesn't reload when the payable check fails, and says so", async () => {
    const contexts: PaymentDriverContext[] = [];
    const failures: (PaymentDriverFailure | null)[] = [];

    function Probe({ context, failure }: PaymentDriverComponentProps) {
      contexts.push(context);
      failures.push(failure);

      return null;
    }

    getRegistries().paymentDrivers.register('probe', Probe);

    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(new Response(null, { status: 419 }));

    const reload = vi.spyOn(router, 'reload');

    renderHost({ ...stripeSetup, gateway: 'stripe', component: 'probe' });

    for (let attempt = 0; attempt < 3; attempt++) {
      await act(async () => {
        await expect(last(contexts).stillPayable()).resolves.toBe(false);
      });
    }

    expect(reload).not.toHaveBeenCalled();
    expect(last(failures)).toMatchObject({
      message: "Your payment couldn't be completed. Try again or use another payment method.",
      source: 'server',
    });
  });

  it('leaves for the provider on a redirect', async () => {
    const assign = vi.fn();

    vi.stubGlobal('location', { ...window.location, assign, href: window.location.href });
    renderHost();

    await userEvent.click(screen.getByRole('button', { name: 'Continue to PayPal' }));

    expect(assign).toHaveBeenCalledWith('https://paypal.test/approve/PAY-789');
    vi.unstubAllGlobals();
  });
});

describe('registerPaymentDrivers', () => {
  it('registers the core drivers, which a satellite can replace', () => {
    function Custom() {
      return null;
    }

    registerPaymentDrivers();
    getRegistries().paymentDrivers.register('redirect', Custom);

    expect(getRegistries().paymentDrivers.get('redirect')?.component).toBe(Custom);
    expect(getRegistries().paymentDrivers.get('stripe-payment-element')?.component).toBe(
      StripePayment,
    );
  });
});
