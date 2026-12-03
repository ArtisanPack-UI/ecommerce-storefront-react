import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Quantity, type QuantityProps } from './Quantity';

function Controlled(props: QuantityProps) {
  const [value, setValue] = useState<number | null>(props.value);

  return <Quantity {...props} value={value} onValueChange={setValue} />;
}

const meta: Meta<typeof Quantity> = {
  title: 'Components/Quantity',
  component: Quantity,
  render: (args) => <Controlled {...args} />,
  args: { id: 'quantity', value: 1, onValueChange: () => undefined },
};

export default meta;

type Story = StoryObj<typeof Quantity>;

export const Default: Story = {};
export const ForAnItem: Story = { args: { itemName: 'Linen shirt', max: 5, size: 'sm' } };
export const Labelled: Story = { args: { label: 'Quantity', size: 'lg' } };
export const WithError: Story = { args: { value: 12, max: 10, error: 'Only 10 left.' } };
export const Disabled: Story = { args: { disabled: true } };
