/**
 * The cart drawer's open state, kept in the layout so it survives Inertia
 * visits and any page's header button can open it.
 *
 * The layout provides it; `CartDrawer` registers itself with
 * {@link useRegisterCartDrawer}, and `CartHeaderButton` opens the drawer
 * when one is registered (else it follows its link to the cart page).
 *
 * @since 1.0.0
 */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';

/**
 * The cart drawer's state.
 *
 * @since 1.0.0
 */
export interface CartDrawerState {
  /** Whether the drawer is open. */
  open: boolean;
  /** Opens or closes the drawer. */
  setOpen: (open: boolean) => void;
  /** Whether a drawer is on the page to open. */
  available: boolean;
  /** Marks a drawer as on the page, or gone. */
  setAvailable: (available: boolean) => void;
  /** The element that opened the drawer, for focus to go back to. */
  opener: RefObject<HTMLElement | null>;
  /** Opens the drawer, remembering the element that opened it. */
  openFrom: (opener: HTMLElement | null) => void;
}

const noop = (): void => undefined;

const CartDrawerContext = createContext<CartDrawerState>({
  open: false,
  setOpen: noop,
  available: false,
  setAvailable: noop,
  opener: { current: null },
  openFrom: noop,
});

/**
 * Provides the cart drawer's state.
 *
 * @since 1.0.0
 *
 * The layout opens the drawer itself for each fresh `cart.open`;
 * `openRequested` is for a drawer drawn on its own (stories, tests, blocks):
 * it starts the drawer open, and opens it again whenever it turns true.
 *
 * @param props - `openRequested` and the children.
 * @returns The provider.
 */
export function CartDrawerProvider({
  openRequested = false,
  children,
}: {
  openRequested?: boolean;
  children: ReactNode;
}): ReactElement {
  const [open, setOpen] = useState(openRequested);
  const [requested, setRequested] = useState(openRequested);
  const [available, setAvailable] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  // `openRequested` turned true.
  if (requested !== openRequested) {
    setRequested(openRequested);

    if (openRequested) {
      setOpen(true);
    }
  }

  const value = useMemo(
    () => ({
      open,
      setOpen,
      available,
      setAvailable,
      opener,
      openFrom: (element: HTMLElement | null) => {
        opener.current = element;
        setOpen(true);
      },
    }),
    [open, available],
  );

  return <CartDrawerContext.Provider value={value}>{children}</CartDrawerContext.Provider>;
}

/**
 * The cart drawer's state.
 *
 * @since 1.0.0
 *
 * @returns The state.
 */
export function useCartDrawer(): CartDrawerState {
  return useContext(CartDrawerContext);
}

/**
 * Marks a cart drawer as on the page while the calling component is mounted.
 *
 * @since 1.0.0
 */
export function useRegisterCartDrawer(): void {
  const { setAvailable } = useCartDrawer();

  useEffect(() => {
    setAvailable(true);

    return () => setAvailable(false);
  }, [setAvailable]);
}
