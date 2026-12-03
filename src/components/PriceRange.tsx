/**
 * `ec-price-range`: the catalog's price filter, a two-thumb slider with a
 * lowest and highest amount input.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-price-range>`.
 * Amounts are in minor units; the inputs show major units. A thumb or input
 * at its bound clears that end (null). Typing settles on blur or Enter and
 * snaps to the step; changes reach `onValueChange` 400ms after the last one,
 * as the Livewire filter refreshes.
 *
 * @since 1.0.0
 */

import { __, type StorefrontPriceRange } from '@artisanpack-ui/ecommerce-storefront-core';
import { Input, Range } from '@artisanpack-ui/react';
import { useEffect, useRef, useState, type ReactElement } from 'react';

import { cx } from '../internal/classes';

/**
 * The chosen bounds, in minor units; null leaves that end open.
 *
 * @since 1.0.0
 */
export interface PriceRangeValue {
  from: number | null;
  to: number | null;
}

/**
 * Props for {@link PriceRange}.
 *
 * @since 1.0.0
 */
export interface PriceRangeProps {
  range: StorefrontPriceRange;
  /** The legend, or null for none. */
  label?: string | null;
  /** The parts' id prefix. Default `ec-price-range`. */
  idPrefix?: string;
  /** Called with the new bounds, 400ms after the last change. */
  onValueChange?: (value: PriceRangeValue) => void;
  /** The delay before `onValueChange`, in ms. Default 400. */
  debounce?: number;
  className?: string;
}

/**
 * A price range filter.
 *
 * @since 1.0.0
 *
 * @param props - The range and handlers.
 * @returns The fieldset.
 */
export function PriceRange({
  range,
  label = null,
  idPrefix = 'ec-price-range',
  onValueChange,
  debounce = 400,
  className,
}: PriceRangeProps): ReactElement {
  const { min, max, step, divisor, decimals, currency, symbol } = range;
  const [bounds, setBounds] = useState<PriceRangeValue>({ from: range.from, to: range.to });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const root = useRef<HTMLFieldSetElement>(null);
  // The debounced call reaches the latest callback, not the one from the
  // render that scheduled it (which would see stale state in the parent).
  const latestOnValueChange = useRef(onValueChange);

  useEffect(() => {
    latestOnValueChange.current = onValueChange;
  });
  const [typed, setTyped] = useState<{ from: string | null; to: string | null }>({
    from: null,
    to: null,
  });

  const [given, setGiven] = useState<PriceRangeValue>({ from: range.from, to: range.to });

  // New bounds from the server (a reload, another filter) replace local ones.
  if (given.from !== range.from || given.to !== range.to) {
    setGiven({ from: range.from, to: range.to });
    setBounds({ from: range.from, to: range.to });
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const low = Math.min(max, Math.max(min, bounds.from ?? min));
  const high = Math.max(low, Math.min(max, bounds.to ?? max));

  const major = (amount: number): string => (amount / divisor).toFixed(decimals);
  const money = (amount: number): string => {
    try {
      return new Intl.NumberFormat(document.documentElement.lang || undefined, {
        style: 'currency',
        currency,
      }).format(amount / divisor);
    } catch {
      return String(amount / divisor);
    }
  };

  // The design-system Range takes a text template for aria-valuetext; the
  // thumbs read the amount as money instead.
  useEffect(() => {
    root.current?.querySelectorAll<HTMLInputElement>('input[data-thumb]').forEach((thumb) => {
      thumb.setAttribute('aria-valuetext', money('start' === thumb.dataset.thumb ? low : high));
    });
  });

  const send = (next: PriceRangeValue): void => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => latestOnValueChange.current?.(next), debounce);
  };

  const update = (next: PriceRangeValue): void => {
    setBounds(next);
    send(next);
  };

  const fromValue = (value: number): number | null => {
    const clamped = Math.max(min, Math.min(value, high));

    return clamped <= min ? null : clamped;
  };

  const toValue = (value: number): number | null => {
    const clamped = Math.min(max, Math.max(value, low));

    return clamped >= max ? null : clamped;
  };

  const settle = (bound: 'from' | 'to'): void => {
    const raw = typed[bound];

    setTyped((current) => ({ ...current, [bound]: null }));

    if (null === raw) {
      return;
    }

    const amount = Number.parseFloat(raw.replace(',', '.'));

    if (!Number.isFinite(amount)) {
      return;
    }

    const minor = min + Math.round((amount * divisor - min) / step) * step;

    update(
      'from' === bound
        ? { from: fromValue(minor), to: bounds.to }
        : { from: bounds.from, to: toValue(minor) },
    );
  };

  const input = (bound: 'from' | 'to'): ReactElement => (
    <Input
      id={`${idPrefix}-${'from' === bound ? 'min' : 'max'}`}
      type="number"
      inputMode="decimal"
      size="sm"
      prefix={symbol}
      min={min / divisor}
      max={max / divisor}
      step={step / divisor}
      aria-label={'from' === bound ? __('Lowest price') : __('Highest price')}
      value={typed[bound] ?? major('from' === bound ? low : high)}
      className="ec-price-range__input"
      onValueChange={(value) => setTyped((current) => ({ ...current, [bound]: value }))}
      onBlur={() => settle(bound)}
      onKeyDown={(event) => {
        if ('Enter' === event.key) {
          event.preventDefault();
          settle(bound);
        }
      }}
      {...('from' === bound ? { 'data-price-min': '' } : { 'data-price-max': '' })}
    />
  );

  return (
    <fieldset ref={root} className={cx('ec-price-range', className)} data-price-range="">
      {null !== label ? (
        <legend id={`${idPrefix}-legend`} className="ec-price-range__legend">
          {label}
        </legend>
      ) : null}

      <Range
        dual
        showValue="never"
        min={min}
        max={max}
        step={step}
        value={[low, high]}
        thumbLabels={{ start: __('Lowest price'), end: __('Highest price') }}
        aria-labelledby={null !== label ? `${idPrefix}-legend` : undefined}
        id={`${idPrefix}-range`}
        className="ec-price-range__slider"
        onValueChange={(value) => {
          const [start, end] = Array.isArray(value) ? value : [min, value];

          update({ from: fromValue(start ?? min), to: toValue(end ?? max) });
        }}
        data-price-slider=""
      />

      <div className="ec-price-range__inputs">
        {input('from')}
        <span className="ec-price-range__to" aria-hidden="true">
          {__('to')}
        </span>
        {input('to')}
      </div>
    </fieldset>
  );
}
