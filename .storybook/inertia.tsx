/**
 * A stand-in for `@inertiajs/react` in Storybook, where no Inertia app runs.
 *
 * Links render as anchors, visits are logged instead of sent, and the page
 * comes from the story's `inertiaPage` parameter (see preview.tsx).
 */
import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';

interface StoryPage {
  component: string;
  props: Record<string, unknown>;
  url: string;
}

export const StoryPageContext = createContext<StoryPage>({
  component: 'EcommerceStorefront/Story',
  props: { errors: {} },
  url: '/',
});

export function usePage(): StoryPage {
  return useContext(StoryPageContext);
}

function log(method: string) {
  return (...args: unknown[]): void => {
    console.info(`[inertia] router.${method}`, ...args);
  };
}

export const router = {
  visit: log('visit'),
  get: log('get'),
  post: log('post'),
  put: log('put'),
  patch: log('patch'),
  delete: log('delete'),
  reload: log('reload'),
  on: () => () => undefined,
};

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  method?: string;
  data?: unknown;
  only?: string[];
  preserveScroll?: boolean;
  preserveState?: boolean;
  prefetch?: boolean | string | string[];
  as?: string;
};

export function Link({
  method: _method,
  data: _data,
  only: _only,
  preserveScroll: _preserveScroll,
  preserveState: _preserveState,
  prefetch: _prefetch,
  as: _as,
  ...props
}: LinkProps): ReactElement {
  return <a {...props} />;
}

export function Head(_props: { children?: ReactNode; title?: string }): null {
  return null;
}

export function Deferred({
  children,
  fallback,
  data,
}: {
  children: ReactNode | (() => ReactNode);
  fallback: ReactNode;
  data: string | string[];
}): ReactElement {
  const { props } = usePage();
  const keys = Array.isArray(data) ? data : [data];
  const ready = keys.every((key) => undefined !== props[key]);

  return <>{ready ? ('function' === typeof children ? children() : children) : fallback}</>;
}

export function WhenVisible({ children }: { children: ReactNode }): ReactElement {
  return <>{children}</>;
}

export function useForm<T extends Record<string, unknown>>(initial: T) {
  return {
    data: initial,
    setData: () => undefined,
    errors: {},
    processing: false,
    post: log('form.post'),
    patch: log('form.patch'),
    put: log('form.put'),
    delete: log('form.delete'),
    reset: () => undefined,
    clearErrors: () => undefined,
  };
}
