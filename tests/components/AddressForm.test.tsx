import type { StorefrontAddressValues } from '@artisanpack-ui/ecommerce-storefront-core';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { addressForm } from '../../fixtures';
import { AddressForm } from '../../src';

function Form({ formatUrl = null }: { formatUrl?: string | null }) {
  const [values, setValues] = useState<StorefrontAddressValues>({ country_code: 'US' });

  return (
    <AddressForm
      name="shipping"
      legend="Shipping address"
      section="shipping"
      form={addressForm}
      values={values}
      formatUrl={formatUrl}
      errors={{ 'shipping.city': 'Enter a city.' }}
      onChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
    />
  );
}

describe('AddressForm', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lays out the fields in the country format', () => {
    const { container } = render(<Form />);

    expect(screen.getByRole('group', { name: 'Shipping address' })).toHaveAttribute(
      'data-address-form',
      'shipping',
    );
    expect(screen.getByLabelText(/^Country/)).toHaveAttribute('autocomplete', 'shipping country');
    expect(screen.getByLabelText(/^State/)).toHaveValue('');
    expect(screen.getByRole('option', { name: 'California' })).toBeInTheDocument();
    expect(screen.getByLabelText(/ZIP code/)).toBeRequired();
    expect(screen.getByLabelText(/^Address/)).toHaveAttribute(
      'autocomplete',
      'shipping address-line1',
    );
    expect(screen.getByText('Enter a city.')).toBeInTheDocument();

    const cells = [...container.querySelectorAll('[data-field]')].map((cell) =>
      cell.getAttribute('data-field'),
    );

    expect(cells[0]).toBe('shipping.country_code');
    expect(cells[cells.length - 1]).toBe('shipping.phone');
    expect(container.querySelector('[data-field="shipping.company"]')).toHaveAttribute(
      'data-span',
      'full',
    );
    expect(container.querySelector('[data-field="shipping.city"]')).toHaveAttribute(
      'data-span',
      'half',
    );
  });

  it('reports typing', async () => {
    render(<Form />);

    await userEvent.type(screen.getByLabelText(/City/), 'Ely');

    expect(screen.getByLabelText(/City/)).toHaveValue('Ely');
  });

  it('asks for the new country format', async () => {
    const fetchMock = vi.fn(
      async (_input: RequestInfo | URL) =>
        new Response(
          JSON.stringify({
            country: 'GB',
            regions: [],
            regionLabel: 'County',
            postcodeLabel: 'Postcode',
            postcodeRequired: false,
            postcodeHint: 'For example SW1A 1AA',
          }),
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<Form formatUrl="/shop/address-format" />);

    await userEvent.selectOptions(screen.getByLabelText(/^Country/), 'GB');

    await waitFor(() => expect(screen.getByLabelText(/County/)).toBeInTheDocument());
    expect(String(fetchMock.mock.calls[0]![0])).toContain('/shop/address-format?country=GB');
    expect(screen.getByText('For example SW1A 1AA')).toBeInTheDocument();
    expect(screen.getByLabelText(/Postcode/)).not.toBeRequired();
  });

  it('keeps the format when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 500 })),
    );
    render(<Form formatUrl="/shop/address-format" />);

    await userEvent.selectOptions(screen.getByLabelText(/^Country/), 'CA');

    expect(screen.getByLabelText(/^State/)).toBeInTheDocument();
  });
});
