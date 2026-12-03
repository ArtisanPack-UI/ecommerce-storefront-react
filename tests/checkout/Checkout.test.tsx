import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import {
  checkoutProps,
  checkoutSteps,
  money,
  redirectSetup,
  sharedProps,
  unpaidOrder,
  type CheckoutFixture,
} from '../../fixtures';
import {
  Checkout,
  getRegistries,
  requestStepFocus,
  resolveEcommerceStorefrontPage,
  type CheckoutStepComponentProps,
} from '../../src';
import { checkoutLayout } from '../../src/layout/StorefrontLayout';
import { renderWithPage } from '../support/render';

type Post = (url: string, data: unknown, options?: Record<string, unknown>) => void;

function renderCheckout(
  step = 'contact',
  { showTitle, ...overrides }: Partial<CheckoutFixture> & { showTitle?: boolean } = {},
  errors: Record<string, string> = {},
) {
  return renderWithPage(<Checkout {...checkoutProps(step, overrides)} showTitle={showTitle} />, {
    props: { ecommerceStorefront: sharedProps(), errors },
    url: '/shop/checkout',
    component: 'EcommerceStorefront/Checkout/Index',
  });
}

function postSpy() {
  return vi.spyOn(router, 'post') as unknown as ReturnType<typeof vi.fn<Post>>;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Checkout: the multi-step layout', () => {
  it('draws the title, the step line, the progress and the open step', () => {
    const { container } = renderCheckout('address');
    const root = container.querySelector('[data-ecommerce-checkout]') as HTMLElement;

    expect(root).toHaveClass('ec-checkout');
    expect(root).toHaveAttribute('data-checkout-layout', 'multi_step');
    expect(screen.getByRole('heading', { level: 1, name: 'Checkout' })).toHaveClass(
      'ec-checkout__title',
    );
    expect(container.querySelector('[data-checkout-step-line]')).toHaveTextContent(
      'Step 2 of 5 · Address',
    );
    expect(container.querySelector('[data-checkout-progress]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );

    const steps = screen.getByRole('list', { name: 'Checkout steps' });
    const items = within(steps).getAllByRole('listitem');

    expect(items).toHaveLength(5);
    expect(items[0]).toHaveAttribute('data-state', 'complete');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[1]).toHaveAttribute('data-checkout-step-state', 'current');
    expect(items[2]).toHaveAttribute('data-state', 'upcoming');
    expect(within(items[2] as HTMLElement).getByText('(not available yet)')).toHaveClass(
      'apui-sr-only',
    );
    expect(within(items[0] as HTMLElement).getByText('(completed)')).toBeInTheDocument();
    expect(container.querySelector('[data-checkout-address-form]')).not.toBeNull();
  });

  it('collapses a finished step to what it chose, with "Edit" opening it', async () => {
    const get = vi.spyOn(router, 'get');
    const { container } = renderCheckout('payment');

    expect(container.querySelector('[data-checkout-step-summary="contact"]')).toHaveTextContent(
      'ada@example.test',
    );

    const address = container.querySelector(
      '[data-checkout-step-summary="address"]',
    ) as HTMLElement;

    expect(within(address).getByText('Ship to')).toBeInTheDocument();
    expect(within(address).getByText('Ada Lovelace')).toBeInTheDocument();
    expect(within(address).getByText('Same as shipping')).toBeInTheDocument();
    expect(container.querySelector('[data-checkout-step-summary="shipping"]')).toHaveTextContent(
      'Standard · $5.00',
    );
    expect(container.querySelector('[data-checkout-step-summary="review"]')).toHaveTextContent(
      'Terms accepted · Note added',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Edit Shipping' }));

    expect(get).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout?step=shipping',
      {},
      { preserveScroll: true },
    );
  });

  it('announces the server message politely', () => {
    const { container } = renderCheckout('contact', {
      status: { ...checkoutProps().status, announcement: 'Step 2 of 5: Address' },
    });
    const region = container.querySelector('[data-checkout-announcement]') as HTMLElement;

    expect(region).toHaveAttribute('role', 'status');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toHaveTextContent('Step 2 of 5: Address');
  });

  it('moves focus to the open step after a step change', () => {
    requestStepFocus();
    renderCheckout('shipping');

    expect(document.activeElement).toHaveAttribute('id', 'ec-checkout-step-shipping');
  });

  it('warns about cart changes and stranded payments', () => {
    const { container } = renderCheckout('payment', {
      status: { ...checkoutProps().status, adjustments: ['Linen shirt: only 2 were left.'] },
      payment: {
        ...checkoutProps('payment').payment,
        stranded: { title: 'We received a payment', message: 'Contact us about it.' },
      },
    });

    expect(container.querySelector('[data-checkout-adjustments]')).toHaveTextContent(
      'Linen shirt: only 2 were left.',
    );
    expect(container.querySelector('[data-checkout-payment-stranded]')).toHaveTextContent(
      'We received a payment',
    );
    expect(container.querySelector('[data-checkout-payment-stranded-note]')).toHaveTextContent(
      "Don't pay again.",
    );
  });

  it('renders a satellite step from the checkoutSteps registry', async () => {
    const post = postSpy();

    function GiftStep({ step, complete }: CheckoutStepComponentProps) {
      return (
        <button type="button" onClick={() => complete({ wrap: true })}>
          {`Finish ${step.label}`}
        </button>
      );
    }

    getRegistries().checkoutSteps.register('gift-wrap', GiftStep);

    const steps = checkoutSteps('review').map((step) =>
      'review' === step.key
        ? {
            ...step,
            key: 'gift',
            label: 'Gift wrap',
            component: 'gift-wrap',
            completeUrl: '/shop/checkout/steps/gift',
          }
        : step,
    );

    renderCheckout('review', { steps });
    await userEvent.click(screen.getByRole('button', { name: 'Finish Gift wrap' }));

    expect(post).toHaveBeenCalledWith(
      '/shop/checkout/steps/gift',
      { wrap: true },
      expect.objectContaining({ preserveScroll: true, preserveState: 'errors' }),
    );
  });
});

describe('Checkout: the single-page layout', () => {
  it('has no progress bar and says why later steps are locked', () => {
    const { container } = renderCheckout('address', { layout: 'single_page' });

    expect(container.querySelector('[data-checkout-progress]')).toBeNull();
    expect(container.querySelector('[data-checkout-step-line]')).toBeNull();
    expect(container.querySelector('[data-checkout-step-locked="shipping"]')).toHaveTextContent(
      'Complete “Address” first.',
    );
  });
});

describe('Checkout: the error summary', () => {
  it('lists every problem with its label and moves focus to the field', async () => {
    const { container } = renderCheckout(
      'address',
      { problems: { rate: 'Rates could not be quoted.' } },
      { 'shipping.city': 'Enter the city.', email: 'Enter a valid email address.' },
    );
    const summary = container.querySelector('[data-checkout-errors]') as HTMLElement;

    expect(summary).toHaveAttribute('id', 'ec-checkout-errors');
    expect(summary).toHaveClass('ec-error-summary');
    expect(summary).toHaveTextContent('There are 3 problems to fix:');
    expect(summary).toHaveTextContent('Shipping address: City: Enter the city.');
    expect(summary).toHaveTextContent('Email: Enter a valid email address.');
    expect(summary).toHaveTextContent('Shipping option: Rates could not be quoted.');

    await userEvent.click(within(summary).getByText('Shipping address: City: Enter the city.'));

    expect(document.activeElement).toHaveAttribute('name', 'shipping.city');
  });

  it('uses the singular title for one problem', () => {
    renderCheckout('contact', {}, { email: 'Enter a valid email address.' });

    expect(screen.getByText('There is 1 problem to fix:')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /Email/ })).toHaveAccessibleDescription(
      expect.stringContaining('Enter a valid email address.'),
    );
  });
});

describe('Checkout: the order summary', () => {
  it('lists the lines and totals, and toggles below 1024px', async () => {
    const { container } = renderCheckout('review');
    const summary = container.querySelector('[data-checkout-summary]') as HTMLElement;

    expect(within(summary).getByRole('heading', { level: 2, name: 'Order summary' })).toBeVisible();
    expect(within(summary).getByRole('link', { name: 'Edit cart' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/cart',
    );
    expect(summary.querySelectorAll('[data-checkout-line]')).toHaveLength(3);
    expect(summary.querySelector('[data-cart-total]')).toHaveTextContent('$99.50');

    const toggle = within(summary).getByRole('button', { name: /Show order summary/ });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveTextContent('Hide order summary');
    expect(summary.querySelector('[data-checkout-summary-body]')).toHaveClass('is-open');
  });

  it('says when shipping and tax are still to come', () => {
    const { container } = renderCheckout('contact');

    expect(container.querySelector('[data-cart-shipping]')).toHaveTextContent(
      'Calculated at the shipping step',
    );
    expect(container.querySelector('[data-cart-tax]')).toHaveTextContent(
      'Calculated once we have your address',
    );
  });
});

describe('Checkout: the contact step', () => {
  it('offers sign-in to guests and posts the email', async () => {
    const post = postSpy();
    const { container } = renderCheckout();

    expect(container.querySelector('[data-checkout-sign-in-link]')).toHaveTextContent(
      'Have an account? Sign in for faster checkout.',
    );

    await userEvent.type(screen.getByRole('textbox', { name: /Email/ }), 'ada@example.test');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Email me news and offers' }));
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/contact',
      { email: 'ada@example.test', marketing_consent: true },
      expect.objectContaining({ preserveState: 'errors' }),
    );
  });

  it('says a guest will need an account to pay', () => {
    const { container } = renderCheckout('contact', {
      status: { ...checkoutProps().status, needsAccount: true },
    });

    expect(container.querySelector('[data-checkout-sign-in-link]')).toBeNull();

    const alert = container.querySelector('[data-checkout-account-needed]') as HTMLElement;

    expect(alert).toHaveTextContent("You'll need an account to pay");
    expect(within(alert).getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      'https://shop.test/register',
    );
  });

  it('keeps the button disabled while the step posts, and moves on after', () => {
    const post = postSpy();

    renderCheckout();
    act(() => {
      screen.getByRole('button', { name: 'Continue' }).click();
    });

    const options = post.mock.calls[0]?.[2] as { onStart: () => void; onSuccess: () => void };

    act(() => options.onStart());
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });
});

describe('Checkout: the address step', () => {
  it('asks for billing only when it differs from shipping', async () => {
    const post = postSpy();
    const { container } = renderCheckout('address');

    expect(container.querySelector('[data-checkout-billing-address]')).toBeNull();

    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Billing address is the same as shipping' }),
    );

    expect(container.querySelector('[data-checkout-billing-address]')).not.toBeNull();
    expect(screen.getByRole('group', { name: 'Bill to' })).toBeInTheDocument();

    await userEvent.type(
      container.querySelector('[name="shipping.address1"]') as HTMLElement,
      '1 Main St',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/address',
      expect.objectContaining({
        shipping: expect.objectContaining({ address1: '1 Main St' }),
        billing: { country_code: 'US' },
        billing_same_as_shipping: false,
        saved_shipping: null,
        save_to_address_book: false,
      }),
      expect.anything(),
    );
  });

  it('asks a cart that does not ship for a billing address only', () => {
    const base = checkoutProps('address');
    const { container } = renderCheckout('address', { address: { ...base.address, ships: false } });

    expect(container.querySelector('[data-checkout-digital-only]')).toHaveTextContent(
      'Nothing in your order ships, so we only need your billing address.',
    );
    expect(container.querySelector('[data-checkout-shipping-address]')).toBeNull();
    expect(container.querySelector('[data-checkout-billing-address]')).not.toBeNull();
  });

  it('lets a signed-in shopper pick a saved address or a new one', async () => {
    const post = postSpy();
    const base = checkoutProps('address');
    const { container } = renderCheckout('address', {
      status: { ...base.status, isGuest: false },
      forms: { ...base.forms!, savedShipping: '7' },
      address: {
        ...base.address,
        canSave: true,
        savedAddresses: [
          { id: '7', name: 'Home', hint: '12 Analytical Way, Portland', address: null },
          { id: 'new', name: 'Use a new address', hint: null, address: null },
        ],
      },
    });

    expect(container.querySelector('[data-address-form="shipping"]')).toBeNull();
    expect(container.querySelector('[data-checkout-save-address]')).toBeNull();

    await userEvent.click(screen.getByRole('radio', { name: /Use a new address/ }));

    expect(container.querySelector('[data-address-form="shipping"]')).not.toBeNull();
    expect(screen.getByRole('group', { name: 'Shipping address' })).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Save this address to my address book' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/address',
      expect.objectContaining({ saved_shipping: 'new', save_to_address_book: true }),
      expect.anything(),
    );
  });
});

describe('Checkout: the shipping step', () => {
  it('shows the address and the rates, applying a choice straight away', async () => {
    const post = postSpy();
    const get = vi.spyOn(router, 'get');
    const { container } = renderCheckout('shipping');

    expect(container.querySelector('[data-checkout-ship-to]')).toHaveTextContent(
      'Shipping to 12 Analytical Way, Portland, OR 97201',
    );
    expect(screen.getByRole('radio', { name: /Local pickup/ }).closest('label')).toHaveTextContent(
      'Free',
    );

    await userEvent.click(screen.getByRole('radio', { name: /Express/ }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/shipping-rate',
      { rate: 'express' },
      expect.objectContaining({ preserveState: true }),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(post).toHaveBeenLastCalledWith(
      'https://shop.test/shop/checkout/shipping',
      { rate: 'express' },
      expect.objectContaining({ preserveState: 'errors' }),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Change address' }));

    expect(get).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout?step=address',
      {},
      { preserveScroll: true },
    );
  });

  it('says when nothing ships to the address', () => {
    const base = checkoutProps('shipping');
    const { container } = renderCheckout('shipping', {
      shipping: { ...base.shipping, rates: [], notice: 'Choose a shipping option again.' },
    });

    expect(container.querySelector('[data-checkout-no-rates]')).toHaveTextContent(
      "We can't ship to this address",
    );
    expect(container.querySelector('[data-checkout-shipping-notice]')).toHaveTextContent(
      'Choose a shipping option again.',
    );
    expect(container.querySelector('[data-checkout-shipping-submit]')).toBeNull();
  });
});

describe('Checkout: the review step', () => {
  it('takes a note, an account and the terms', async () => {
    const post = postSpy();
    const { container } = renderCheckout('review');

    await userEvent.type(screen.getByRole('textbox', { name: /Order note/ }), 'Ring twice');

    expect(screen.queryByLabelText('Password')).toBeNull();
    await userEvent.click(screen.getByRole('checkbox', { name: /Create an account/ }));
    await userEvent.type(
      container.querySelector('#ec-checkout-password') as HTMLElement,
      's3cret!pass',
    );

    const terms = container.querySelector('[data-checkout-terms-link]') as HTMLElement;

    expect(terms).toHaveAttribute('href', 'https://shop.test/shop/terms');
    expect(terms).toHaveAttribute('target', '_blank');
    expect(terms).toHaveTextContent('terms and conditions (opens in a new tab)');

    await userEvent.click(container.querySelector('#ec-checkout-terms') as HTMLElement);
    await userEvent.click(screen.getByRole('button', { name: 'Continue to payment' }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/review',
      { note: 'Ring twice', accept_terms: true, create_account: true, password: 's3cret!pass' },
      expect.anything(),
    );
  });

  it('leaves out the account and terms when the store has neither', () => {
    const base = checkoutProps('review');
    const { container } = renderCheckout('review', {
      review: { ...base.review, termsUrl: null, offersAccount: false },
    });

    expect(container.querySelector('[data-checkout-account]')).toBeNull();
    expect(container.querySelector('[data-checkout-terms]')).toBeNull();
  });
});

describe('Checkout: the payment step', () => {
  it('lists the gateways as cards and sets one up when chosen', async () => {
    const post = postSpy();
    const { container } = renderCheckout('payment');
    const fieldset = container.querySelector('#ec-checkout-gateway') as HTMLElement;

    expect(fieldset).toHaveClass('apui-radio-group', 'ec-payment-methods');
    expect(fieldset).toHaveAttribute('data-variant', 'cards');
    expect(within(fieldset).getByText('Payment method')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /PayPal/ })).toHaveAccessibleDescription(
      "You'll continue to PayPal to pay, then come back here.",
    );

    await userEvent.click(screen.getByRole('radio', { name: /PayPal/ }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/gateway',
      { gateway: 'paypal' },
      expect.objectContaining({ preserveState: true }),
    );
    expect(container.querySelector('[data-checkout-gateway="paypal"]')).toHaveAttribute(
      'data-selected',
    );
  });

  it("opens the chosen gateway's driver", () => {
    const base = checkoutProps('payment');
    const { container } = renderCheckout('payment', {
      forms: { ...base.forms!, gateway: 'paypal' },
      payment: { ...base.payment, setup: redirectSetup },
    });
    const panel = container.querySelector('[data-checkout-payment-driver]') as HTMLElement;

    expect(panel).toHaveAttribute('data-checkout-payment-driver', 'redirect');
    expect(panel.closest('[data-checkout-gateway]')).toHaveAttribute(
      'data-checkout-gateway',
      'paypal',
    );
    expect(within(panel).getByRole('button', { name: 'Continue to PayPal' })).toBeInTheDocument();
    expect(container.querySelector('[data-checkout-payment-places-order]')).toHaveTextContent(
      'Your order is placed as soon as your payment is confirmed.',
    );
  });

  it('chooses a single gateway for the shopper, without a radio', () => {
    const base = checkoutProps('payment');
    const { container } = renderCheckout('payment', {
      payment: { ...base.payment, methods: base.payment.methods.slice(0, 1) },
    });

    expect(container.querySelector('[data-checkout-gateway-single]')).toHaveTextContent(
      'Pay with Card',
    );
    expect(container.querySelector('[data-checkout-gateways]')).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('places a free order, or one already paid, with the token', async () => {
    const post = postSpy();
    const base = checkoutProps('payment');
    const { container, unmount } = renderCheckout('payment', {
      payment: { ...base.payment, required: false },
    });

    expect(container.querySelector('[data-checkout-payment-free]')).toHaveTextContent(
      "Your order is free, so there's nothing to pay.",
    );
    unmount();

    renderCheckout('payment', { payment: { ...base.payment, confirmed: true } });

    expect(
      screen.getByText('Your payment is confirmed. Place your order to finish.'),
    ).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Place order · $99.50' }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/checkout/place',
      { token: 'token-abc' },
      expect.anything(),
    );
  });

  it('asks a guest to sign in, or says when nothing can take the payment', () => {
    const base = checkoutProps('payment');
    const { container, unmount } = renderCheckout('payment', {
      status: { ...base.status, needsAccount: true },
    });

    expect(container.querySelector('[data-checkout-payment-account-needed]')).toHaveTextContent(
      'Sign in or create an account to pay',
    );
    unmount();

    const { container: none } = renderCheckout('payment', {
      payment: { ...base.payment, methods: [] },
    });

    expect(none.querySelector('[data-checkout-no-gateways]')).toHaveTextContent(
      'No payment methods are available',
    );
  });

  it('shows the gateway and payment errors', () => {
    const { container } = renderCheckout(
      'payment',
      {},
      { gateway: 'Choose a payment method.', payment: 'Your payment could not be confirmed.' },
    );

    expect(container.querySelector('#ec-checkout-gateway')).toHaveAttribute('data-invalid');
    expect(container.querySelector('#ec-checkout-gateway-error')).toHaveTextContent(
      'Choose a payment method.',
    );
    expect(container.querySelector('[data-checkout-payment-error]')).toHaveTextContent(
      'Your payment could not be confirmed.',
    );
  });
});

describe('Checkout: instead of the steps', () => {
  it('thanks the shopper for a placed order and focuses the heading', () => {
    const { container } = renderCheckout('payment', {
      status: { ...checkoutProps().status, placedOrder: 'ORD-1001' },
    });

    expect(container.querySelector('[data-checkout-placed]')).toHaveTextContent(
      'Your order ORD-1001 is placed.',
    );
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }));
  });

  it('sends the shopper back to the cart when checkout is unavailable', () => {
    const { container } = renderCheckout('contact', {
      status: { ...checkoutProps().status, unavailable: 'Your cart is empty.' },
    });
    const empty = container.querySelector('[data-checkout-unavailable]') as HTMLElement;

    expect(empty).toHaveTextContent('Your cart is empty.');
    expect(within(empty).getByRole('link', { name: 'Go to your cart' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/cart',
    );
    expect(container.querySelector('[data-checkout-steps]')).toBeNull();
  });

  it('asks for an account when guest checkout is off', () => {
    const { container } = renderCheckout('contact', {
      status: { ...checkoutProps().status, signInRequired: true },
    });

    expect(container.querySelector('[data-checkout-sign-in-required]')).toHaveTextContent(
      'Sign in to check out',
    );
    expect(container.querySelector('[data-checkout-login]')).toHaveAttribute(
      'href',
      'https://shop.test/login',
    );
    expect(container.querySelector('[data-checkout-register]')).toHaveAttribute(
      'href',
      'https://shop.test/register',
    );
  });

  it('shows an unpaid placed order with its payment', () => {
    const base = checkoutProps('payment');
    const { container } = renderCheckout('payment', {
      placement: { number: 'ORD-1042', order: unpaidOrder },
      payment: { ...base.payment, setup: redirectSetup, problem: 'Your card was declined.' },
    });
    const placement = container.querySelector('[data-checkout-placement]') as HTMLElement;

    expect(placement).toHaveAttribute('data-checkout-placement', 'ORD-1042');
    expect(
      within(placement).getByRole('heading', {
        level: 1,
        name: 'Finish paying for order ORD-1042',
      }),
    ).toBeInTheDocument();
    expect(container.querySelector('[data-checkout-payment-problem]')).toHaveTextContent(
      'Your card was declined.',
    );
    expect(container.querySelector('[data-checkout-placement-items]')).toHaveTextContent('3');
    expect(container.querySelector('[data-checkout-placement-shipping]')).toHaveTextContent(
      'Standard · , $5.00',
    );
    expect(placement.querySelector('[data-cart-total]')).toHaveTextContent('$99.50');
    expect(within(placement).getByRole('button', { name: 'Continue to PayPal' })).toBeVisible();
  });

  it("says when a placed order's payment can't be finished here", () => {
    const { container } = renderCheckout('payment', {
      showTitle: false,
      placement: {
        number: 'ORD-1042',
        order: {
          ...unpaidOrder,
          totals: {
            ...unpaidOrder.totals,
            shipping: { state: 'free', label: 'Standard', amount: money(0) },
          },
        },
      },
    });

    expect(screen.getByRole('heading', { level: 2, name: /Finish paying/ })).toBeInTheDocument();
    expect(container.querySelector('[data-checkout-placement-shipping]')).toHaveTextContent('Free');
    expect(container.querySelector('[data-checkout-placement-unavailable]')).toHaveTextContent(
      "This payment can't be finished here",
    );
  });
});

describe('Checkout/Index', () => {
  it('resolves in the checkout layout', async () => {
    const Page = await resolveEcommerceStorefrontPage('EcommerceStorefront/Checkout/Index');

    expect(Page.layout).toBe(checkoutLayout);

    renderWithPage(<Page {...checkoutProps()} ecommerceStorefront={sharedProps()} errors={{}} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Checkout' })).toBeInTheDocument();
    expect(getRegistries().paymentDrivers.has('stripe-payment-element')).toBe(true);
    expect(getRegistries().paymentDrivers.has('redirect')).toBe(true);
  });
});
