import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { rating } from '../../fixtures';
import { RatingSummary } from '../../src';

describe('RatingSummary', () => {
  it('links the summary with one spoken label', () => {
    render(<RatingSummary rating={rating(4.5, 12, '/shop/products/linen-shirt#reviews')} />);
    const link = screen.getByRole('link', { name: 'Rated 4.5 out of 5, 12 reviews' });

    expect(link).toHaveClass('ec-rating');
    expect(link).toHaveAttribute('href', '/shop/products/linen-shirt#reviews');
    expect(link.querySelector('[data-rating-stars="4.5"]')).toHaveAttribute('aria-hidden', 'true');
    expect(link.querySelector('.ec-rating__count')).toHaveTextContent('12 reviews');
    expect(link.querySelector('.apui-sr-only')).toBeNull();
  });

  it('reads the label as screen-reader text without a link', () => {
    const { container } = render(<RatingSummary rating={rating(4, 3)} />);

    expect(container.querySelector('a')).toBeNull();
    expect(container.querySelector('.apui-sr-only')).toHaveTextContent(
      'Rated 4 out of 5, 3 reviews',
    );
  });

  it('draws one star and the count when compact', () => {
    const { container } = render(<RatingSummary rating={rating(4, 3)} compact />);

    expect(container.firstElementChild).toHaveAttribute('data-compact', '');
    expect(container.querySelector('[data-rating-star]')).not.toBeNull();
    expect(container.querySelector('.ec-rating__count')).toHaveTextContent('(3)');
  });

  it('refuses an unsafe link', () => {
    const { container } = render(
      <RatingSummary rating={rating(4, 3)} href="javascript:alert(1)" />,
    );

    expect(container.querySelector('a')).toBeNull();
  });

  it('says there are no reviews, or draws nothing', () => {
    const { container, rerender } = render(<RatingSummary rating={rating(0, 0)} />);

    expect(container.firstElementChild).toHaveAttribute('data-rating-summary', 'empty');
    expect(container).toHaveTextContent('No reviews yet');

    rerender(<RatingSummary rating={rating(0, 0)} hideEmpty />);

    expect(container).toBeEmptyDOMElement();
  });
});
