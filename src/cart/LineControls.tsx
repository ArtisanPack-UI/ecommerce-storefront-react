/**
 * A cart line's controls (`ec-cart-line__controls`): the quantity stepper,
 * which sends the new quantity once the shopper settles on it, and what
 * follows it (the line's "Remove").
 *
 * Livewire binds the stepper with `wire:model.live.change`: a step sends at
 * once, typing sends on change. Here a step or a typed value is sent after
 * a short pause, and straight away when focus leaves the stepper, so typing
 * "12" doesn't send "1" first.
 *
 * @since 1.0.0
 */

import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';

import { Quantity } from '../components/Quantity';

/**
 * How long a changed quantity waits before it is sent, in milliseconds.
 *
 * @since 1.0.0
 */
export const QUANTITY_COMMIT_DELAY = 500;

/**
 * Props for {@link LineControls}.
 *
 * @since 1.0.0
 */
export interface LineControlsProps {
  id: string;
  itemName: string;
  size: 'xs' | 'sm';
  quantity: number;
  max: number;
  error: string | null;
  disabled?: boolean;
  /** Sends the new quantity. */
  onCommit: (quantity: number) => void;
  /** Drawn after the stepper, inside the controls. */
  children?: ReactNode;
}

/**
 * A cart line's controls.
 *
 * @since 1.0.0
 *
 * @param props - The line's quantity, bounds and the commit callback.
 * @returns The controls.
 */
export function LineControls({
  id,
  itemName,
  size,
  quantity,
  max,
  error,
  disabled = false,
  onCommit,
  children,
}: LineControlsProps): ReactElement {
  const [value, setValue] = useState<number | null>(quantity);
  const [shown, setShown] = useState(quantity);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<number | null>(null);

  // The server's quantity wins once it changes (after the redirect back).
  if (shown !== quantity) {
    setShown(quantity);
    setValue(quantity);
  }

  const flush = (): void => {
    if (null !== timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }

    const next = pending.current;

    pending.current = null;

    if (null !== next && next !== quantity) {
      onCommit(next);
    }
  };

  useEffect(
    () => () => {
      if (null !== timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  return (
    <div
      className="ec-cart-line__controls"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          flush();
        }
      }}
    >
      <Quantity
        id={id}
        itemName={itemName}
        size={size}
        min={1}
        max={max}
        error={error}
        disabled={disabled}
        value={value}
        onValueChange={(next) => {
          setValue(next);

          if (null === next || next < 1) {
            pending.current = null;

            return;
          }

          pending.current = Math.min(next, max);

          if (null !== timer.current) {
            clearTimeout(timer.current);
          }

          timer.current = setTimeout(flush, QUANTITY_COMMIT_DELAY);
        }}
      />
      {children}
    </div>
  );
}
