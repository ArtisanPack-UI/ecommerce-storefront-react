import type { StorefrontAddressValues } from '@artisanpack-ui/ecommerce-storefront-core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { addressForm } from '../../fixtures';
import { AddressForm, type AddressFormProps } from './AddressForm';

function Controlled(props: AddressFormProps) {
  const [values, setValues] = useState<StorefrontAddressValues>(props.values);

  return (
    <AddressForm
      {...props}
      values={values}
      onChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
    />
  );
}

const meta: Meta<typeof AddressForm> = {
  title: 'Components/AddressForm',
  component: AddressForm,
  render: (args) => <Controlled {...args} />,
  args: {
    name: 'shipping',
    legend: 'Shipping address',
    form: addressForm,
    values: { country_code: 'US' },
    onChange: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof AddressForm>;

export const Empty: Story = {};
export const WithErrors: Story = {
  args: {
    errors: {
      'shipping.address1': 'Enter an address.',
      'shipping.city': 'Enter a city.',
      'shipping.postal_code': 'Enter a ZIP code.',
    },
  },
};
