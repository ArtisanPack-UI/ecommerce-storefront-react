import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LineControls, QUANTITY_COMMIT_DELAY } from '../../src';

function renderControls(quantity = 2, onCommit = vi.fn()) {
  const result = render(
    <LineControls
      id="q"
      itemName="Linen shirt"
      size="sm"
      quantity={quantity}
      max={5}
      error={null}
      onCommit={onCommit}
    >
      <button type="button">Remove</button>
    </LineControls>,
  );

  return { ...result, onCommit, input: screen.getByRole('spinbutton') };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('LineControls', () => {
  it('sends a step after a pause, once', () => {
    const { onCommit } = renderControls();

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity, Linen shirt' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity, Linen shirt' }));

    expect(onCommit).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(QUANTITY_COMMIT_DELAY));

    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith(4);
  });

  it('sends straight away when focus leaves the controls, but not when it moves inside them', () => {
    const { onCommit, input, container } = renderControls();

    fireEvent.change(input, { target: { value: '3' } });
    fireEvent.blur(input, { relatedTarget: screen.getByRole('button', { name: 'Remove' }) });

    expect(onCommit).not.toHaveBeenCalled();

    fireEvent.blur(input, { relatedTarget: null });

    expect(onCommit).toHaveBeenCalledWith(3);
    expect(container.firstElementChild).toHaveClass('ec-cart-line__controls');
  });

  it('sends nothing for an empty field or an unchanged quantity, and caps at the maximum', () => {
    const { onCommit, input } = renderControls();

    fireEvent.change(input, { target: { value: '' } });
    act(() => vi.advanceTimersByTime(QUANTITY_COMMIT_DELAY));
    fireEvent.change(input, { target: { value: '2' } });
    act(() => vi.advanceTimersByTime(QUANTITY_COMMIT_DELAY));

    expect(onCommit).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '9' } });
    act(() => vi.advanceTimersByTime(QUANTITY_COMMIT_DELAY));

    expect(onCommit).toHaveBeenCalledWith(5);
  });

  it("takes the server's quantity once it changes", () => {
    const onCommit = vi.fn();
    const { rerender, input } = renderControls(2, onCommit);

    fireEvent.change(input, { target: { value: '' } });
    rerender(
      <LineControls
        id="q"
        itemName="Linen shirt"
        size="sm"
        quantity={3}
        max={5}
        error={null}
        onCommit={onCommit}
      />,
    );

    expect(screen.getByRole('spinbutton')).toHaveValue(3);
  });
});
