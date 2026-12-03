import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import {
  confirmationProps,
  guestConfirmationProps,
  guestOrderShowProps,
  lookupProps,
  orderShowProps,
} from '../../fixtures';
import { OrderConfirmation, OrderLookup, OrderLookupLink, OrderShow } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('OrderConfirmation', () => {
  it('thanks the owner and links to the order in their account', () => {
    renderWithPage(<OrderConfirmation {...confirmationProps()} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Thank you for your order');
    expect(screen.getByText("We've sent a confirmation to ada@example.com.")).toBeInTheDocument();
    expect(document.querySelector('[data-order-number]')).toHaveTextContent('NW-1042');
    expect(document.querySelector('[data-order-status]')).toHaveTextContent('Processing');
    expect(document.querySelector('[data-order-guest-hints]')).toBeNull();
    expect(screen.getByRole('link', { name: 'View in your account' })).toHaveAttribute(
      'href',
      'https://shop.test/account/orders/501',
    );
    expect(screen.getByRole('link', { name: 'Continue shopping' })).toHaveAttribute(
      'href',
      'https://shop.test/shop',
    );
  });

  it('offers a guest an account and the order lookup', () => {
    renderWithPage(<OrderConfirmation {...guestConfirmationProps()} />);

    const hints = document.querySelector('[data-order-guest-hints]') as HTMLElement;

    expect(hints.querySelector('[data-order-hint="register"]')).toHaveTextContent(
      'Create an account to track orders',
    );
    expect(within(hints).getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      'https://shop.test/register',
    );
    expect(hints.querySelector('[data-order-hint="lookup"]')).toHaveTextContent(
      'Find it any time with your email and order number NW-1042.',
    );
    expect(screen.queryByRole('link', { name: 'View in your account' })).toBeNull();
    expect(document.querySelector('[data-order-downloads-email]')).toBeInTheDocument();
  });

  it('uses an h2 when the page has its own title', () => {
    renderWithPage(<OrderConfirmation {...confirmationProps()} showTitle={false} />);

    expect(screen.getByRole('heading', { name: 'Thank you for your order' }).tagName).toBe('H2');
  });
});

describe('OrderLookup', () => {
  it('posts the email and order number', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<OrderLookup {...lookupProps()} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Find your order');

    await userEvent.type(screen.getByLabelText(/Email/), 'ada@example.com');
    await userEvent.type(screen.getByLabelText(/Order number/), ' NW-1042');
    await userEvent.click(screen.getByRole('button', { name: 'Find my order' }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/order-lookup',
      { email: 'ada@example.com', order_number: ' NW-1042' },
      expect.objectContaining({ preserveScroll: true }),
    );
  });

  it('announces a failure and marks the order number invalid when nothing matched', () => {
    renderWithPage(
      <OrderLookup
        {...lookupProps({
          failure: {
            message: "We couldn't find an order with that email address and order number.",
            notFound: true,
          },
        })}
      />,
    );

    const region = document.querySelector('.ec-lookup__failure') as HTMLElement;

    expect(region).toHaveAttribute('role', 'alert');
    expect(region).toHaveAttribute('aria-live', 'assertive');
    expect(region).toHaveTextContent("We couldn't find an order");
    expect(region).toHaveTextContent(
      'Check the order number and use the same email as at checkout.',
    );
    expect(screen.getByLabelText(/Order number/)).toHaveAttribute('aria-invalid', 'true');
  });

  it('keeps the order number valid on a lockout', () => {
    renderWithPage(
      <OrderLookup
        {...lookupProps({
          failure: { message: 'Too many attempts. Try again in 5 minutes.', notFound: false },
        })}
      />,
    );

    expect(document.querySelector('.ec-lookup__failure')).not.toHaveTextContent(
      'Check the order number',
    );
    expect(screen.getByLabelText(/Order number/)).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('summarizes validation errors and links them to their fields', () => {
    renderWithPage(<OrderLookup {...lookupProps()} />, {
      props: { errors: { email: 'Enter a valid email address.' } },
    });

    const summary = document.querySelector('[data-error-summary]') as HTMLElement;

    expect(summary).toHaveTextContent('Fix 1 thing to continue');

    const link = within(summary).getByRole('link', { name: 'Enter a valid email address.' });

    expect(link.getAttribute('href')).toBe(`#${screen.getByLabelText(/Email/).id}`);
  });

  it('links signed-out shoppers to sign in', () => {
    const { rerenderWithPage } = renderWithPage(<OrderLookup {...lookupProps()} />);

    expect(screen.getByRole('link', { name: 'Sign in to see all your orders' })).toHaveAttribute(
      'href',
      'https://shop.test/login',
    );

    rerenderWithPage(<OrderLookup {...lookupProps({ loginUrl: null })} />);

    expect(document.querySelector('[data-order-lookup-login]')).toBeNull();
  });
});

describe('OrderLookupLink', () => {
  it('links to the lookup, or draws nothing without a URL', () => {
    const { container, rerenderWithPage } = renderWithPage(
      <OrderLookupLink href="https://shop.test/shop/order-lookup" />,
    );

    expect(container).toHaveTextContent('Ordered as a guest? Find your order');

    rerenderWithPage(<OrderLookupLink href={null} />);

    expect(container).toBeEmptyDOMElement();
  });
});

describe('OrderShow', () => {
  it('shows the order with its shipment, messages and Buy again', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<OrderShow {...orderShowProps()} />);

    expect(screen.getByRole('link', { name: 'All orders' })).toHaveAttribute(
      'href',
      'https://shop.test/account/orders',
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Order NW-1042');
    expect(document.querySelector('.ec-order-show__meta')).toHaveTextContent(
      'Placed March 4, 2026 · , 3 items · , $126.53',
    );

    const shipment = screen.getByRole('region', { name: 'Shipment' });

    expect(within(shipment).getByRole('list', { name: 'Shipment progress' })).toBeInTheDocument();
    expect(shipment.querySelectorAll('[data-order-shipment-step]')).toHaveLength(4);
    expect(shipment).toHaveTextContent('UPS · , shipped March 5, 2026');
    expect(shipment.querySelector('[data-order-tracking-number]')).toHaveTextContent(
      '1Z999AA10123456784',
    );
    expect(within(shipment).getByRole('link', { name: /Track package/ })).toHaveAttribute(
      'target',
      '_blank',
    );

    expect(screen.getByRole('region', { name: 'Messages from the store' })).toHaveTextContent(
      'Your mug was packed separately',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Buy again' }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/account/orders/501/buy-again',
      {},
      expect.objectContaining({ preserveScroll: true }),
    );
  });

  it('numbers several shipments', () => {
    const props = orderShowProps();
    const shipment = props.order.shipments[0]!;

    renderWithPage(
      <OrderShow
        {...props}
        order={{ ...props.order, shipments: [shipment, { ...shipment, id: 32 }] }}
      />,
    );

    expect(screen.getByRole('region', { name: 'Shipment 1 of 2' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Shipment 2 of 2' })).toBeInTheDocument();
  });

  it('shows a guest the order read-only, back to the lookup, with its refunds', () => {
    renderWithPage(<OrderShow {...guestOrderShowProps()} />);

    expect(document.querySelector('[data-account-order-read-only]')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Buy again' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'All orders' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Order lookup' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/order-lookup',
    );
    expect(screen.queryByRole('region', { name: /Shipment/ })).toBeNull();

    const refunds = screen.getByRole('region', { name: 'Refunds' });

    expect(refunds).toHaveTextContent('March 8, 2026');
    expect(refunds).toHaveTextContent('Pending');
    expect(document.querySelector('[data-order-refunded]')).toHaveTextContent('$28.00');
  });
});
