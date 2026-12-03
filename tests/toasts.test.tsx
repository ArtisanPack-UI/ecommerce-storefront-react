import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';

import { router } from '../.storybook/inertia';
import { toasts } from '../fixtures';
import {
  Toaster,
  getStorefrontToaster,
  runToastAction,
  showResponseToasts,
  showStorefrontToast,
} from '../src';
import { renderWithPage } from './support/render';

describe('toasts', () => {
  it('runs a post action as an Inertia post', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<Toaster />);

    showStorefrontToast(toasts.removed);
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));

    expect(post).toHaveBeenCalledWith('/shop/cart/undo', {}, { preserveScroll: true });
  });

  it('keeps an action toast until dismissed', () => {
    const create = vi.spyOn(getStorefrontToaster(), 'create');

    showStorefrontToast(toasts.removed);
    showStorefrontToast(toasts.success);

    expect(create.mock.calls[0]![0]).toMatchObject({
      variant: 'inverse',
      icon: 'trash',
      id: 'cart-line-removed',
      duration: Number.POSITIVE_INFINITY,
    });
    expect(create.mock.calls[1]![0]).toMatchObject({ duration: 5000 });
  });

  it('refuses a post action off the site', () => {
    const post = vi.spyOn(router, 'post');

    runToastAction({ label: 'Go', url: 'https://evil.test/x', method: 'post' });
    // Browsers read `/\evil.test` as `//evil.test`.
    runToastAction({ label: 'Go', url: '/\\evil.test/x', method: 'post' });
    runToastAction({ label: 'Go', url: '/\t/evil.test/x', method: 'post' });

    expect(post).not.toHaveBeenCalled();

    runToastAction({ label: 'Undo', url: '/shop/cart/undo', method: 'post' });

    expect(post).toHaveBeenCalledWith('/shop/cart/undo', {}, { preserveScroll: true });
  });

  it('opens a link action', () => {
    const assign = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({ ...window.location, assign });

    runToastAction({ label: 'View', url: '/wishlist' });
    runToastAction({ label: 'Bad', url: 'javascript:alert(1)' });
    runToastAction({ label: 'Bad', url: '/\\evil.test/x' });

    expect(assign).toHaveBeenCalledTimes(1);
    expect(assign).toHaveBeenCalledWith('/wishlist');
  });

  it('shows the toasts a throttled JSON answer carried', () => {
    const create = vi.spyOn(getStorefrontToaster(), 'create');

    showResponseToasts({ toasts: [toasts.warning, { nope: true }] });
    showResponseToasts({ message: 'no toasts' });
    showResponseToasts(null);

    expect(create).toHaveBeenCalledTimes(1);
  });

  // The server can't measure the viewport: the first render must match what
  // it drew, and the phone placement comes after mount.
  it('places the toaster for the viewport only after mount', () => {
    const matchMedia = vi.spyOn(window, 'matchMedia');

    renderToString(<Toaster />);
    expect(matchMedia).not.toHaveBeenCalled();

    render(<Toaster />);
    expect(matchMedia).toHaveBeenCalled();
  });
});
