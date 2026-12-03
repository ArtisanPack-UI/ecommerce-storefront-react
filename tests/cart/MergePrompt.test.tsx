import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { cartMerge, sharedProps } from '../../fixtures';
import { MergePrompt } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('MergePrompt', () => {
  it('draws only its wrapper while nothing waits to be merged', () => {
    const { container } = renderWithPage(<MergePrompt />);

    expect(container.querySelector('[data-ecommerce-cart-merge-prompt]')).toBeEmptyDOMElement();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('asks which currency to keep, with the primary choice focused', async () => {
    renderWithPage(<MergePrompt />, {
      props: { ecommerceStorefront: sharedProps({ cartMerge }) },
    });

    const dialog = screen.getByRole('alertdialog', { name: 'Combine your carts?' });

    expect(dialog).toHaveAccessibleDescription(
      'The cart you filled before signing in is in EUR, but the cart saved to your account is in USD.',
    );
    expect(within(dialog).queryByRole('button', { name: /close/i })).toBeNull();
    expect(
      within(dialog)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(["Don't merge", 'Switch to USD', 'Keep EUR']);

    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Keep EUR' })).toHaveFocus(),
    );
  });

  it('posts the choice and ignores Escape', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<MergePrompt />, {
      props: { ecommerceStorefront: sharedProps({ cartMerge }) },
    });

    await userEvent.keyboard('{Escape}');

    expect(screen.getByRole('alertdialog')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Switch to USD' }));

    expect(post).toHaveBeenCalledWith(
      '/shop/cart/merge',
      { resolution: 'switch_to_account_currency' },
      expect.objectContaining({ preserveScroll: true }),
    );
  });
});
