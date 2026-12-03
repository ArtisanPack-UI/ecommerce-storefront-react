import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { money, orderDetails, orderLine, orderTotals } from '../../fixtures';
import { OrderDetails, OrderTotals } from '../../src';
import { renderWithPage } from '../support/render';

describe('OrderDetails', () => {
  it('lists the lines with their options, SKU, quantity and totals', () => {
    renderWithPage(<OrderDetails order={orderDetails()} />);

    const items = screen.getByRole('region', { name: 'Items' });

    expect(within(items).getByText('3 items')).toBeInTheDocument();

    const [shirt, mug] = [...items.querySelectorAll('[data-order-line]')] as [Element, Element];

    expect(shirt).toHaveTextContent('Linen shirt');
    expect(shirt.querySelector('[data-order-line-options]')).toHaveTextContent(
      'Size: M · Color: Sand',
    );
    expect(shirt).toHaveTextContent('SKU: LS-M-SAND');
    expect(shirt.querySelector('[data-order-line-quantity]')).toHaveTextContent('2 × $48.00');
    expect(shirt.querySelector('[data-order-line-total]')).toHaveTextContent('$96.00');
    expect(shirt.querySelector('img')).toHaveAttribute('alt', '');

    // No options: the variant; no image: the placeholder icon.
    expect(mug.querySelector('[data-order-line-options]')).toHaveTextContent('Speckled');
    expect(mug.querySelector('img')).toBeNull();
    expect(mug).not.toHaveTextContent('SKU');
  });

  it('prices a free gift as free', () => {
    renderWithPage(
      <OrderDetails
        order={orderDetails({
          lines: [orderLine({ free: true, options: [], variant: null })],
          itemCount: 1,
        })}
      />,
    );

    const line = document.querySelector('[data-order-line]') as HTMLElement;

    expect(line.querySelector('[data-order-line-options]')).toHaveTextContent('Free gift');
    expect(line.querySelector('[data-order-line-quantity]')).toHaveTextContent('1 × Free');
    expect(line.querySelector('[data-order-line-total]')).toHaveTextContent('Free');
  });

  it('shows the addresses, payment method, email and the shopper note', () => {
    renderWithPage(<OrderDetails order={orderDetails({ customerNote: 'Side door, please.' })} />);

    const card = screen.getByRole('region', { name: 'Addresses and payment' });

    expect(card.querySelector('[data-order-shipping-address]')).toHaveTextContent(
      '12 Analytical Way',
    );
    expect(card.querySelector('[data-order-billing-same]')).toHaveTextContent('Same as shipping');
    expect(card.querySelector('[data-order-payment-method]')).toHaveTextContent('Card');
    expect(card).toHaveTextContent('ada@example.com');
    expect(within(card).getByRole('group', { name: 'Your note' })).toHaveTextContent(
      'Side door, please.',
    );
  });

  it('says no payment was needed and leaves out missing addresses', () => {
    renderWithPage(
      <OrderDetails
        order={orderDetails({
          paymentMethod: null,
          shippingAddress: null,
          billingAddress: null,
          billingSameAsShipping: false,
        })}
      />,
    );

    expect(document.querySelector('[data-order-payment-method]')).toHaveTextContent(
      'No payment needed',
    );
    expect(document.querySelector('[data-order-shipping-address]')).toBeNull();
    expect(document.querySelector('[data-order-billing-address]')).toBeNull();
  });

  it('links downloads to the account, or says they were emailed', () => {
    const order = orderDetails({
      downloads: [{ id: 7, name: 'Field guide', remaining: null, expires: 'April 4, 2026' }],
    });
    const { rerenderWithPage } = renderWithPage(
      <OrderDetails order={order} downloadsUrl="/account/downloads" />,
    );

    const downloads = screen.getByRole('region', { name: 'Downloads' });

    expect(downloads).toHaveTextContent('Unlimited downloads');
    expect(downloads).toHaveTextContent('Available until April 4, 2026');
    expect(within(downloads).getByRole('link', { name: 'Go to your downloads' })).toHaveAttribute(
      'href',
      '/account/downloads',
    );

    rerenderWithPage(<OrderDetails order={order} />);

    expect(
      screen
        .getByRole('region', { name: 'Downloads' })
        .querySelector('[data-order-downloads-email]'),
    ).toHaveTextContent("We've emailed your download links to ada@example.com.");
  });

  it('draws the order summary with any refunds after the total', () => {
    renderWithPage(<OrderTotals totals={orderTotals({ refunded: money(2800) })} />);

    expect(document.querySelector('[data-order-refunded]')).toHaveTextContent(
      'RefundedMinus−$28.00',
    );
  });

  it('leaves the refund row out when nothing was refunded', () => {
    renderWithPage(<OrderTotals totals={orderTotals()} />);

    expect(document.querySelector('[data-order-refunded]')).toBeNull();
  });
});
