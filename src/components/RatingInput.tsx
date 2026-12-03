/**
 * `ec-rating-input`: five star radios for a review's rating.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-rating-input>`:
 * a radiogroup fieldset whose stars light up on hover, with ":rating of 5"
 * beside them and the error under them.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type StorefrontRatingInputProps,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { useState, type ReactElement } from 'react';

import { cx, filled } from '../internal/classes';
import { IconSvg } from '../internal/icon';

/**
 * Props for {@link RatingInput}.
 *
 * @since 1.0.0
 */
export interface RatingInputProps extends StorefrontRatingInputProps {
  /** The chosen rating, 1–5, or 0 for none. */
  value: number;
  /** Called with the chosen rating. */
  onValueChange: (value: number) => void;
  className?: string;
}

const STARS = [1, 2, 3, 4, 5];

/**
 * A star rating input.
 *
 * @since 1.0.0
 *
 * @param props - The value, label and error.
 * @returns The fieldset.
 */
export function RatingInput({
  id,
  label = null,
  error = null,
  required = false,
  value,
  onValueChange,
  className,
}: RatingInputProps): ReactElement {
  const [preview, setPreview] = useState(0);
  const hasError = filled(error);
  const shown = preview || value;

  return (
    <fieldset
      className={cx('apui-radio-group ec-rating-input', className)}
      id={id}
      role="radiogroup"
      aria-required={required ? 'true' : undefined}
      data-invalid={hasError ? '' : undefined}
      aria-describedby={hasError ? `${id}-error` : undefined}
      data-rating-input={id}
    >
      <legend data-scope="radio-group" data-part="label">
        {label ?? __('Rating')}
        {required ? (
          <span data-scope="radio-group" data-part="required" aria-hidden="true">
            *
          </span>
        ) : null}
      </legend>

      <div className="ec-rating-input__row">
        <div
          className="apui-rating ec-rating-input__stars"
          data-size="lg"
          data-interactive=""
          onMouseLeave={() => setPreview(0)}
        >
          {STARS.map((star) => (
            <label
              key={star}
              data-scope="rating"
              data-part="item"
              onMouseEnter={() => setPreview(star)}
            >
              <input
                type="radio"
                data-scope="rating"
                data-part="control"
                id={`${id}-${star}`}
                name={id}
                value={star}
                checked={value === star}
                onChange={() => onValueChange(star)}
                aria-label={trans_choice(':count star|:count stars', star, { count: star })}
                required={required && 1 === star ? true : undefined}
                aria-invalid={hasError ? 'true' : undefined}
              />
              <span data-scope="rating" data-part="star" aria-hidden="true">
                <IconSvg name="star" />
              </span>
            </label>
          ))}
        </div>

        <span
          className="ec-rating-input__value"
          aria-hidden="true"
          hidden={shown <= 0}
          data-rating-input-value=""
        >
          {shown > 0 ? __(':rating of 5', { rating: shown }) : null}
        </span>
      </div>

      {hasError ? (
        <p data-scope="radio-group" data-part="error" id={`${id}-error`} data-rating-input-error="">
          <IconSvg name="circle-alert" />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
