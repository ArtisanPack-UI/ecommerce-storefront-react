import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Quantity } from '../../src';

function Stepper({ initial = 1, max = 3 }: { initial?: number | null; max?: number | null }) {
  const [value, setValue] = useState<number | null>(initial);

  return (
    <Quantity id="qty" value={value} onValueChange={setValue} max={max} itemName="Linen shirt" />
  );
}

describe('Quantity', () => {
  it('names the input and the buttons after the item', () => {
    render(<Stepper />);

    expect(screen.getByLabelText('Quantity, Linen shirt')).toHaveValue(1);
    expect(screen.getByRole('button', { name: 'Decrease quantity, Linen shirt' })).toHaveAttribute(
      'aria-controls',
      'qty',
    );
  });

  it('steps within the bounds and says so at each end', async () => {
    render(<Stepper />);
    const input = screen.getByLabelText('Quantity, Linen shirt');
    const decrease = screen.getByRole('button', { name: /Decrease/ });
    const increase = screen.getByRole('button', { name: /Increase/ });

    expect(decrease).toHaveAttribute('aria-disabled', 'true');

    await userEvent.click(decrease);
    expect(input).toHaveValue(1);

    await userEvent.click(increase);
    await userEvent.click(increase);
    expect(input).toHaveValue(3);
    expect(increase).toHaveAttribute('aria-disabled', 'true');

    await userEvent.click(increase);
    expect(input).toHaveValue(3);
    expect(decrease).toHaveAttribute('aria-disabled', 'false');
  });

  it('reports a typed quantity, and null when cleared', async () => {
    const onValueChange = vi.fn();
    render(<Quantity id="qty" value={2} onValueChange={onValueChange} />);

    await userEvent.clear(screen.getByLabelText('Quantity'));

    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('steps up from an empty field to the minimum', async () => {
    render(<Stepper initial={null} max={null} />);

    await userEvent.click(screen.getByRole('button', { name: /Increase/ }));

    expect(screen.getByLabelText('Quantity, Linen shirt')).toHaveValue(1);
  });

  it('shows a visible label, an error and the disabled state', () => {
    const { container } = render(
      <Quantity
        id="qty"
        label="How many"
        value={1}
        onValueChange={() => undefined}
        error="Too many"
        disabled
        size="sm"
      />,
    );

    expect(container.querySelector('.ec-quantity')).toHaveAttribute('data-size', 'sm');
    expect(screen.getByLabelText('How many')).toBeDisabled();
    expect(screen.getByText('Too many')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toBeDisabled();
  });
});
