import type { Meta, StoryObj } from '@storybook/react-vite';

import { galleryItems } from '../../fixtures';
import { Gallery } from './Gallery';

const meta: Meta<typeof Gallery> = {
  title: 'Components/Gallery',
  component: Gallery,
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 520 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Gallery>;

export const Images: Story = { args: { items: galleryItems, name: 'Linen shirt' } };
export const ThumbnailsAtStart: Story = {
  args: { items: galleryItems, name: 'Linen shirt', thumbnails: 'start' },
};
export const OneImage: Story = { args: { items: galleryItems.slice(0, 1), name: 'Linen shirt' } };
export const Empty: Story = { args: { items: [], name: 'Linen shirt' } };
