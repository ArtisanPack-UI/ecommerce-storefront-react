/**
 * `ec-choice-cards`: a fieldset of radio cards, each with a label, a hint
 * or reason, an optional image and a price or other note.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-choice-cards>`
 * (shipping methods, bundle choices). The options say which is selected;
 * the parent updates them through `onValueChange`.
 *
 * @since 1.0.0
 */

import type { StorefrontChoiceCardOption } from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { cx, filled, idFragment } from '../internal/classes';

/**
 * Props for {@link ChoiceCards}.
 *
 * @since 1.0.0
 */
export interface ChoiceCardsProps {
  /** The radios' name. */
  name: string;
  /** The fieldset's legend. */
  legend: string;
  options: StorefrontChoiceCardOption[];
  /** The inputs' id prefix. Defaults to `ec-choice-{name}`. */
  idPrefix?: string;
  required?: boolean;
  hint?: string | null;
  error?: string | null;
  /** Extra ids describing the fieldset. */
  describedBy?: string;
  /** Called with the chosen option's value. */
  onValueChange?: (value: string) => void;
  className?: string;
}

/**
 * Choice cards.
 *
 * @since 1.0.0
 *
 * @param props - The options and fieldset settings.
 * @returns The fieldset.
 */
export function ChoiceCards({
  name,
  legend,
  options,
  idPrefix,
  required = false,
  hint = null,
  error = null,
  describedBy,
  onValueChange,
  className,
}: ChoiceCardsProps): ReactElement {
  const prefix = idPrefix ?? `ec-choice-${idFragment(name)}`;
  const hintId = `${prefix}-hint`;
  const errorId = `${prefix}-error`;
  const hasHint = filled(hint);
  const hasError = filled(error);
  const describedByIds = [describedBy, hasHint ? hintId : null, hasError ? errorId : null]
    .filter(filled)
    .join(' ');

  return (
    <fieldset
      className={cx('ec-choice-cards', className)}
      data-choice-cards={name}
      aria-describedby={'' !== describedByIds ? describedByIds : undefined}
      data-invalid={hasError ? '' : undefined}
      tabIndex={hasError ? -1 : undefined}
    >
      <legend className="ec-choice-cards__legend">
        {legend}
        {required ? (
          <span className="ec-choice-cards__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </legend>

      {hasHint ? (
        <p id={hintId} className="ec-choice-cards__hint">
          {hint}
        </p>
      ) : null}

      <div className="ec-choice-cards__options">
        {options.map((option, index) => {
          const inputId = `${prefix}-${index}`;
          const note = option.reason ?? option.hint;
          const noteId = null !== note ? `${inputId}-note` : undefined;

          return (
            <label
              key={inputId}
              htmlFor={inputId}
              className="ec-choice-card"
              data-choice-card={option.value}
            >
              <input
                id={inputId}
                type="radio"
                name={name}
                value={option.value}
                className="ec-choice-card__input"
                checked={option.selected}
                disabled={option.disabled}
                required={required ? true : undefined}
                aria-invalid={hasError ? 'true' : undefined}
                aria-describedby={noteId}
                onChange={() => onValueChange?.(option.value)}
              />

              {null !== option.image ? (
                <img
                  src={option.image.url}
                  srcSet={option.image.srcset ?? undefined}
                  sizes={null !== option.image.srcset ? '48px' : undefined}
                  alt={option.image.alt}
                  className="ec-choice-card__image"
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                />
              ) : null}

              <span className="ec-choice-card__text">
                <span className="ec-choice-card__label">{option.label}</span>
                {undefined !== noteId ? (
                  <span id={noteId} className="ec-choice-card__hint">
                    {note}
                  </span>
                ) : null}
              </span>

              {null !== option.meta ? (
                <span className="ec-choice-card__meta" data-choice-card-meta="">
                  <bdi>{option.meta}</bdi>
                </span>
              ) : null}

              <Icon name="check" className="ec-choice-card__check" aria-hidden="true" />
            </label>
          );
        })}
      </div>

      {hasError ? (
        <p id={errorId} className="ec-choice-cards__error" data-choice-cards-error="">
          <Icon name="circle-alert" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
