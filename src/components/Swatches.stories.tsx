import type { StorefrontSwatchOption } from '@artisanpack-ui/ecommerce-storefront-core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { sizeOptions, swatchOptions } from '../../fixtures';
import { Swatches, type SwatchesProps } from './Swatches';

function Controlled(props: SwatchesProps) {
  const [options, setOptions] = useState<StorefrontSwatchOption[]>(props.options);

  return (
    <Swatches
      {...props}
      options={options}
      onValueChange={(value, checked) =>
        setOptions((current) =>
          current.map((option) =>
            props.multiple
              ? option.value === value
                ? { ...option, selected: checked }
                : option
              : { ...option, selected: option.value === value },
          ),
        )
      }
    />
  );
}

const meta: Meta<typeof Swatches> = {
  title: 'Components/Swatches',
  component: Swatches,
  render: (args) => <Controlled {...args} />,
};

export default meta;

type Story = StoryObj<typeof Swatches>;

export const Colors: Story = {
  args: { name: 'color', legend: 'Color', options: swatchOptions, required: true },
};
export const Sizes: Story = {
  args: { name: 'size', legend: 'Size', options: sizeOptions, multiple: true },
};
export const WithError: Story = {
  args: {
    name: 'color',
    legend: 'Color',
    options: swatchOptions.map((option) => ({ ...option, selected: false })),
    error: 'Choose a color.',
  },
};
