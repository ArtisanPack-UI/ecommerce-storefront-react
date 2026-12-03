/**
 * The requests storefront components send, wherever they are drawn.
 *
 * On a storefront page these are Inertia's `router` visits. A commerce
 * block on a page the storefront didn't render can't reload the storefront
 * page's props: on a CMS page Inertia draws, its writes are Inertia visits
 * without `only` (the server redirects back to the CMS page), and outside
 * Inertia they are JSON requests. Either way the block then fetches its
 * own props again, and a GET (a filter, a review page) only refetches the
 * block with the new query.
 *
 * @internal
 */

import { router } from '@inertiajs/react';
import { useContext, useMemo } from 'react';

import { csrfHeaders } from '../cart/cartRoutes';
import { StorefrontBlockHostContext, type StorefrontBlockHost } from './pageContext';
import { isSameOrigin } from './sameOrigin';

/**
 * The visit options storefront components use.
 *
 * @internal
 */
export interface StorefrontVisitOptions {
  data?: Record<string, unknown>;
  only?: string[];
  except?: string[];
  errorBag?: string;
  preserveScroll?: boolean;
  preserveState?: boolean | 'errors';
  replace?: boolean;
  onStart?: () => void;
  onFinish?: () => void;
  onSuccess?: () => void;
  onError?: (errors: Record<string, string>) => void;
}

/**
 * The visits storefront components send.
 *
 * @internal
 */
export interface StorefrontRouter {
  get: (url: string, data?: Record<string, unknown>, options?: StorefrontVisitOptions) => void;
  post: (url: string, data?: Record<string, unknown>, options?: StorefrontVisitOptions) => void;
  patch: (url: string, data?: Record<string, unknown>, options?: StorefrontVisitOptions) => void;
  delete: (url: string, options?: StorefrontVisitOptions) => void;
  reload: (options?: StorefrontVisitOptions) => void;
}

/**
 * A GET's URL with its data in the query.
 *
 * @param url - The URL.
 * @param data - Query parameters.
 * @returns The URL.
 */
function withQuery(url: string, data: Record<string, unknown> = {}): string {
  const base = 'undefined' !== typeof window ? window.location.href : 'http://localhost';
  const target = new URL(url, base);

  for (const [key, value] of Object.entries(data)) {
    if (null !== value && undefined !== value) {
      target.searchParams.set(key, String(value));
    }
  }

  return target.toString();
}

/**
 * A Laravel validation answer's errors, the first message per field.
 *
 * @param body - The 422 answer.
 * @returns The errors.
 */
function validationErrors(body: unknown): Record<string, string> {
  const errors =
    null !== body && 'object' === typeof body ? (body as { errors?: unknown }).errors : null;

  if (null === errors || 'object' !== typeof errors) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(errors as Record<string, unknown>).map(([field, messages]) => [
      field,
      String(Array.isArray(messages) ? (messages[0] ?? '') : messages),
    ]),
  );
}

/**
 * A GET that only refetches the block, with the visit's callbacks.
 *
 * @param host - The block's host.
 * @param url - The URL whose query the block takes, or null to keep its own.
 * @param options - The visit's callbacks.
 */
function refetch(
  host: StorefrontBlockHost,
  url: string | null,
  options: StorefrontVisitOptions,
): void {
  options.onStart?.();
  void host.refresh(url).then(
    (landed) => {
      // A newer visit superseded this one: its own callbacks finish it,
      // so a busy state lasts until the newest answer lands.
      if (!landed) {
        return;
      }

      options.onSuccess?.();
      options.onFinish?.();
    },
    () => options.onFinish?.(),
  );
}

/**
 * A write outside Inertia: a JSON request, which Laravel answers with a
 * redirect back when it worked (not followed) or the validation errors.
 *
 * @param host - The block's host.
 * @param method - The HTTP method.
 * @param url - The route.
 * @param data - The body.
 * @param options - The visit's error bag and callbacks.
 */
async function sendJson(
  host: StorefrontBlockHost,
  method: 'post' | 'patch' | 'delete',
  url: string,
  data: Record<string, unknown>,
  options: StorefrontVisitOptions,
): Promise<void> {
  // A write only goes to this site, with its CSRF token.
  if (!isSameOrigin(url)) {
    options.onError?.({});
    options.onFinish?.();

    return;
  }

  const bag = options.errorBag ?? null;

  options.onStart?.();

  try {
    const response = await fetch(url, {
      method: 'POST',
      redirect: 'manual',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...csrfHeaders(),
      },
      body: JSON.stringify('post' === method ? data : { ...data, _method: method.toUpperCase() }),
    });

    if (422 === response.status) {
      const errors = validationErrors(await response.json().catch(() => null));

      host.setErrors(bag, errors);
      options.onError?.(errors);

      return;
    }

    if (
      'opaqueredirect' === response.type ||
      response.ok ||
      (response.status >= 300 && response.status < 400)
    ) {
      host.setErrors(bag, {});
      options.onSuccess?.();
      await refreshAfterWrite(host);

      return;
    }

    options.onError?.({});
  } catch {
    options.onError?.({});
  } finally {
    options.onFinish?.();
  }
}

/**
 * Fetches a block again after a write that worked. If that fails the write
 * still worked, so the block keeps the props it has rather than reporting
 * an error.
 *
 * @param host - The block's host.
 */
async function refreshAfterWrite(host: StorefrontBlockHost): Promise<void> {
  try {
    await host.refresh();
  } catch {
    // The block keeps its props.
  }
}

/**
 * The router for a commerce block on a page the storefront didn't render.
 *
 * @param host - The block's host.
 * @returns The router.
 */
function blockRouter(host: StorefrontBlockHost): StorefrontRouter {
  if (host.inertia) {
    const write =
      (method: 'post' | 'patch' | 'delete') =>
      (url: string, data: Record<string, unknown>, options: StorefrontVisitOptions = {}): void => {
        // `only` names the storefront page's props, which this page hasn't.
        const { only: _only, except: _except, onSuccess, onError, ...rest } = options;
        const bag = options.errorBag ?? null;

        router.visit(url, {
          ...rest,
          method,
          data,
          preserveScroll: true,
          preserveState: true,
          onSuccess: () => {
            host.setErrors(bag, {});
            onSuccess?.();
            void refreshAfterWrite(host);
          },
          // The block reads its host's page, not Inertia's, so the errors
          // Inertia got back go to the host too.
          onError: (errors: Record<string, string>) => {
            host.setErrors(bag, errors);
            onError?.(errors);
          },
        } as never);
      };

    return {
      get: (url, data = {}, options = {}) => refetch(host, withQuery(url, data), options),
      post: (url, data = {}, options = {}) => write('post')(url, data, options),
      patch: (url, data = {}, options = {}) => write('patch')(url, data, options),
      delete: (url, options = {}) => write('delete')(url, options.data ?? {}, options),
      reload: (options = {}) => refetch(host, null, options),
    };
  }

  return {
    get: (url, data = {}, options = {}) => refetch(host, withQuery(url, data), options),
    post: (url, data = {}, options = {}) => void sendJson(host, 'post', url, data, options),
    patch: (url, data = {}, options = {}) => void sendJson(host, 'patch', url, data, options),
    delete: (url, options = {}) => void sendJson(host, 'delete', url, options.data ?? {}, options),
    reload: (options = {}) => refetch(host, null, options),
  };
}

/**
 * Inertia's router on a storefront page; inside a commerce block on a page
 * the storefront didn't render, one that refetches the block instead.
 *
 * @internal
 *
 * @returns The router.
 */
export function useStorefrontRouter(): StorefrontRouter {
  const host = useContext(StorefrontBlockHostContext);

  return useMemo(
    () => (null === host ? (router as unknown as StorefrontRouter) : blockRouter(host)),
    [host],
  );
}
