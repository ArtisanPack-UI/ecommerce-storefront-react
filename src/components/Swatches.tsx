/**
 * `ec-swatches`: a fieldset of option chips, with a color dot or image
 * where the option has one.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-swatches>`:
 * radios (or checkboxes with `multiple`), the chosen label beside the
 * legend, counts and price differences, and a reason ("Sold out") for an
 * option that can't be chosen. The options say which are selected; the
 * parent updates them through `onValueChange`.
 *
 * @since 1.0.0
 */

import type { StorefrontSwatchOption } from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { cx, filled, idFragment } from '../internal/classes';

/**
 * Props for {@link Swatches}.
 *
 * @since 1.0.0
 */
export interface SwatchesProps {
  /** The input name. */
  name: string;
  /** The fieldset's legend. */
  legend: string;
  options: StorefrontSwatchOption[];
  /** Checkboxes instead of radios. */
  multiple?: boolean;
  /** The inputs' id prefix. Defaults to `ec-swatch-{name}`. */
  idPrefix?: string;
  required?: boolean;
  error?: string | null;
  /** Extra ids describing the fieldset. */
  describedBy?: string;
  /** Called when an option is chosen (or, with `multiple`, checked or unchecked). */
  onValueChange?: (value: string, checked: boolean) => void;
  className?: string;
}

/**
 * Option swatches.
 *
 * @since 1.0.0
 *
 * @param props - The options and fieldset settings.
 * @returns The fieldset.
 */
export function Swatches({
  name,
  legend,
  options,
  multiple = false,
  idPrefix,
  required = false,
  error = null,
  describedBy,
  onValueChange,
  className,
}: SwatchesProps): ReactElement {
  const prefix = idPrefix ?? `ec-swatch-${idFragment(name)}`;
  const errorId = `${prefix}-error`;
  const hasError = filled(error);
  const chosen = multiple ? null : (options.find((option) => option.selected)?.label ?? null);
  const describedByIds = [describedBy, hasError ? errorId : null].filter(filled).join(' ');

  return (
    <fieldset
      className={cx('ec-swatches', className)}
      data-swatches={name}
      aria-describedby={'' !== describedByIds ? describedByIds : undefined}
      data-invalid={hasError ? '' : undefined}
      tabIndex={hasError ? -1 : undefined}
    >
      <legend className="ec-swatches__legend">
        {legend}
        {null !== chosen ? (
          <span className="ec-swatches__chosen" data-swatches-chosen="">
            : {chosen}
          </span>
        ) : null}
        {required ? (
          <span className="ec-swatches__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </legend>

      <div className="ec-swatches__options">
        {options.map((option, index) => {
          const inputId = `${prefix}-${index}`;
          const hasDot = null !== option.color || null !== option.image;

          return (
            <label
              key={inputId}
              htmlFor={inputId}
              className="ec-swatch"
              data-dot={hasDot ? '' : undefined}
              data-sold-out={option.soldOut ? '' : undefined}
              title={option.reason ?? undefined}
            >
              <input
                id={inputId}
                type={multiple ? 'checkbox' : 'radio'}
                name={multiple ? `${name}[]` : name}
                value={option.value}
                className="ec-swatch__input"
                checked={option.selected}
                disabled={option.disabled}
                required={required && !multiple ? true : undefined}
                aria-invalid={hasError ? 'true' : undefined}
                onChange={(event) => onValueChange?.(option.value, event.target.checked)}
                data-swatch-value={option.value}
              />

              {null !== option.color ? (
                <span
                  className="ec-swatch__dot"
                  style={{ backgroundColor: option.color }}
                  aria-hidden="true"
                />
              ) : null !== option.image ? (
                <img src={option.image} alt="" className="ec-swatch__dot" aria-hidden="true" />
              ) : null}

              <span className="ec-swatch__label">{option.label}</span>

              {null !== option.count ? (
                <span className="ec-swatch__count">({option.count})</span>
              ) : null}

              {null !== option.meta ? (
                <span className="ec-swatch__count" data-swatch-meta="">
                  {option.meta}
                </span>
              ) : null}

              {null !== option.reason ? (
                <span className="apui-sr-only">({option.reason})</span>
              ) : null}
            </label>
          );
        })}
      </div>

      {hasError ? (
        <p id={errorId} className="ec-swatches__error" data-swatches-error="">
          <Icon name="circle-alert" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
