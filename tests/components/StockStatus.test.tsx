import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { stock } from '../../fixtures';
import { StockStatus } from '../../src';

describe('StockStatus', () => {
  it('draws a soft badge with the status icon', () => {
    const { container } = render(<StockStatus stock={stock.lowStock} />);
    const badge = container.querySelector('.ec-stock')!;

    expect(badge).toHaveClass('apui-badge');
    expect(badge).toHaveAttribute('data-variant', 'soft');
    expect(badge).toHaveAttribute('data-color', 'warning');
    expect(badge).toHaveAttribute('data-stock-status', 'low_stock');
    expect(badge.querySelector('svg')).not.toBeNull();
    expect(badge).toHaveTextContent('Only 3 left');
  });

  it('draws a compact dot badge', () => {
    const { container } = render(<StockStatus stock={stock.outOfStock} compact />);
    const badge = container.querySelector('.ec-stock')!;

    expect(badge).toHaveAttribute('data-variant', 'ghost');
    expect(badge).toHaveAttribute('data-color', 'error');
  });

  it('hides a compact in-stock badge', () => {
    const { container } = render(<StockStatus stock={stock.inStock} compact />);

    expect(container).toBeEmptyDOMElement();
  });
});
