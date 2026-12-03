import type { Meta, StoryObj } from '@storybook/react-vite';

import { address } from '../../fixtures';
import { Address } from './Address';

const meta: Meta<typeof Address> = { title: 'Components/Address', component: Address };

export default meta;

type Story = StoryObj<typeof Address>;

export const Lines: Story = { args: { lines: address.lines, phone: address.phone } };
export const InCard: Story = {
  args: { lines: address.lines, title: 'Shipping address', editHref: '#' },
};
export const Empty: Story = { args: { lines: [] } };
