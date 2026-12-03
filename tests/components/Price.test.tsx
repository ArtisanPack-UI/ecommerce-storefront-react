import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { prices } from '../../fixtures';
import { Price } from '../../src';

describe('Price', () => {
  it('draws a regular price', () => {
    const { container } = render(<Price price={prices.regular} />);
    const root = container.firstElementChild!;

    expect(root).toHaveClass('ec-price');
    expect(root).toHaveAttribute('data-size', 'md');
    expect(root).not.toHaveAttribute('data-on-sale');
    expect(root.querySelector('.ec-price__amount')).toHaveTextContent('$48.00');
  });

  it('draws a sale with the original price and the discount badge', () => {
    const { container } = render(<Price price={prices.sale} />);

    expect(container.firstElementChild).toHaveAttribute('data-on-sale', '');
    expect(container.querySelector('ins')).toHaveTextContent('Sale price $36.00');
    expect(container.querySelector('del')).toHaveTextContent('Original price $48.00');
    expect(container.querySelector('[data-price-discount]')).toHaveTextContent('25% off');
  });

  it('leaves out the badge when asked', () => {
    const { container } = render(<Price price={prices.sale} saleBadge={false} />);

    expect(container.querySelector('[data-price-discount]')).toBeNull();
  });

  it('reads a range as from-to and hides the visual dash', () => {
    const { container } = render(<Price price={prices.rangeSale} />);

    expect(screen.getByText('From $18.00 to $32.00')).toHaveClass('apui-sr-only');
    expect(container.querySelector('.ec-price__amount')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.ec-price__amount')).toHaveAttribute('data-tone', 'sale');
    expect(screen.getByText('On sale')).toHaveClass('apui-sr-only');
  });

  it('draws a range as a starting price', () => {
    const { container } = render(<Price price={prices.range} from />);

    expect(container.querySelector('.ec-price__from')).toHaveTextContent('From $24.00');
    expect(container.querySelector('.ec-price__from .ec-price__amount')).toHaveTextContent(
      '$24.00',
    );
  });

  it('draws a free price', () => {
    const { container } = render(<Price price={prices.free} />);

    expect(container.querySelector('[data-tone="free"]')).toHaveTextContent('Free');
  });

  it('adds the tax note unless hidden', () => {
    const { container, rerender } = render(<Price price={prices.taxed} size="lg" />);

    expect(container.querySelector('.ec-price__note')).toHaveTextContent('incl. VAT');
    expect(container.firstElementChild).toHaveAttribute('data-size', 'lg');

    rerender(<Price price={prices.taxed} showTax={false} />);

    expect(container.querySelector('.ec-price__note')).toBeNull();
  });

  it('says when there is no price', () => {
    const { container, rerender } = render(<Price price={null} />);

    expect(container.firstElementChild).toHaveAttribute('data-price', 'unavailable');
    expect(container).toHaveTextContent('Price unavailable');

    rerender(<Price price={prices.unavailable} />);

    expect(container).toHaveTextContent('Price unavailable');
  });
});
