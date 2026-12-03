import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Skeleton } from '../../src';

describe('Skeleton', () => {
  it('announces loading and hides the shapes', () => {
    const { container } = render(<Skeleton />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(container.querySelector('.ec-skeleton__shapes')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.ec-skeleton__line')).toHaveLength(3);
    expect(container.querySelectorAll('[data-last]')).toHaveLength(1);
  });

  it('draws product-card shapes', () => {
    const { container } = render(<Skeleton variant="card" count={2} label="Loading products" />);

    expect(container.firstElementChild).toHaveAttribute('data-skeleton', 'card');
    expect(container.querySelectorAll('.ec-skeleton-card')).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('Loading products');
  });

  it('draws one image and clamps the count', () => {
    const { container, rerender } = render(<Skeleton variant="image" />);

    expect(container.querySelectorAll('.ec-skeleton__image')).toHaveLength(1);

    rerender(<Skeleton count={99} />);

    expect(container.querySelectorAll('.ec-skeleton__line')).toHaveLength(24);
  });
});
