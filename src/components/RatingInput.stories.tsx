import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { RatingInput, type RatingInputProps } from './RatingInput';

function Controlled(props: RatingInputProps) {
  const [value, setValue] = useState(props.value);

  return <RatingInput {...props} value={value} onValueChange={setValue} />;
}

const meta: Meta<typeof RatingInput> = {
  title: 'Components/RatingInput',
  component: RatingInput,
  render: (args) => <Controlled {...args} />,
  args: { id: 'rating', value: 0, onValueChange: () => undefined },
};

export default meta;

type Story = StoryObj<typeof RatingInput>;

export const Empty: Story = { args: { required: true } };
export const Chosen: Story = { args: { value: 4 } };
export const WithError: Story = { args: { required: true, error: 'Choose a rating.' } };
