/**
 * `ec-address-form`: an address fieldset that follows the country's format.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-address-form>`:
 * the country first, then the name and street fields, then the region (a
 * select when the country has regions, else optional text), the postal code
 * with the country's label and hint, and the phone last. When the country
 * changes, the form asks `formatUrl` (the `address-format` JSON route) for
 * the new country's regions and postal code rules.
 *
 * @since 1.0.0
 */

import {
  __,
  type StorefrontAddressFieldName,
  type StorefrontAddressForm,
  type StorefrontAddressFormat,
  type StorefrontAddressValues,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Fieldset } from '@artisanpack-ui/react';
import { useEffect, useState, type ReactElement } from 'react';

import { cx } from '../internal/classes';
import { Field } from './Field';

/**
 * Props for {@link AddressForm}.
 *
 * @since 1.0.0
 */
export interface AddressFormProps {
  /** The fields' name prefix, such as `shipping`: ids and error keys are `shipping.city`. */
  name: string;
  /** The countries, fields and the current country's format. */
  form: StorefrontAddressForm;
  /** The address so far. */
  values: StorefrontAddressValues;
  /** Called with a field and its new value. */
  onChange: (field: StorefrontAddressFieldName, value: string) => void;
  /** Called when a field loses focus, for forms that check as the shopper goes. */
  onBlur?: (field: StorefrontAddressFieldName) => void;
  /** The page's errors, keyed `{name}.{field}`. */
  errors?: Record<string, string>;
  /** The fieldset's legend. */
  legend?: string | null;
  /** An autocomplete section, such as `shipping`: tokens become `shipping postal-code`. */
  section?: string | null;
  /** The `address-format` JSON route; without it the format stays as given. */
  formatUrl?: string | null;
  className?: string;
}

/**
 * Fetches a country's address format.
 *
 * @param url - The `address-format` route.
 * @param country - The country code.
 * @returns The format, or null when the request fails.
 */
async function fetchFormat(url: string, country: string): Promise<StorefrontAddressFormat | null> {
  try {
    const target = new URL(url, window.location.href);

    target.searchParams.set('country', country);

    const response = await fetch(target.toString(), {
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      credentials: 'same-origin',
    });

    return response.ok ? ((await response.json()) as StorefrontAddressFormat) : null;
  } catch {
    return null;
  }
}

/**
 * An address form.
 *
 * @since 1.0.0
 *
 * @param props - The form, values and handlers.
 * @returns The fieldset.
 */
export function AddressForm({
  name,
  form,
  values,
  onChange,
  onBlur,
  errors = {},
  legend = null,
  section = null,
  formatUrl = null,
  className,
}: AddressFormProps): ReactElement {
  const [format, setFormat] = useState<StorefrontAddressFormat>(form.format);
  const [givenFormat, setGivenFormat] = useState(form.format);
  const country = (values.country_code ?? '').toUpperCase() || null;

  // A new format from the server replaces the one fetched here.
  if (givenFormat !== form.format) {
    setGivenFormat(form.format);
    setFormat(form.format);
  }

  useEffect(() => {
    if (null === formatUrl || null === country || country === format.country) {
      return;
    }

    let current = true;

    void fetchFormat(formatUrl, country).then((next) => {
      if (current && null !== next) {
        setFormat(next);
      }
    });

    return () => {
      current = false;
    };
  }, [formatUrl, country, format.country]);

  const id = (field: StorefrontAddressFieldName): string => `${name}.${field}`;
  const autocomplete = (token: string): string =>
    null === section || '' === section ? token : `${section} ${token}`;
  const error = (field: StorefrontAddressFieldName): string | null => errors[id(field)] ?? null;
  const fieldProps = (field: StorefrontAddressFieldName) => ({
    id: id(field),
    name: id(field),
    error: error(field),
    value: values[field] ?? '',
    onValueChange: (value: string) => onChange(field, value),
    onBlur: undefined === onBlur ? undefined : () => onBlur(field),
  });

  const phone = form.fields.find((field) => 'phone' === field.name) ?? null;
  const fields = form.fields.filter((field) => 'phone' !== field.name);

  return (
    <Fieldset
      variant="plain"
      title={legend ?? undefined}
      className={cx('ec-address-form', className)}
      data-address-form={name}
    >
      <div className="ec-address-form__grid">
        <div className="ec-address-form__cell" data-span="full" data-field={id('country_code')}>
          <Field
            {...fieldProps('country_code')}
            control="select"
            label={__('Country')}
            hint={__("Fields change to match the country's address format.")}
            options={form.countries}
            placeholder={__('Select a country')}
            autoComplete={autocomplete('country')}
            required
          />
        </div>

        {fields.map((field) => (
          <div
            key={field.name}
            className="ec-address-form__cell"
            data-span={field.wide ? 'full' : 'half'}
            data-field={id(field.name)}
          >
            <Field
              {...fieldProps(field.name)}
              label={field.label}
              autoComplete={autocomplete(field.autocomplete)}
              required={field.required}
              optional={!field.required}
            />
          </div>
        ))}

        {format.regions.length > 0 ? (
          <div
            key={`region_code-${format.country ?? ''}`}
            className="ec-address-form__cell"
            data-span="quarter"
            data-field={id('region_code')}
          >
            <Field
              {...fieldProps('region_code')}
              control="select"
              label={format.regionLabel}
              options={format.regions}
              placeholder={__('Select one')}
              autoComplete={autocomplete('address-level1')}
              required
            />
          </div>
        ) : (
          <div className="ec-address-form__cell" data-span="quarter" data-field={id('region')}>
            <Field
              {...fieldProps('region')}
              label={format.regionLabel}
              autoComplete={autocomplete('address-level1')}
              optional
            />
          </div>
        )}

        <div
          key={`postal_code-${format.country ?? ''}`}
          className="ec-address-form__cell"
          data-span="quarter"
          data-field={id('postal_code')}
        >
          <Field
            {...fieldProps('postal_code')}
            label={format.postcodeLabel}
            hint={format.postcodeHint}
            autoComplete={autocomplete('postal-code')}
            required={format.postcodeRequired}
            optional={!format.postcodeRequired}
          />
        </div>

        {null !== phone ? (
          <div className="ec-address-form__cell" data-span="full" data-field={id('phone')}>
            <Field
              {...fieldProps('phone')}
              type="tel"
              label={phone.label}
              hint={__('Only used if the carrier needs to reach you.')}
              autoComplete={autocomplete(phone.autocomplete)}
              required={phone.required}
              optional={!phone.required}
            />
          </div>
        ) : null}
      </div>
    </Fieldset>
  );
}
