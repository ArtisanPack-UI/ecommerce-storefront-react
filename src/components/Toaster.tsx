/**
 * `ec-toaster`: the storefront's toast region.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-toaster>`: the
 * design-system Toaster at the top end from 768px, along the bottom on a
 * phone (`TOASTER_PLACEMENTS`), at most five toasts. The layout renders it
 * once; show toasts with `showStorefrontToast()`.
 *
 * @since 1.0.0
 */

import { TOASTER_PLACEMENTS, __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Toaster as ApuiToaster } from '@artisanpack-ui/react';
import { useSyncExternalStore, type ReactElement } from 'react';

import { getStorefrontToaster, TOAST_DURATION } from '../toasts';

/**
 * The placement for the viewport, measured once as the Livewire toaster does.
 *
 * @returns `top-end` from 768px, else `bottom`.
 */
function placement(): 'top-end' | 'bottom' {
  if ('function' !== typeof window.matchMedia) {
    return TOASTER_PLACEMENTS.desktop;
  }

  return window.matchMedia(TOASTER_PLACEMENTS.desktopQuery).matches
    ? TOASTER_PLACEMENTS.desktop
    : TOASTER_PLACEMENTS.mobile;
}

/**
 * A store subscription that never fires.
 *
 * @returns The unsubscribe function.
 */
function subscribeToNothing(): () => void {
  return () => undefined;
}

/**
 * The toast region.
 *
 * @since 1.0.0
 *
 * @returns The region.
 */
export function Toaster(): ReactElement {
  // The server can't know the viewport: it draws the desktop placement, and
  // hydration starts from the same before the browser measures. Measured
  // once, as the Livewire toaster does, so nothing to subscribe to.
  const where = useSyncExternalStore(
    subscribeToNothing,
    placement,
    () => TOASTER_PLACEMENTS.desktop,
  );

  return (
    <ApuiToaster
      toaster={getStorefrontToaster()}
      placement={where}
      max={5}
      gap={8}
      duration={TOAST_DURATION}
      label={__('Notifications')}
      closeLabel={__('Dismiss notification')}
    />
  );
}
