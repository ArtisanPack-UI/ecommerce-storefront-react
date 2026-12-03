/**
 * Display lines for an address the checkout only has as form values.
 *
 * @since 1.0.0
 */

import type { StorefrontAddressValues } from '@artisanpack-ui/ecommerce-storefront-core';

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
 * The address as display lines: the name, the company, the street lines,
 * "City, Region Postcode" and the country. The checkout's props carry the
 * cart's addresses as form values only, so the finished address step
 * draws them from those.
 *
 * @since 1.0.0
 *
 * @param values - The address's fields.
 * @returns The lines, without empty ones.
 */
export function addressLines(values: StorefrontAddressValues): string[] {
  const name = [part(values, 'first_name'), part(values, 'last_name')].filter(Boolean).join(' ');
  const region = part(values, 'region_code') || part(values, 'region');
  const locality = [
    part(values, 'city'),
    [region, part(values, 'postal_code')].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join(', ');

  return [
    name,
    part(values, 'company'),
    part(values, 'address1'),
    part(values, 'address2'),
    locality,
    part(values, 'country_code'),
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
