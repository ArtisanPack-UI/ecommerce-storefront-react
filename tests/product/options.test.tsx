import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { optionsForm } from '../../fixtures';
import { OptionsForm, optionValue, withOptionValue } from '../../src';
import { renderWithPage } from '../support/render';

function renderOptions(props = optionsForm(), errors: Record<string, string> = {}) {
  return renderWithPage(<OptionsForm {...props} />, { props: { errors: { purchase: errors } } });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('OptionsForm', () => {
  it('draws a field per option, the info row and the quote', () => {
    const { container } = renderOptions();

    expect(screen.getByRole('textbox', { name: 'Engraving' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /Gift wrap/ })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Paper · +$3.00' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Matte/ })).toBeChecked();
    expect(screen.getByRole('group', { name: /Thread/ })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Rush order' })).not.toBeChecked();
    expect(screen.getByText('2 × Mug')).toBeInTheDocument();
    expect(container.querySelector('[data-quoted-price-value]')).toHaveTextContent(
      '$48.00 including options',
    );
  });

  it('counts characters and stops at the limit', async () => {
    renderOptions();

    const input = screen.getByRole('textbox', { name: 'Engraving' });

    fireEvent.change(input, { target: { value: 'Happy birthday Sam' } });

    expect(input).toHaveValue('Happy birthd');
    expect(screen.getByText('12 of 12 characters')).toHaveAttribute(
      'id',
      'ec-option-engraving-count',
    );
    expect(input.getAttribute('aria-describedby')).toContain('ec-option-engraving-count');
  });

  it('redraws a reactive form on a change and shows the new quote', async () => {
    const redrawn = optionsForm({
      quotedPrice: '$51.00',
      values: { wrap: 'paper', finish: 'matte' },
    });
    const fetch = vi.fn(
      async (_url: string, _init?: RequestInit) =>
        new Response(JSON.stringify({ component: 'options', props: redrawn })),
    );
    vi.stubGlobal('fetch', fetch);
    const { container } = renderOptions();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Gift wrap/ }), 'paper');

    await waitFor(() =>
      expect(container.querySelector('[data-quoted-price-value]')).toHaveTextContent('$51.00'),
    );
    expect(fetch.mock.calls[0]![0]).toBe('/shop/products/linen-shirt/options');
    expect(JSON.parse(String(fetch.mock.calls[0]![1]!.body)).options.wrap).toBe('paper');
  });

  it("doesn't bring back a stepper it was given without when it redraws", async () => {
    const redrawn = optionsForm({ quotedPrice: '$51.00', showQuantity: true });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ component: 'options', props: redrawn }))),
    );
    const { container } = renderOptions(optionsForm({ showQuantity: false }));

    expect(screen.queryByLabelText('Quantity')).toBeNull();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Gift wrap/ }), 'paper');

    await waitFor(() =>
      expect(container.querySelector('[data-quoted-price-value]')).toHaveTextContent('$51.00'),
    );
    expect(screen.queryByLabelText('Quantity')).toBeNull();
  });

  it('keeps text typed while a redraw was on its way', async () => {
    let answer: (response: Response) => void = () => undefined;
    const fetch = vi.fn(
      (_url: string, _init?: RequestInit) =>
        new Promise<Response>((resolve) => {
          answer = resolve;
        }),
    );
    vi.stubGlobal('fetch', fetch);
    const { container } = renderOptions();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Gift wrap/ }), 'paper');
    await userEvent.type(screen.getByRole('textbox', { name: /Engraving/ }), 'For Sam');

    answer(
      new Response(
        JSON.stringify({
          component: 'options',
          props: optionsForm({ quotedPrice: '$51.00', values: { engraving: '', wrap: 'paper' } }),
        }),
      ),
    );

    await waitFor(() =>
      expect(container.querySelector('[data-quoted-price-value]')).toHaveTextContent('$51.00'),
    );
    expect(screen.getByRole('textbox', { name: /Engraving/ })).toHaveValue('For Sam');
  });

  it('does not redraw a form that is not reactive', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    renderOptions(optionsForm({ reactive: false }));

    await userEvent.click(screen.getByRole('radio', { name: /Gloss/ }));

    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole('radio', { name: /Gloss/ })).toBeChecked();
  });

  it('posts the options and the quantity', async () => {
    const post = vi.spyOn(router, 'post');
    renderOptions(optionsForm({ reactive: false }));

    await userEvent.click(screen.getByRole('checkbox', { name: 'Rush order' }));
    await userEvent.click(screen.getByRole('button', { name: /Add to cart/ }));

    expect(post).toHaveBeenCalledWith(
      '/shop/products/linen-shirt/cart',
      {
        quantity: 1,
        options: { engraving: '', wrap: 'none', finish: 'matte', thread: null, rush: true },
      },
      expect.objectContaining({ errorBag: 'purchase' }),
    );
  });

  it('hides the shared quantity when each quantity field adds its own line', () => {
    renderOptions(optionsForm({ separately: true }));

    expect(screen.queryByRole('spinbutton', { name: 'Quantity' })).toBeNull();
  });

  it('shows field errors and the form error', () => {
    renderOptions(optionsForm(), {
      'options.engraving': 'Keep it short.',
      options: 'These options are not available.',
    });

    expect(screen.getAllByText('Keep it short.').length).toBeGreaterThan(0);
    expect(screen.getByText('These options are not available.')).toHaveAttribute(
      'id',
      'ec-product-7-options-error',
    );
  });

  it('reads and writes dot-notation names', () => {
    expect(optionValue({ 'a.b': 1 }, 'a.b')).toBe(1);
    expect(optionValue({ a: { b: 2 } }, 'a.b')).toBe(2);
    expect(optionValue({ a: 1 }, 'a.b')).toBeUndefined();
    expect(withOptionValue({ a: { c: 1 } }, 'a.b', 2)).toEqual({ a: { c: 1, b: 2 } });
  });
});
