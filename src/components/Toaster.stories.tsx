import { Button } from '@artisanpack-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { toasts } from '../../fixtures';
import { showStorefrontToast } from '../toasts';
import { Toaster } from './Toaster';

const meta: Meta<typeof Toaster> = {
  title: 'Components/Toaster',
  component: Toaster,
  render: () => (
    <>
      <Button onClick={() => showStorefrontToast(toasts.success)}>Success</Button>{' '}
      <Button onClick={() => showStorefrontToast(toasts.removed)}>Removed, with Undo</Button>{' '}
      <Button onClick={() => showStorefrontToast(toasts.warning)}>Warning</Button>
      <Toaster />
    </>
  ),
};

export default meta;

export const Toasts: StoryObj<typeof Toaster> = {};
