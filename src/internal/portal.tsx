/**
 * Renders overlay parts at the end of `document.body` on the client, as the
 * design system's overlays do; nothing on the server or while hydrating.
 *
 * @internal
 */

import { useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const subscribe = () => () => {};

/**
 * Whether the component renders on the client after hydration.
 *
 * @internal
 *
 * @returns True on the client.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/**
 * The children, portalled to the body on the client.
 *
 * @internal
 *
 * @param props - The children.
 * @returns The portal, or nothing before mount.
 */
export function Portal({ children }: { children: ReactNode }) {
  const isClient = useIsClient();

  return isClient ? createPortal(children, document.body) : null;
}
