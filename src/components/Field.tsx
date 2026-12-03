/**
 * `ec-field`: one form control with its label, hint and error, wrapped so
 * a form can find it by field key (the error summary's links focus it).
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-field>`: an
 * Input, Select, Textarea, Password or Checkbox from the design system. An
 * optional field's label says "(optional)"; a required checkbox gets the
 * required star.
 *
 * @since 1.0.0
 */

import { __, type StorefrontFieldProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Checkbox, Input, Password, Select, Textarea } from '@artisanpack-ui/react';
import type { FocusEvent, ReactElement, ReactNode } from 'react';

import { filled } from '../internal/classes';

/**
 * Props for {@link Field}.
 *
 * @since 1.0.0
 */
export interface FieldProps extends StorefrontFieldProps {
  /** The field's key in the page's `errors`, for `data-field-key`. Defaults to `name`. */
  errorKey?: string | null;
  name?: string;
  value?: string;
  checked?: boolean;
  required?: boolean;
  disabled?: boolean;
  type?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'email' | 'url' | 'search' | 'none';
  /** Called with the new value of an input, select, textarea or password. */
  onValueChange?: (value: string) => void;
  /** Called with a checkbox's new state. */
  onCheckedChange?: (checked: boolean) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  /** Any other attributes for the control, such as `data-*`. */
  attributes?: Record<string, unknown>;
}

/**
 * A form field.
 *
 * @since 1.0.0
 *
 * @param props - The control, label, hint, error and value.
 * @returns The field.
 */
export function Field({
  id,
  control = 'input',
  label = null,
  hint = null,
  error = null,
  options = [],
  placeholder = null,
  optional = false,
  maxLength = null,
  leadingIcon = null,
  errorKey,
  name,
  value,
  checked,
  required = false,
  disabled,
  type,
  autoComplete,
  inputMode,
  onValueChange,
  onCheckedChange,
  onBlur,
  attributes = {},
}: FieldProps): ReactElement {
  const key = filled(errorKey) ? errorKey : filled(name) ? name : null;
  const fieldHint = filled(hint) ? hint : undefined;
  const fieldError = filled(error) ? error : undefined;

  let fieldLabel: ReactNode = filled(label) ? label : undefined;

  if (undefined !== fieldLabel && 'checkbox' === control && required) {
    fieldLabel = (
      <>
        {label}
        <span data-scope="checkbox" data-part="required" aria-hidden="true">
          *
        </span>
      </>
    );
  } else if (undefined !== fieldLabel && optional && 'checkbox' !== control) {
    fieldLabel = (
      <>
        {label} <span className="ec-field__optional">{__('(optional)')}</span>
      </>
    );
  }

  const common = {
    ...attributes,
    id,
    name,
    label: fieldLabel,
    error: fieldError,
    required,
    disabled,
    onBlur,
  };

  let body: ReactElement;

  switch (control) {
    case 'select':
      body = (
        <Select
          {...common}
          hint={fieldHint}
          options={options.map((option) => ({
            value: option.value,
            label: option.label,
            ...(option.disabled ? { disabled: true } : {}),
          }))}
          placeholder={placeholder ?? undefined}
          value={value}
          autoComplete={autoComplete}
          onValueChange={(next) => onValueChange?.(String(next))}
        />
      );
      break;

    case 'textarea':
      body = (
        <Textarea
          {...common}
          hint={fieldHint}
          placeholder={placeholder ?? undefined}
          maxLength={maxLength ?? undefined}
          value={value}
          onValueChange={onValueChange}
        />
      );
      break;

    case 'password':
      body = (
        <Password
          {...common}
          hint={fieldHint}
          leadingIcon={leadingIcon ?? undefined}
          value={value}
          autocomplete={'new-password' === autoComplete ? 'new-password' : 'current-password'}
          onValueChange={onValueChange}
        />
      );
      break;

    case 'checkbox':
      body = (
        <Checkbox
          {...common}
          description={fieldHint}
          checked={checked}
          onCheckedChange={onCheckedChange}
        />
      );
      break;

    default:
      body = (
        <Input
          {...common}
          type={type}
          hint={fieldHint}
          placeholder={placeholder ?? undefined}
          leadingIcon={leadingIcon ?? undefined}
          value={value}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength ?? undefined}
          onValueChange={onValueChange}
        />
      );
  }

  return (
    <div className="ec-field" data-ec-field={id} data-field-key={key ?? undefined}>
      {body}
    </div>
  );
}
