import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { accountShell } from '../../fixtures';
import { AccountShell } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  document.head.querySelector('meta[name="csrf-token"]')?.remove();
});

describe('AccountShell', () => {
  it('draws who is signed in, both navigations and the content', () => {
    renderWithPage(
      <AccountShell shell={accountShell('orders.index')}>
        <p>Page content</p>
      </AccountShell>,
    );

    const navs = screen.getAllByRole('navigation', { name: 'Account' });

    expect(navs).toHaveLength(2);

    for (const nav of navs) {
      const links = within(nav).getAllByRole('link');

      expect(links.map((link) => link.textContent)).toEqual([
        'Dashboard',
        'Orders',
        'Addresses',
        'Downloads',
        'Profile',
        'Claim an order',
      ]);
      expect(within(nav).getByRole('link', { name: 'Orders' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(within(nav).getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute(
        'aria-current',
      );
    }

    expect(document.querySelector('[data-account-identity]')).toHaveTextContent(
      'Ada Lovelaceada@example.com',
    );
    expect(document.querySelector('[data-account-bar-identity]')).toHaveTextContent(
      'Signed in as Ada Lovelace',
    );
    expect(screen.getByText('Page content')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
  });

  it('heads the content with the title when given one', () => {
    renderWithPage(<AccountShell shell={accountShell('profile')} title="Profile" />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Profile');
  });

  it('posts "Sign out" to the host with the CSRF token', () => {
    const meta = document.createElement('meta');

    meta.name = 'csrf-token';
    meta.content = 'token-123';
    document.head.append(meta);

    renderWithPage(<AccountShell shell={accountShell('dashboard', { signOutUrl: '/logout' })} />);

    const forms = document.querySelectorAll<HTMLFormElement>(
      '[data-account-sign-out], [data-account-bar-sign-out]',
    );

    expect(forms).toHaveLength(2);

    for (const form of forms) {
      expect(form).toHaveAttribute('method', 'POST');
      expect(form).toHaveAttribute('action', '/logout');
      expect(form.querySelector('input[name="_token"]')).toHaveValue('token-123');
      expect(within(form).getByRole('button', { name: 'Sign out' })).toHaveAttribute(
        'type',
        'submit',
      );
    }
  });

  it('sends no token to another site', () => {
    const meta = document.createElement('meta');

    meta.name = 'csrf-token';
    meta.content = 'token-123';
    document.head.append(meta);

    renderWithPage(
      <AccountShell
        shell={accountShell('dashboard', { signOutUrl: 'https://elsewhere.test/logout' })}
      />,
    );

    expect(document.querySelector('input[name="_token"]')).toBeNull();
  });

  it('leaves out sign out and who is signed in when there is neither', () => {
    renderWithPage(
      <AccountShell shell={accountShell('dashboard', { signOutUrl: null, shopper: null })} />,
    );

    expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
    expect(document.querySelector('[data-account-identity]')).toBeNull();
    expect(document.querySelector('[data-account-bar]')).toBeNull();
  });

  it("doesn't repeat an email the shopper uses as their name", () => {
    renderWithPage(
      <AccountShell
        shell={accountShell('dashboard', {
          shopper: { name: 'ada@example.com', email: 'ada@example.com', initials: 'A' },
        })}
      />,
    );

    expect(document.querySelector('.ec-account__email')).toBeNull();
  });
});
