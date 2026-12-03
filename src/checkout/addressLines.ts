/**
 * Display lines for an address the checkout only has as form values.
 *
 * @since 1.0.0
 */

import type {
  StorefrontAddressForm,
  StorefrontAddressValues,
} from '@artisanpack-ui/ecommerce-storefront-core';

/**
 * A value, trimmed.
 *
 * @param values - The address.
 * @param field - The field.
 * @returns The text, or ''.
 */
function part(values: StorefrontAddressValues, field: keyof StorefrontAddressValues): string {
  return (values[field] ?? '').trim();
}

/**
 * The name of an option's value, or the value itself when the list
 * doesn't have it.
 *
 * @param options - The options.
 * @param value - The value.
 * @returns The label.
 */
function optionLabel(options: { value: string; label: string }[], value: string): string {
  const upper = value.toUpperCase();

  return options.find((option) => option.value.toUpperCase() === upper)?.label ?? value;
}

/**
 * The region as the server's `AddressPresenter` shows it: the free-text
 * region, else the region code's name when the form's regions are for the
 * address's country, else the code.
 *
 * @param values - The address.
 * @param form - The address's form, with its country's regions.
 * @returns The region, or ''.
 */
function regionText(values: StorefrontAddressValues, form: StorefrontAddressForm | null): string {
  const region = part(values, 'region');

  if ('' !== region) {
    return region;
  }

  const code = part(values, 'region_code');
  const country = part(values, 'country_code').toUpperCase();

  if ('' === code || null === form || (form.format.country ?? '').toUpperCase() !== country) {
    return code;
  }

  return optionLabel(form.format.regions, code);
}

/**
 * The address as display lines, matching the server's `AddressPresenter`:
 * the name, the company, the street lines, "City, Region Postcode" and the
 * country's name. The checkout's props carry the cart's addresses as form
 * values only, so the finished address step draws them from those, naming
 * the country and region from the address form's options.
 *
 * @since 1.0.0
 *
 * @param values - The address's fields.
 * @param form - The address form, for the country and region names.
 * @returns The lines, without empty ones.
 */
export function addressLines(
  values: StorefrontAddressValues,
  form: StorefrontAddressForm | null = null,
): string[] {
  const name = [part(values, 'first_name'), part(values, 'last_name')].filter(Boolean).join(' ');
  const locality = [
    [part(values, 'city'), regionText(values, form)].filter(Boolean).join(', '),
    part(values, 'postal_code'),
  ]
    .filter(Boolean)
    .join(' ');
  const country = part(values, 'country_code');

  return [
    name,
    part(values, 'company'),
    part(values, 'address1'),
    part(values, 'address2'),
    locality,
    '' === country || null === form ? country : optionLabel(form.countries, country),
  ].filter((line) => '' !== line);
}

/**
 * The address on one line, as the shipping step's "Shipping to …" shows
 * it: the street, the city, then the region and postcode.
 *
 * @since 1.0.0
 *
 * @param values - The address's fields.
 * @returns The line, or '' when there is nothing to show.
 */
export function shipToLine(values: StorefrontAddressValues): string {
  const region = part(values, 'region_code') || part(values, 'region');

  return [
    part(values, 'address1'),
    part(values, 'city'),
    `${region} ${part(values, 'postal_code')}`.trim(),
  ]
    .filter((segment) => '' !== segment)
    .join(', ');
}
