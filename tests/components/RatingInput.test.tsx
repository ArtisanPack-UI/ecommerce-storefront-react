import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { RatingInput } from '../../src';

function Stars({ error = null }: { error?: string | null }) {
  const [value, setValue] = useState(0);

  return <RatingInput id="rating" value={value} onValueChange={setValue} required error={error} />;
}

describe('RatingInput', () => {
  it('is a required radiogroup of five named stars', () => {
    render(<Stars />);
    const group = screen.getByRole('radiogroup');

    expect(group.querySelector('legend')).toHaveTextContent('Rating*');

    expect(group).toHaveAttribute('aria-required', 'true');
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('radio', { name: '1 star' })).toBeRequired();
    expect(screen.getByRole('radio', { name: '3 stars' })).not.toBeRequired();
  });

  it('chooses a rating and shows it', async () => {
    const { container } = render(<Stars />);
    const value = container.querySelector('[data-rating-input-value]')!;

    expect(value).toHaveAttribute('hidden');

    await userEvent.click(screen.getByRole('radio', { name: '3 stars' }));

    expect(screen.getByRole('radio', { name: '3 stars' })).toBeChecked();
    expect(value).not.toHaveAttribute('hidden');
    expect(value).toHaveTextContent('3 of 5');
  });

  it('previews the hovered star', async () => {
    const { container } = render(<Stars />);

    await userEvent.hover(container.querySelectorAll('label')[3]!);

    expect(container.querySelector('[data-rating-input-value]')).toHaveTextContent('4 of 5');
  });

  it('shows and links the error', () => {
    render(<Stars error="Choose a rating." />);

    expect(screen.getByRole('radiogroup')).toHaveAccessibleDescription('Choose a rating.');
    expect(screen.getByRole('radio', { name: '1 star' })).toHaveAttribute('aria-invalid', 'true');
  });
});
