import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import {
  PRODUCT_URL,
  backInStock,
  bundledForm,
  digitalForm,
  groupedForm,
  money,
  simpleForm,
  variableForm,
} from '../../fixtures';
import {
  BundledForm,
  DigitalForm,
  GroupedForm,
  PURCHASE_RELOAD,
  PURCHASE_SUCCESS_RELOAD,
  VARIANT_RELOAD,
  PurchaseFormContext,
  SimpleForm,
  VariableForm,
  getRegistries,
  groupedSummary,
  linePrice,
  registerProductBuiltIns,
  type PurchaseFormContextValue,
} from '../../src';
import { renderWithPage } from '../support/render';

const context: PurchaseFormContextValue = {
  productName: 'Linen shirt',
  productUrl: PRODUCT_URL,
  variantId: null,
  announcement: null,
  notifySubscribed: false,
};

function renderForm(
  ui: ReactElement,
  errors: Record<string, string> = {},
  value: Partial<PurchaseFormContextValue> = {},
) {
  return renderWithPage(
    <PurchaseFormContext.Provider value={{ ...context, ...value }}>
      {ui}
    </PurchaseFormContext.Provider>,
    { props: { errors: { purchase: errors } } },
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('SimpleForm and the add-to-cart row', () => {
  it('draws the quantity and the button with the line price', async () => {
    renderForm(<SimpleForm {...simpleForm()} />);

    const button = screen.getByRole('button', { name: /Add to cart/ });

    expect(button).toHaveTextContent('Add to cart · $48.00');
    expect(screen.getByRole('spinbutton', { name: 'Quantity' })).toHaveValue(1);

    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));

    expect(button).toHaveTextContent('$96.00');
  });

  it('posts the quantity in the purchase error bag, reloading the cart props', async () => {
    const post = vi.spyOn(router, 'post');
    renderForm(<SimpleForm {...simpleForm()} />);

    await userEvent.click(screen.getByRole('button', { name: /Add to cart/ }));

    expect(post).toHaveBeenCalledWith(
      '/shop/products/linen-shirt/cart',
      { quantity: 1 },
      expect.objectContaining({
        errorBag: 'purchase',
        only: PURCHASE_RELOAD,
        preserveScroll: true,
      }),
    );
    expect(PURCHASE_RELOAD).toEqual(
      expect.arrayContaining(['ecommerceStorefront', 'ecommerceStorefrontCart']),
    );
  });

  // A failed add redirects back with the reloaded props: a freshly presented
  // form would replace what the shopper chose, so the form reloads only
  // after an add that worked.
  it('reloads the form only after an add that worked', async () => {
    const post = vi.spyOn(router, 'post');
    const reload = vi.spyOn(router, 'reload');
    renderForm(<SimpleForm {...simpleForm()} />);

    await userEvent.click(screen.getByRole('button', { name: /Add to cart/ }));

    expect(PURCHASE_RELOAD).not.toContain('form');
    expect(reload).not.toHaveBeenCalled();

    const options = post.mock.calls[0]![2] as { onSuccess: () => void };

    act(() => options.onSuccess());

    expect(reload).toHaveBeenCalledWith({ only: PURCHASE_SUCCESS_RELOAD });
  });

  it('disables the button and says why when it cannot add', () => {
    renderForm(<SimpleForm {...simpleForm({ canAdd: false, blockedReason: 'Sold out' })} />);

    const button = screen.getByRole('button', { name: /Add to cart/ });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-describedby', 'ec-product-7-blocked');
    expect(screen.getByText('Sold out')).toHaveAttribute('id', 'ec-product-7-blocked');
    expect(button).not.toHaveTextContent('$');
  });

  it('shows a quantity error and announces why nothing was added', () => {
    renderForm(<SimpleForm {...simpleForm()} />, { quantity: 'Add at least 1.' });

    expect(screen.getAllByText('Add at least 1.').length).toBeGreaterThan(0);
    expect(screen.getByRole('alert')).toHaveTextContent('Not added to your cart: Add at least 1.');
  });

  it('announces the last add in a polite live region', () => {
    const { container } = renderForm(
      <SimpleForm {...simpleForm()} />,
      {},
      {
        announcement: 'Added to your cart.',
      },
    );

    const status = container.querySelector('[data-cart-announcement]');

    expect(status).toHaveAttribute('role', 'status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent('Added to your cart.');
  });

  it('draws the buttons satellites register beside "Add to cart"', () => {
    registerProductBuiltIns();
    getRegistries().addToCartActions.register(
      'wishlist',
      ({ productId }: { productId: number }) => <button type="button">Save {productId}</button>,
    );

    renderForm(<SimpleForm {...simpleForm({ actions: ['wishlist', 'missing'] })} />);

    expect(screen.getByRole('button', { name: 'Save 7' })).toBeInTheDocument();
  });

  it('offers "Notify me" in place of the row on a sold-out product', async () => {
    const post = vi.spyOn(router, 'post');
    renderForm(<SimpleForm {...simpleForm({ canAdd: false, backInStock })} />);

    expect(screen.queryByRole('button', { name: /Add to cart/ })).toBeNull();

    await userEvent.type(screen.getByRole('textbox', { name: 'Email address' }), 'a@b.co');
    await userEvent.click(screen.getByRole('button', { name: 'Notify me' }));

    expect(post).toHaveBeenCalledWith(
      backInStock.url,
      { email: 'a@b.co', variant_id: null },
      expect.objectContaining({ errorBag: 'purchase' }),
    );
  });

  it('says the signup worked, and announces a failed one', () => {
    const { unmount } = renderForm(
      <SimpleForm {...simpleForm({ backInStock })} />,
      {},
      {
        notifySubscribed: true,
      },
    );

    expect(screen.getByText("We'll email you when it's back.")).toBeInTheDocument();
    unmount();

    renderForm(<SimpleForm {...simpleForm({ backInStock })} />, {
      email: 'Enter your email address.',
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Not signed up: Enter your email address.');
  });

  it('locks the signed-in email', () => {
    renderForm(
      <SimpleForm
        {...simpleForm({
          backInStock: { ...backInStock, email: 'me@shop.test', emailLocked: true },
        })}
      />,
    );

    expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveAttribute('readonly');
  });

  it('formats a line price only with a price and a quantity', () => {
    expect(linePrice(money(450), 3, 'en')).toBe('$13.50');
    expect(linePrice(null, 3, 'en')).toBeNull();
    expect(linePrice(money(450), null, 'en')).toBeNull();
  });
});

describe('VariableForm', () => {
  it('draws a swatch group and a select, with the blocked reason', () => {
    renderForm(<VariableForm {...variableForm()} />);

    expect(screen.getByRole('group', { name: /Color/ })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Blue/ })).toBeChecked();
    expect(screen.getByRole('combobox', { name: /Size/ })).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'Large (Not available with your other choices)' }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: /Add to cart/ })).toBeDisabled();
  });

  it('redraws on a choice and follows the new variant with ?variant=', async () => {
    const redrawn = variableForm({
      selected: { '1': 11, '2': 21 },
      variantId: 101,
      canAdd: true,
      blockedReason: null,
      selectionNotice: 'Size set to Small.',
    });
    const fetch = vi.fn(
      async (_url: string, _init?: RequestInit) =>
        new Response(JSON.stringify({ component: 'variable', props: redrawn })),
    );
    vi.stubGlobal('fetch', fetch);
    const get = vi.spyOn(router, 'get');

    renderForm(<VariableForm {...variableForm()} />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Size/ }), '21');

    await waitFor(() => expect(screen.getByRole('button', { name: /Add to cart/ })).toBeEnabled());
    expect(JSON.parse(String(fetch.mock.calls[0]![1]!.body))).toEqual({
      selected: { '1': 11, '2': 21 },
      changed: 2,
    });
    expect(screen.getByText('Size set to Small.')).toHaveAttribute('role', 'status');
    expect(get).toHaveBeenCalledWith(
      PRODUCT_URL,
      { variant: 101 },
      expect.objectContaining({ preserveState: true, replace: true }),
    );
  });

  it("doesn't bring back a stepper it was given without when it redraws", async () => {
    const redrawn = variableForm({
      selected: { '1': 11, '2': 21 },
      variantId: 101,
      canAdd: true,
      blockedReason: null,
      showQuantity: true,
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ component: 'variable', props: redrawn }))),
    );

    renderForm(<VariableForm {...variableForm({ showQuantity: false })} />);
    expect(screen.queryByLabelText('Quantity')).toBeNull();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Size/ }), '21');

    await waitFor(() => expect(screen.getByRole('button', { name: /Add to cart/ })).toBeEnabled());
    expect(screen.queryByLabelText('Quantity')).toBeNull();
  });

  // The page presents the form from `?variant=` alone: reloading it after a
  // choice that leaves no full variant would empty the selection.
  it('keeps its redraw when a choice leaves no full variant', async () => {
    const redrawn = variableForm({
      selected: { '1': 12 },
      variantId: null,
      selectionNotice: 'Choose another size.',
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ component: 'variable', props: redrawn }))),
    );
    const get = vi.spyOn(router, 'get');

    renderForm(<VariableForm {...variableForm()} />, {}, { variantId: 101 });
    await userEvent.click(screen.getByRole('radio', { name: /Green/ }));

    expect(await screen.findByText('Choose another size.')).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith(
      PRODUCT_URL,
      {},
      expect.objectContaining({ only: VARIANT_RELOAD }),
    );
    expect(VARIANT_RELOAD).not.toContain('form');
  });

  it('builds a second quick choice on the first and draws only the latest answer', async () => {
    const answers: Array<(response: Response) => void> = [];
    const fetch = vi.fn(
      (_url: string, _init?: RequestInit) =>
        new Promise<Response>((resolve) => {
          answers.push(resolve);
        }),
    );
    vi.stubGlobal('fetch', fetch);
    const respond = (index: number, notice: string) =>
      answers[index]!(
        new Response(
          JSON.stringify({
            component: 'variable',
            props: variableForm({ selectionNotice: notice }),
          }),
        ),
      );

    renderForm(<VariableForm {...variableForm()} />);
    await userEvent.click(screen.getByRole('radio', { name: /Green/ }));
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Size/ }), '21');

    expect(JSON.parse(String(fetch.mock.calls[1]![1]!.body)).selected).toEqual({
      '1': 12,
      '2': 21,
    });
    expect(fetch.mock.calls[0]![1]!.signal?.aborted).toBe(true);

    respond(1, 'Latest answer');
    expect(await screen.findByText('Latest answer')).toBeInTheDocument();

    respond(0, 'Stale answer');
    await act(async () => undefined);
    expect(screen.queryByText('Stale answer')).toBeNull();
  });

  it('posts the selection and the variant', async () => {
    const post = vi.spyOn(router, 'post');
    renderForm(
      <VariableForm
        {...variableForm({ canAdd: true, variantId: 101, selected: { '1': 11, '2': 21 } })}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: /Add to cart/ }));

    expect(post).toHaveBeenCalledWith(
      '/shop/products/linen-shirt/cart',
      { quantity: 1, selected: { '1': 11, '2': 21 }, variant_id: 101 },
      expect.anything(),
    );
  });

  it('shows the variant error and the group errors', () => {
    renderForm(<VariableForm {...variableForm()} />, {
      variant: 'That combination is sold out.',
      'selected.2': 'Choose a size.',
    });

    expect(screen.getByText('That combination is sold out.')).toHaveAttribute(
      'id',
      'ec-product-7-variant-error',
    );
    expect(screen.getAllByText('Choose a size.').length).toBeGreaterThan(0);
  });
});

describe('GroupedForm', () => {
  it('says when nothing in the group is available', () => {
    renderForm(<GroupedForm {...groupedForm({ rows: [] })} />);

    expect(
      screen.getByText('None of the products in this group are available right now.'),
    ).toBeInTheDocument();
  });

  it('draws a row per product with a quantity box for the buyable ones', () => {
    renderForm(<GroupedForm {...groupedForm()} />);

    const table = screen.getByRole('table', { name: 'Products in this group' });

    expect(
      within(table).getByRole('spinbutton', { name: 'Quantity of Enamel mug' }),
    ).toBeInTheDocument();
    expect(
      within(table).queryByRole('spinbutton', { name: 'Quantity of Picnic blanket' }),
    ).toBeNull();
    expect(within(table).getByText("Picnic blanket can't be added right now.")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add selected to cart' })).toBeInTheDocument();
  });

  it('counts the chosen items and posts their quantities', async () => {
    const post = vi.spyOn(router, 'post');
    const { container } = renderForm(<GroupedForm {...groupedForm()} />);

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantity of Enamel mug' }), {
      target: { value: '2' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantity of Linen napkins' }), {
      target: { value: '1' },
    });

    expect(container.querySelector('[data-grouped-summary]')).toHaveTextContent('3 items');
    expect(container.querySelector('[data-grouped-total]')).toHaveTextContent('$30.00');

    await userEvent.click(screen.getByRole('button', { name: 'Add selected to cart' }));

    expect(post).toHaveBeenCalledWith(
      '/shop/products/linen-shirt/cart',
      { quantities: { '31': 2, '32': 1 } },
      expect.anything(),
    );
  });

  it('drops the total when a chosen row has no unit price', () => {
    const rows = groupedForm().rows.map((row) => ({ ...row, unitPrice: null }));

    expect(groupedSummary(rows, { '31': 1 }, 'en')).toEqual({ count: 1, total: null });
  });

  it('shows the quantities error', () => {
    renderForm(<GroupedForm {...groupedForm()} />, { quantities: 'Choose at least one product.' });

    expect(screen.getByText('Choose at least one product.')).toHaveAttribute(
      'id',
      'ec-product-7-quantities-error',
    );
  });
});

describe('BundledForm', () => {
  it('lists the set, multiplies the total and saving by the quantity', async () => {
    const { container } = renderForm(<BundledForm {...bundledForm()} />);

    expect(screen.getByRole('checkbox', { name: '2 × Enamel mug' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Linen napkins' })).toBeDisabled();
    expect(container.querySelector('[data-bundle-total]')).toHaveTextContent('$25.00');

    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));

    expect(container.querySelector('[data-bundle-total]')).toHaveTextContent('$50.00');
    expect(screen.getByText('You save $30.00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add set to cart' })).not.toHaveTextContent('$');
  });
});

describe('DigitalForm', () => {
  it('asks for a license and posts it', async () => {
    const post = vi.spyOn(router, 'post');
    renderForm(<DigitalForm {...digitalForm()} />);

    expect(screen.getByText('Instant download after checkout')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('radio', { name: 'Commercial' }));
    await userEvent.click(screen.getByRole('button', { name: /Add to cart/ }));

    expect(post).toHaveBeenCalledWith(
      '/shop/products/linen-shirt/cart',
      { quantity: 1, license_type: 'commercial' },
      expect.anything(),
    );
  });

  it('posts no license without license types, and shows the license error', async () => {
    const post = vi.spyOn(router, 'post');
    const { unmount } = renderForm(<DigitalForm {...digitalForm({ licenseTypes: [] })} />);

    await userEvent.click(screen.getByRole('button', { name: /Add to cart/ }));
    expect(post).toHaveBeenCalledWith(expect.any(String), { quantity: 1 }, expect.anything());
    unmount();

    renderForm(<DigitalForm {...digitalForm()} />, { license_type: 'Choose a license.' });
    expect(screen.getAllByText('Choose a license.').length).toBeGreaterThan(0);
  });
});

describe('processing', () => {
  it('disables the button while the add is running', async () => {
    let start: (() => void) | undefined;
    vi.spyOn(router, 'post').mockImplementation((...args: unknown[]) => {
      start = (args[2] as { onStart: () => void }).onStart;
    });
    renderForm(<SimpleForm {...simpleForm()} />);

    await userEvent.click(screen.getByRole('button', { name: /Add to cart/ }));
    act(() => start?.());

    expect(screen.getByRole('button', { name: /Add to cart/ })).toBeDisabled();
  });
});
