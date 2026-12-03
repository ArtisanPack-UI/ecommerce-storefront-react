import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { priceRange } from '../../fixtures';
import { PriceRange } from '../../src';

describe('PriceRange', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('draws the legend, slider and amount inputs', () => {
    const { container } = render(<PriceRange range={priceRange} label="Price" />);

    expect(screen.getByRole('group', { name: 'Price' })).toHaveAttribute('data-price-range', '');
    expect(screen.getByRole('spinbutton', { name: 'Lowest price' })).toHaveValue(20);
    expect(screen.getByRole('spinbutton', { name: 'Highest price' })).toHaveValue(200);
    expect(container.querySelector('input[data-thumb="start"]')).toHaveAttribute(
      'aria-valuetext',
      '$20.00',
    );
    expect(container.querySelector('input[data-thumb="end"]')).toHaveAttribute(
      'aria-valuetext',
      '$200.00',
    );
  });

  it('sends a typed amount, snapped to the step, after the delay', () => {
    const onValueChange = vi.fn();
    render(<PriceRange range={priceRange} onValueChange={onValueChange} />);
    const highest = screen.getByRole('spinbutton', { name: 'Highest price' });

    fireEvent.change(highest, { target: { value: '49.4' } });
    fireEvent.blur(highest);

    expect(onValueChange).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(400));

    expect(onValueChange).toHaveBeenCalledWith({ from: 2000, to: 4900 });
    expect(highest).toHaveValue(49);
  });

  it('clears a bound moved to its end and settles on Enter', () => {
    const onValueChange = vi.fn();
    render(<PriceRange range={priceRange} onValueChange={onValueChange} />);
    const lowest = screen.getByRole('spinbutton', { name: 'Lowest price' });

    fireEvent.change(lowest, { target: { value: '0' } });
    fireEvent.keyDown(lowest, { key: 'Enter' });
    act(() => vi.advanceTimersByTime(400));

    expect(onValueChange).toHaveBeenCalledWith({ from: null, to: null });
  });

  it('sends the slider thumbs', () => {
    const onValueChange = vi.fn();
    const { container } = render(<PriceRange range={priceRange} onValueChange={onValueChange} />);

    fireEvent.change(container.querySelector('input[data-thumb="end"]')!, {
      target: { value: '15000' },
    });
    act(() => vi.advanceTimersByTime(400));

    expect(onValueChange).toHaveBeenCalledWith({ from: 2000, to: 15000 });
  });

  it('ignores text that is not an amount', () => {
    const onValueChange = vi.fn();
    render(<PriceRange range={priceRange} onValueChange={onValueChange} />);
    const lowest = screen.getByRole('spinbutton', { name: 'Lowest price' });

    fireEvent.change(lowest, { target: { value: '' } });
    fireEvent.blur(lowest);
    act(() => vi.advanceTimersByTime(400));

    expect(onValueChange).not.toHaveBeenCalled();
    expect(lowest).toHaveValue(20);
  });
});
