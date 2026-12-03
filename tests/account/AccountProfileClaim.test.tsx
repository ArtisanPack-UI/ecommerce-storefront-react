import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { claimProps, profileProps } from '../../fixtures';
import { AccountClaim, AccountProfile } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AccountProfile', () => {
  it('saves all four profile fields', async () => {
    const patch = vi.spyOn(router, 'patch');
    renderWithPage(<AccountProfile {...profileProps()} />);

    const details = screen.getByRole('region', { name: 'Your details' });

    expect(within(details).getByLabelText(/First name/)).toHaveValue('Ada');
    expect(within(details).getByLabelText(/Phone/)).toHaveAccessibleName(/\(optional\)/);

    await userEvent.type(within(details).getByLabelText(/Phone/), '503 555 0100');
    await userEvent.click(within(details).getByRole('checkbox', { name: /news and offers/ }));
    await userEvent.click(within(details).getByRole('button', { name: 'Save details' }));

    expect(patch).toHaveBeenCalledWith(
      'https://shop.test/account/profile',
      { first_name: 'Ada', last_name: 'Lovelace', phone: '503 555 0100', accepts_marketing: true },
      expect.objectContaining({ preserveScroll: true }),
    );
  });

  it('links to the host email and password screens', () => {
    renderWithPage(<AccountProfile {...profileProps()} />);

    const signIn = screen.getByRole('region', { name: 'Email and password' });

    expect(signIn).toHaveTextContent('You sign in with ada@example.com.');
    expect(within(signIn).getByRole('link', { name: 'Change your email' })).toBeInTheDocument();
    expect(within(signIn).getByRole('link', { name: 'Change your password' })).toBeInTheDocument();
  });

  it('locks the always-sent category and waits for consent before news and offers', async () => {
    const patch = vi.spyOn(router, 'patch');
    renderWithPage(<AccountProfile {...profileProps()} />);

    const notifications = screen.getByRole('region', { name: 'Notifications' });
    const locked = within(notifications).getByRole('switch', { name: /Orders and account/ });
    const marketing = within(notifications).getByRole('switch', { name: /News and offers/ });
    const reviews = within(notifications).getByRole('switch', { name: /Review reminders/ });

    expect(locked).toBeChecked();
    expect(locked).toBeDisabled();
    expect(marketing).toBeDisabled();
    expect(marketing).toHaveAccessibleDescription(
      'Agree to news and offers in your details above first.',
    );
    expect(reviews).toBeChecked();

    await userEvent.click(reviews);
    await userEvent.click(
      within(notifications).getByRole('button', { name: 'Save notification preferences' }),
    );

    expect(patch).toHaveBeenCalledWith(
      'https://shop.test/account/profile/preferences',
      { preferences: { mail: { orders: true, marketing: false, reviews: false } } },
      expect.anything(),
    );
  });

  it('lets a consenting shopper switch news and offers', () => {
    renderWithPage(<AccountProfile {...profileProps({ consented: true })} />);

    expect(screen.getByRole('switch', { name: /News and offers/ })).toBeEnabled();
  });

  it('shows the save errors on their fields', () => {
    renderWithPage(<AccountProfile {...profileProps()} />, {
      props: { errors: { phone: 'Use only numbers, spaces, and + ( ) - .' } },
    });

    expect(document.querySelector('[data-error-summary]')).toHaveTextContent(
      'Fix 1 thing to continue',
    );
    expect(screen.getByLabelText(/Phone/)).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('AccountClaim', () => {
  it('posts the order number and postcode', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<AccountClaim {...claimProps()} />);

    await userEvent.type(screen.getByLabelText(/Order number/), 'NW-900');
    await userEvent.type(screen.getByLabelText(/Shipping postcode/), '97201');
    await userEvent.click(screen.getByRole('button', { name: 'Claim orders' }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/account/claim',
      { order_number: 'NW-900', postal_code: '97201' },
      expect.objectContaining({ preserveScroll: true }),
    );
  });

  it('says which order joined the account', () => {
    renderWithPage(<AccountClaim {...claimProps({ claimed: { count: 1, number: 'NW-900' } })} />);

    const success = document.querySelector('[data-account-claim-success]') as HTMLElement;

    expect(success.closest('[aria-live="polite"]')).not.toBeNull();
    expect(success).toHaveTextContent('Order NW-900 is now in your account');
    expect(success).toHaveTextContent("You'll find it in your order history.");
    expect(within(success).getByRole('link', { name: 'View orders' })).toBeInTheDocument();
  });

  it('counts several claimed orders', () => {
    renderWithPage(<AccountClaim {...claimProps({ claimed: { count: 3, number: 'NW-900' } })} />);

    expect(document.querySelector('[data-account-claim-success]')).toHaveTextContent(
      '3 orders are now in your account',
    );
  });

  it('announces a failed claim', () => {
    renderWithPage(
      <AccountClaim
        {...claimProps({
          failure:
            "We couldn't find a guest order with that order number and postcode under your email address.",
        })}
      />,
    );

    const failure = document.querySelector('[data-account-claim-failure]') as HTMLElement;

    expect(failure.closest('[aria-live="assertive"]')).not.toBeNull();
    expect(failure).toHaveTextContent("We couldn't find a guest order");
  });
});
