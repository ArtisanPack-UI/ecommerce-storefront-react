import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Field, type FieldProps } from './Field';

function Controlled(props: FieldProps) {
  const [value, setValue] = useState(props.value ?? '');
  const [checked, setChecked] = useState(props.checked ?? false);

  return (
    <Field
      {...props}
      value={value}
      onValueChange={setValue}
      checked={checked}
      onCheckedChange={setChecked}
    />
  );
}

const meta: Meta<typeof Field> = {
  title: 'Components/Field',
  component: Field,
  render: (args) => <Controlled {...args} />,
};

export default meta;

type Story = StoryObj<typeof Field>;

export const Input: Story = {
  args: { id: 'email', label: 'Email', type: 'email', hint: 'For your receipt' },
};
export const Optional: Story = { args: { id: 'company', label: 'Company', optional: true } };
export const WithError: Story = {
  args: { id: 'city', label: 'City', required: true, error: 'Enter a city.' },
};
export const Select: Story = {
  args: {
    id: 'country',
    control: 'select',
    label: 'Country',
    placeholder: 'Select a country',
    options: [
      { value: 'US', label: 'United States' },
      { value: 'CA', label: 'Canada' },
    ],
  },
};
export const Textarea: Story = {
  args: { id: 'notes', control: 'textarea', label: 'Order notes', maxLength: 200 },
};
export const Password: Story = {
  args: { id: 'password', control: 'password', label: 'Password', autoComplete: 'new-password' },
};
export const Checkbox: Story = {
  args: { id: 'terms', control: 'checkbox', label: 'I agree to the terms', required: true },
};
