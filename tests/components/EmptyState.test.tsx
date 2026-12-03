import { Button } from '@artisanpack-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EmptyState } from '../../src';

describe('EmptyState', () => {
  it('draws the design-system empty state', () => {
    const { container } = render(
      <EmptyState
        title="Your cart is empty"
        description="Find something you like."
        headingLevel={4}
      >
        <Button href="/shop">Continue shopping</Button>
      </EmptyState>,
    );

    expect(container.querySelector('.ec-empty-state')).toHaveClass('apui-empty-state');
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent('Your cart is empty');
    expect(screen.getByText('Find something you like.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continue shopping' })).toBeInTheDocument();
    expect(container.querySelector('[data-empty-state-card]')).toBeNull();
  });

  it('sits in a card and announces itself when live', () => {
    const { container } = render(<EmptyState title="No results" card live size="sm" />);

    expect(container.querySelector('[data-empty-state-card]')).toHaveClass('apui-card');
    expect(screen.getByRole('status')).toHaveTextContent('No results');
  });
});
