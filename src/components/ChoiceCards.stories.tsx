import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { choiceOptions } from '../../fixtures';
import { ChoiceCards, type ChoiceCardsProps } from './ChoiceCards';

function Controlled(props: ChoiceCardsProps) {
  const [options, setOptions] = useState(props.options);

  return (
    <ChoiceCards
      {...props}
      options={options}
      onValueChange={(value) =>
        setOptions((current) =>
          current.map((option) => ({ ...option, selected: option.value === value })),
        )
      }
    />
  );
}

const meta: Meta<typeof ChoiceCards> = {
  title: 'Components/ChoiceCards',
  component: ChoiceCards,
  render: (args) => <Controlled {...args} />,
};

export default meta;

type Story = StoryObj<typeof ChoiceCards>;

export const Shipping: Story = {
  args: {
    name: 'shipping',
    legend: 'Shipping method',
    options: choiceOptions,
    hint: 'Delivery times are estimates.',
    required: true,
  },
};
export const WithError: Story = {
  args: {
    name: 'shipping',
    legend: 'Shipping method',
    options: choiceOptions.map((option) => ({ ...option, selected: false })),
    error: 'Choose a shipping method.',
  },
};
