/**
 * The frame around every customer account page.
 *
 * Mirrors ecommerce-storefront-livewire's `components/account-shell`
 * (`ec-account`): from 1024px a sidebar (Avatar, name and email, the
 * account Menu, a Divider and a ghost "Sign out") beside the content; below
 * 1024px the sidebar hides, a bar says who is signed in with a small "Sign
 * out", and the same entries show as a row of tabs. Both navigations are
 * `<nav aria-label="Account">`; only one shows at a time. The current page
 * carries `aria-current="page"`. With a `title` the content starts with a
 * PageHeader holding the page's one h1; without one the content brings its
 * own.
 *
 * The entries are plain links (full page loads), as in Livewire. "Sign out"
 * is a real form post to the host's sign-out route with the root view's
 * CSRF token, since the host's response is usually not an Inertia page.
 *
 * @since 1.0.0
 */

import { __, type StorefrontAccountShell } from '@artisanpack-ui/ecommerce-storefront-core';
import { Avatar, Button, Divider, Menu, MenuItem, PageHeader } from '@artisanpack-ui/react';
import { useSyncExternalStore, type ReactElement, type ReactNode } from 'react';

import { cx } from '../internal/classes';
import { isSameOrigin } from '../internal/sameOrigin';

/**
 * Props for {@link AccountShell}.
 *
 * @since 1.0.0
 */
export interface AccountShellProps {
  /** The `shell` prop every account page carries. */
  shell: StorefrontAccountShell;
  /** The page's h1, drawn in a PageHeader; leave it out when the content brings its own. */
  title?: string | null;
  children?: ReactNode;
  className?: string;
}

/** The CSRF token never changes while the page is open. */
const noSubscription = (): (() => void) => () => undefined;

/**
 * The root view's CSRF token, once the page is in a browser (none while
 * rendering on the server, so the markup hydrates the same).
 *
 * @param url - Where the form posts; the token only goes to this site.
 * @returns The token, or null.
 */
function useCsrfToken(url: string | null): string | null {
  return useSyncExternalStore(
    noSubscription,
    () =>
      null !== url && isSameOrigin(url)
        ? (document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? null)
        : null,
    () => null,
  );
}

/**
 * A "Sign out" form.
 *
 * @param props - Where it posts, the token, its class, its data attribute and its button size.
 * @returns The form.
 */
function SignOutForm({
  url,
  token,
  className,
  dataAttribute,
  size,
}: {
  url: string;
  token: string | null;
  className: string;
  dataAttribute: string;
  size?: 'sm';
}): ReactElement {
  return (
    <form method="POST" action={url} className={className} {...{ [dataAttribute]: '' }}>
      {null !== token ? <input type="hidden" name="_token" value={token} /> : null}
      <Button
        type="submit"
        variant="ghost"
        color="neutral"
        leadingIcon="log-out"
        {...(undefined !== size ? { size } : {})}
      >
        {__('Sign out')}
      </Button>
    </form>
  );
}

/**
 * The account frame.
 *
 * @since 1.0.0
 *
 * @param props - The shell, the optional title and the page's content.
 * @returns The frame.
 */
export function AccountShell({
  shell,
  title = null,
  children,
  className,
}: AccountShellProps): ReactElement {
  const { shopper, entries, signOutUrl } = shell;
  const token = useCsrfToken(signOutUrl);

  return (
    <div className={cx('ec-account', className)} data-account-shell="">
      <div className="ec-account__sidebar" data-account-sidebar="">
        {null !== shopper ? (
          <div className="ec-account__identity" data-account-identity="">
            {/* Decorative: the name is written beside it. */}
            <Avatar initials={shopper.initials} color="primary" />
            <div className="ec-account__who">
              <p className="ec-account__name">{shopper.name}</p>
              {'' !== shopper.email && shopper.email !== shopper.name ? (
                <p className="ec-account__email">{shopper.email}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        <Menu label={__('Account')} collapsible={false} data-account-nav="">
          {entries.map((entry) => (
            <MenuItem
              key={entry.key}
              href={entry.url}
              icon={entry.icon ?? undefined}
              current={entry.active}
              data-account-nav-entry={entry.key}
            >
              {entry.label}
            </MenuItem>
          ))}
        </Menu>

        {null !== signOutUrl ? (
          <>
            <Divider decorative />

            <SignOutForm
              url={signOutUrl}
              token={token}
              className="ec-account__signout"
              dataAttribute="data-account-sign-out"
            />
          </>
        ) : null}
      </div>

      {/* Below 1024px the sidebar hides, so who's signed in and "Sign out" show here. */}
      {null !== shopper || null !== signOutUrl ? (
        <div className="ec-account__bar" data-account-bar="">
          {null !== shopper ? (
            <p className="ec-account__bar-who" data-account-bar-identity="">
              {__('Signed in as :name', { name: shopper.name })}
            </p>
          ) : null}

          {null !== signOutUrl ? (
            <SignOutForm
              url={signOutUrl}
              token={token}
              className="ec-account__bar-signout"
              dataAttribute="data-account-bar-sign-out"
              size="sm"
            />
          ) : null}
        </div>
      ) : null}

      <nav aria-label={__('Account')} className="ec-account__tabs" data-account-tabs="">
        <ul>
          {entries.map((entry) => (
            <li key={entry.key}>
              <a
                href={entry.url}
                className="ec-account__tab"
                aria-current={entry.active ? 'page' : undefined}
                data-account-tab={entry.key}
              >
                {entry.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="ec-account__content">
        {null !== title && '' !== title ? (
          <PageHeader title={title} level={1} className="ec-account__title" />
        ) : null}

        {children}
      </div>
    </div>
  );
}
