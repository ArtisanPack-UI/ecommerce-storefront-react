import type { Meta, StoryObj } from '@storybook/react-vite';

import { rating } from '../../fixtures';
import { RatingSummary } from './RatingSummary';

const meta: Meta<typeof RatingSummary> = {
  title: 'Components/RatingSummary',
  component: RatingSummary,
};

export default meta;

type Story = StoryObj<typeof RatingSummary>;

export const Linked: Story = { args: { rating: rating(4.5, 12, '#reviews') } };
export const Unlinked: Story = { args: { rating: rating(3.5, 2) } };
export const Compact: Story = { args: { rating: rating(4, 3), compact: true } };
export const Empty: Story = { args: { rating: rating(0, 0) } };
