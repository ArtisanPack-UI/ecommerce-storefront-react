import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { cartTotals, money } from '../../fixtures';
import { OrderTotals } from '../../src';

describe('OrderTotals', () => {
  it('draws the subtotal, a discount after a spoken minus, pending shipping and tax, and the total', () => {
    const { container } = render(<OrderTotals totals={cartTotals} />);

    expect(container.querySelector('[data-cart-subtotal]')).toHaveTextContent('$105.00');
    expect(container.querySelector('[data-cart-discount]')).toHaveTextContent(
      'SPRING10Minus−$10.50',
    );
    expect(container.querySelector('[data-cart-shipping="checkout"]')).toHaveTextContent(
      'ShippingCalculated at checkout',
    );
    expect(container.querySelector('[data-cart-tax="estimated"]')).toHaveTextContent(
      'Tax (estimated)Calculated at checkout',
    );
    expect(container.querySelector('[data-cart-total]')).toHaveTextContent('$94.50');
    expect(container.querySelectorAll('dl')).toHaveLength(2);
  });

  it('names a chosen rate, a free-shipping promotion and included tax', () => {
    const { container } = render(
      <OrderTotals
        totals={{
          ...cartTotals,
          discounts: [{ label: 'FREESHIP', amount: money(0), freeShipping: true }],
          shipping: { state: 'chosen', label: 'Express', amount: money(1500) },
          tax: { amount: money(800), estimated: false, inclusive: true },
        }}
      />,
    );

    expect(container.querySelector('[data-cart-discount]')).toHaveTextContent(
      'FREESHIPFree shipping',
    );
    expect(container.querySelector('[data-cart-shipping-method]')).toHaveTextContent('Express');
    expect(container.querySelector('[data-cart-shipping="chosen"]')).toHaveTextContent('$15.00');
    expect(screen.getByText('Included tax')).toBeInTheDocument();
    expect(container.querySelector('[data-cart-tax="calculated"]')).toHaveTextContent('$8.00');
  });

  it('says shipping is free, hides it when nothing ships, and takes pending texts', () => {
    const { container, rerender } = render(
      <OrderTotals
        totals={{ ...cartTotals, shipping: { state: 'free', label: null, amount: money(0) } }}
      />,
    );

    expect(container.querySelector('[data-cart-shipping="free"]')).toHaveTextContent('Free');

    rerender(
      <OrderTotals
        totals={{
          ...cartTotals,
          shipping: { state: 'none', label: null, amount: money(0) },
          tax: { amount: money(0), estimated: true, inclusive: true },
        }}
        taxPending="Enter your address"
      />,
    );

    expect(container.querySelector('[data-cart-shipping]')).toBeNull();
    expect(container.querySelector('[data-cart-tax]')).toHaveTextContent(
      'Included tax (estimated)Enter your address',
    );
  });
});
