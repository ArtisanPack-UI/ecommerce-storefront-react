import { setTranslations, type StorefrontMoney } from '@artisanpack-ui/ecommerce-storefront-core';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Money } from '../../src';

const money = (overrides: Partial<StorefrontMoney> = {}): StorefrontMoney => ({
  amount: 4800,
  currency: 'USD',
  formatted: '$48.00',
  magnitude: '$48.00',
  negative: false,
  equivalent: null,
  ...overrides,
});

describe('Money', () => {
  it('draws an amount left to right', () => {
    const { container } = render(<Money money={money()} />);
    const root = container.firstElementChild!;

    expect(root).toHaveClass('ec-money');
    expect(root).toHaveAttribute('data-currency', 'USD');
    expect(root.querySelector('bdi')).toHaveAttribute('dir', 'ltr');
    expect(root).toHaveTextContent('$48.00');
  });

  it('reads a negative amount as minus', () => {
    const { container } = render(
      <Money
        money={money({ amount: -500, formatted: '−$5.00', magnitude: '$5.00', negative: true })}
      />,
    );

    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('−');
    expect(container.querySelector('.apui-sr-only')).toHaveTextContent('Minus');
    expect(container).toHaveTextContent('$5.00');
  });

  it('shows the base-currency equivalent', () => {
    const { container } = render(
      <Money money={money({ currency: 'EUR', equivalent: '$52.00' })} />,
    );
    const equivalent = container.querySelector('[data-money-equivalent]')!;

    expect(equivalent).toHaveTextContent('approximately');
    expect(equivalent.querySelector('bdi')).toHaveTextContent('$52.00');
  });

  it('draws a dash for no amount', () => {
    setTranslations({ 'No amount': 'Sin importe' }, 'es');
    const { container } = render(<Money money={null} />);

    expect(container.firstElementChild).toHaveAttribute('data-tone', 'muted');
    expect(container).toHaveTextContent('Sin importe');
  });
});
