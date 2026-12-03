/**
 * `ec-quantity`: a number input with decrease and increase buttons.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-quantity>`.
 * The buttons step the value within `min` and `max`; at a bound the button
 * says so with `aria-disabled` and does nothing, so keyboard focus stays on
 * it. Without a visible label the input is still named ("Quantity, Linen
 * shirt").
 *
 * @since 1.0.0
 */

import { __, type StorefrontQuantityProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Input } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { cx } from '../internal/classes';

/**
 * Props for {@link Quantity}.
 *
 * @since 1.0.0
 */
export interface QuantityProps extends StorefrontQuantityProps {
  /** The quantity, or null while the field is empty. */
  value: number | null;
  /** Called with the new quantity (null when the field is cleared). */
  onValueChange: (value: number | null) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  className?: string;
}

/**
 * A quantity stepper.
 *
 * @since 1.0.0
 *
 * @param props - The value, bounds and labels.
 * @returns The stepper.
 */
export function Quantity({
  id,
  label = null,
  min = 1,
  max = null,
  error = null,
  itemName = null,
  size = 'md',
  value,
  onValueChange,
  name,
  disabled = false,
  required = false,
  placeholder,
  className,
}: QuantityProps): ReactElement {
  const buttonSize = 'sm' === size || 'xs' === size ? 'xs' : 'sm';
  const inputSize = 'lg' === size ? 'lg' : 'sm' === size || 'xs' === size ? 'sm' : 'md';
  const atMin = null !== value && value <= min;
  const atMax = null !== max && null !== value && value >= max;

  const step = (direction: -1 | 1): void => {
    if (disabled || (direction < 0 ? atMin : atMax)) {
      return;
    }

    const current = null === value ? (direction < 0 ? min + 1 : min - 1) : value;
    let next = current + direction;

    next = Math.max(min, null === max ? next : Math.min(max, next));
    onValueChange(next);
  };

  return (
    <div className={cx('ec-quantity', className)} data-quantity={id} data-size={size}>
      <Input
        id={id}
        name={name}
        type="number"
        size={inputSize}
        label={
          label ??
          (null === itemName ? __('Quantity') : __('Quantity, :product', { product: itemName }))
        }
        error={null !== error && '' !== error ? error : undefined}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        classes={null === label ? { label: 'apui-sr-only' } : {}}
        inputMode="numeric"
        min={min}
        max={max ?? undefined}
        step={1}
        value={null === value ? '' : String(value)}
        onValueChange={(raw) => {
          const number = '' === raw ? Number.NaN : Number(raw);

          onValueChange(Number.isNaN(number) ? null : number);
        }}
        data-quantity-input=""
        prefix={
          <Button
            variant="ghost"
            color="neutral"
            size={buttonSize}
            iconOnly
            leadingIcon="minus"
            aria-label={
              null === itemName
                ? __('Decrease quantity')
                : __('Decrease quantity, :name', { name: itemName })
            }
            aria-controls={id}
            disabled={disabled}
            aria-disabled={atMin ? 'true' : 'false'}
            onClick={() => step(-1)}
            data-quantity-decrease=""
          />
        }
        suffix={
          <Button
            variant="ghost"
            color="neutral"
            size={buttonSize}
            iconOnly
            leadingIcon="plus"
            aria-label={
              null === itemName
                ? __('Increase quantity')
                : __('Increase quantity, :name', { name: itemName })
            }
            aria-controls={id}
            disabled={disabled}
            aria-disabled={atMax ? 'true' : 'false'}
            onClick={() => step(1)}
            data-quantity-increase=""
          />
        }
      />
    </div>
  );
}
