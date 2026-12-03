import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { sharedProps } from '../../fixtures';
import { CurrencySwitcher } from '../../src';
import { renderWithPage } from '../support/render';

describe('CurrencySwitcher', () => {
  it('names the trigger with the current currency', () => {
    const { container } = renderWithPage(<CurrencySwitcher />);

    expect(container.firstElementChild).toHaveAttribute('data-currency-placement', 'header');
    expect(screen.getByRole('button', { name: 'Currency USD' })).toBeInTheDocument();
  });

  it('posts the chosen currency', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<CurrencySwitcher />);

    await userEvent.click(screen.getByRole('button', { name: 'Currency USD' }));
    await userEvent.click(
      within(await screen.findByRole('menu')).getByRole('menuitemradio', { name: /Euro/ }),
    );

    expect(post).toHaveBeenCalledWith(
      '/shop/currency',
      { currency: 'EUR' },
      { preserveScroll: true },
    );
  });

  it('shows the refused choice as an alert', () => {
    renderWithPage(<CurrencySwitcher placement="footer" />, {
      props: { errors: { currency: 'Choose one of the listed currencies.' } },
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Choose one of the listed currencies.');
  });

  it('draws only its wrapper for a single-currency store', () => {
    const { container } = renderWithPage(<CurrencySwitcher />, {
      props: {
        ecommerceStorefront: sharedProps({
          currency: { current: 'USD', show: false, items: [], url: null },
        }),
      },
    });

    expect(container.firstElementChild).toBeEmptyDOMElement();
  });
});
