import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { choiceOptions } from '../../fixtures';
import { ChoiceCards } from '../../src';

describe('ChoiceCards', () => {
  it('draws radio cards with hints and meta', () => {
    const { container } = render(
      <ChoiceCards
        name="shipping"
        legend="Shipping method"
        options={choiceOptions}
        hint="Delivery times are estimates."
        required
      />,
    );
    const standard = screen.getByRole('radio', { name: /^Standard/ });

    expect(standard).toBeChecked();
    expect(standard).toHaveAccessibleDescription('3–5 business days');
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Delivery times are estimates.');
    expect(
      container.querySelector('[data-choice-card="express"] [data-choice-card-meta]'),
    ).toHaveTextContent('$15.00');
    expect(container.querySelector('.ec-choice-cards__required')).toHaveTextContent('*');
  });

  it('gives the reason an option is disabled', () => {
    render(<ChoiceCards name="shipping" legend="Shipping method" options={choiceOptions} />);
    const pickup = screen.getByRole('radio', { name: /Store pickup/ });

    expect(pickup).toBeDisabled();
    expect(pickup).toHaveAccessibleDescription('Not available for this address');
  });

  it('reports a choice', async () => {
    const onValueChange = vi.fn();
    render(
      <ChoiceCards
        name="shipping"
        legend="Shipping method"
        options={choiceOptions}
        onValueChange={onValueChange}
      />,
    );

    await userEvent.click(screen.getByRole('radio', { name: /Express/ }));

    expect(onValueChange).toHaveBeenCalledWith('express');
  });

  it('shows an image and an error', () => {
    render(
      <ChoiceCards
        name="bundle"
        legend="Bundle"
        error="Choose one."
        options={[{ ...choiceOptions[0]!, image: { url: '/mug.png', srcset: null, alt: 'A mug' } }]}
      />,
    );

    expect(screen.getByRole('img', { name: 'A mug' })).toHaveAttribute('width', '48');
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Choose one.');
  });
});
