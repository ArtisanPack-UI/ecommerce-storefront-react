import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { addressesProps } from '../../fixtures';
import { AccountAddresses } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AccountAddresses', () => {
  it('lists the addresses with their defaults and actions', () => {
    renderWithPage(<AccountAddresses {...addressesProps()} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Saved addresses');

    const list = screen.getByRole('list', { name: 'Saved addresses' });
    const [home, work] = within(list).getAllByRole('listitem') as [HTMLElement, HTMLElement];

    expect(within(home).getByRole('heading', { level: 2 })).toHaveTextContent('Home');
    expect(home.querySelector('[data-account-address-default="shipping"]')).toBeInTheDocument();
    expect(home.querySelector('[data-account-address-default="billing"]')).toBeInTheDocument();
    expect(within(home).queryByRole('button', { name: /Use for/ })).toBeNull();
    expect(
      within(home).getByRole('button', { name: 'Edit: Home, 12 Analytical Way, Portland' }),
    ).toBeInTheDocument();

    expect(work.querySelector('[data-account-address-default]')).toBeNull();
    expect(
      within(work).getByRole('button', {
        name: 'Use for shipping: Work, 400 Difference Engine Rd, Seattle',
      }),
    ).toBeInTheDocument();
    expect(within(work).getByRole('button', { name: /^Use for billing/ })).toBeInTheDocument();
  });

  it('makes an address the default', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<AccountAddresses {...addressesProps()} />);

    await userEvent.click(screen.getByRole('button', { name: /^Use for billing/ }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/account/addresses/2/default',
      { type: 'billing' },
      expect.objectContaining({ preserveScroll: true }),
    );
  });

  it('adds an address in a dialog', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<AccountAddresses {...addressesProps()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add an address' }));

    const dialog = await screen.findByRole('dialog', { name: 'Add an address' });

    await userEvent.type(within(dialog).getByLabelText(/^Label/), 'Cabin');
    await userEvent.type(within(dialog).getByLabelText(/^City/), 'Bend');
    await userEvent.click(
      within(dialog).getByRole('checkbox', { name: 'Make this my default shipping address' }),
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save address' }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/account/addresses',
      expect.objectContaining({ label: 'Cabin', city: 'Bend', is_default_shipping: true }),
      expect.objectContaining({ preserveScroll: true }),
    );
  });

  it('edits an address with its saved values', async () => {
    const patch = vi.spyOn(router, 'patch');
    renderWithPage(<AccountAddresses {...addressesProps()} />);

    await userEvent.click(screen.getByRole('button', { name: /^Edit: Home/ }));

    const dialog = await screen.findByRole('dialog', { name: 'Edit address' });

    expect(within(dialog).getByLabelText(/^Label/)).toHaveValue('Home');
    expect(dialog.querySelector('[data-account-address-is-default="shipping"]')).toHaveTextContent(
      'This is your default shipping address.',
    );

    await userEvent.click(within(dialog).getByRole('button', { name: 'Save address' }));

    expect(patch).toHaveBeenCalledWith(
      'https://shop.test/account/addresses/1',
      expect.objectContaining({ label: 'Home', city: 'Portland' }),
      expect.anything(),
    );
  });

  it('shows the errors of a failed save in the dialog, keyed by field', async () => {
    const post = vi.spyOn(router, 'post');
    const { rerenderWithPage } = renderWithPage(<AccountAddresses {...addressesProps()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add an address' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save address' }));

    expect(post).toHaveBeenCalled();

    rerenderWithPage(<AccountAddresses {...addressesProps()} />, {
      props: { errors: { city: 'Enter a city.', label: 'Keep this under 50 characters.' } },
    });

    const dialog = screen.getByRole('dialog', { name: 'Add an address' });

    expect(dialog.querySelector('[data-error-summary]')).toHaveTextContent(
      'Fix 2 things to continue',
    );
    expect(within(dialog).getByLabelText(/^City/)).toHaveAttribute('aria-invalid', 'true');
    expect(within(dialog).getByLabelText(/^Label/)).toHaveAttribute('aria-invalid', 'true');
  });

  it('asks before deleting an address', async () => {
    const destroy = vi.spyOn(router, 'delete');
    renderWithPage(<AccountAddresses {...addressesProps()} />);

    await userEvent.click(screen.getByRole('button', { name: /^Delete: Work/ }));

    const dialog = await screen.findByRole('alertdialog', { name: 'Delete this address?' });

    expect(dialog).toHaveTextContent('Orders that used it keep their copy.');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete address' }));

    expect(destroy).toHaveBeenCalledWith(
      'https://shop.test/account/addresses/2',
      expect.objectContaining({ preserveScroll: true }),
    );

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });

  it('invites a first address when there are none', async () => {
    renderWithPage(<AccountAddresses {...addressesProps({ addresses: [] })} />);

    const empty = document.querySelector('[data-account-no-addresses]') as HTMLElement;

    expect(empty).toHaveTextContent('No saved addresses');

    await userEvent.click(within(empty).getByRole('button', { name: 'Add an address' }));

    expect(await screen.findByRole('dialog', { name: 'Add an address' })).toBeInTheDocument();
  });

  it('warns when the addresses failed to load, without the add button', () => {
    renderWithPage(<AccountAddresses {...addressesProps({ addresses: [], failed: true })} />);

    expect(document.querySelector('[data-account-addresses-failed]')).toBeInTheDocument();
    expect(document.querySelector('[data-account-address-add]')).toBeNull();
    expect(document.querySelector('[data-account-no-addresses]')).toBeNull();
  });
});
