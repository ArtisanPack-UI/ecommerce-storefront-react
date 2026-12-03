/**
 * Tells a freshly sent `ecommerceStorefront` prop from one Inertia restored.
 *
 * The layout shows the queued toasts and opens the cart drawer (`cart.open`)
 * once per response. Inertia keeps each page's props in the history entry
 * and restores them on Back and Forward: on `popstate`, and on a full page
 * load the browser marks `back_forward`. The restored props are a new
 * object, so object identity alone would show those toasts again and reopen
 * the drawer. Props that arrive while restoring are only marked as seen;
 * the next visit Inertia starts (`inertia:start`, fired by Inertia 2 and 3
 * for every visit, partial reloads included) ends the restore.
 *
 * Nothing here runs at module load, so the module is safe on the SSR server.
 *
 * @since 1.0.0
 */

const handled = new WeakSet<object>();

let restoring = false;
let listening = false;

function startListening(): void {
  if (listening || 'undefined' === typeof window) {
    return;
  }

  listening = true;

  const entry = window.performance?.getEntriesByType?.('navigation')[0] as
    PerformanceNavigationTiming | undefined;

  restoring = 'back_forward' === entry?.type && null !== window.history.state;

  // Capture, so this runs before Inertia's own popstate listener. A state of
  // null is a fragment change Inertia doesn't restore props for.
  window.addEventListener(
    'popstate',
    (event: PopStateEvent) => {
      if (null !== event.state) {
        restoring = true;
      }
    },
    { capture: true },
  );
  document.addEventListener('inertia:start', () => {
    restoring = false;
  });
}

/**
 * Whether the layout should act on this `ecommerceStorefront` object: true
 * once for each object a response sent, false for one already handled or
 * restored from history.
 *
 * @since 1.0.0
 *
 * @param shared - The shared prop.
 * @returns Whether it is fresh.
 */
export function takeFreshSharedProps(shared: object): boolean {
  startListening();

  if (handled.has(shared)) {
    return false;
  }

  handled.add(shared);

  return !restoring;
}

/**
 * Forgets the listeners' state, so the next call starts over. For tests.
 *
 * @since 1.0.0
 */
export function resetSharedPropsArrival(): void {
  restoring = false;
  listening = false;
}
