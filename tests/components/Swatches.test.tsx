import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { sizeOptions, swatchOptions } from '../../fixtures';
import { Swatches } from '../../src';

describe('Swatches', () => {
  it('draws color radios with the chosen label in the legend', () => {
    const { container } = render(
      <Swatches name="color" legend="Color" options={swatchOptions} required />,
    );
    const group = screen.getByRole('group');

    expect(group).toHaveAttribute('data-swatches', 'color');
    expect(container.querySelector('[data-swatches-chosen]')).toHaveTextContent(': Sand');
    expect(screen.getByRole('radio', { name: 'Sand' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Sand' })).toBeRequired();
    expect(container.querySelector('.ec-swatch__dot')).toHaveStyle({ backgroundColor: '#d8c3a5' });
    expect(container.querySelectorAll('[data-dot]')).toHaveLength(3);
  });

  it('marks a sold-out option and gives the reason', () => {
    const { container } = render(<Swatches name="color" legend="Color" options={swatchOptions} />);
    const navy = screen.getByRole('radio', { name: /^Navy/ });

    expect(navy).toBeDisabled();
    expect(container.querySelector('[data-sold-out]')).toHaveAttribute('title', 'Sold out');
  });

  it('reports a choice', async () => {
    const onValueChange = vi.fn();
    render(
      <Swatches
        name="color"
        legend="Color"
        options={swatchOptions}
        onValueChange={onValueChange}
      />,
    );

    await userEvent.click(screen.getByRole('radio', { name: 'Sage' }));

    expect(onValueChange).toHaveBeenCalledWith('sage', true);
  });

  it('draws checkboxes with counts and meta when multiple', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Swatches
        name="size"
        legend="Size"
        options={sizeOptions}
        multiple
        onValueChange={onValueChange}
      />,
    );

    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    expect(screen.getByRole('checkbox', { name: /^S/ })).toHaveAttribute('name', 'size[]');
    expect(container.querySelector('[data-swatch-meta]')).toHaveTextContent('+$4.00');
    expect(container.querySelector('[data-swatches-chosen]')).toBeNull();

    await userEvent.click(screen.getByRole('checkbox', { name: /^M/ }));

    expect(onValueChange).toHaveBeenCalledWith('m', true);
  });

  it('shows and links an error', () => {
    render(
      <Swatches
        name="color"
        legend="Color"
        options={swatchOptions}
        error="Choose a color."
        describedBy="hint"
      />,
    );
    const group = screen.getByRole('group');

    expect(group).toHaveAttribute('aria-describedby', 'hint ec-swatch-color-error');
    expect(group).toHaveAttribute('data-invalid', '');
    expect(group).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('radio', { name: 'Sand' })).toHaveAttribute('aria-invalid', 'true');
  });
});
