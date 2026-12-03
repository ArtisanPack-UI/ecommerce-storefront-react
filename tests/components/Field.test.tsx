import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Field } from '../../src';

describe('Field', () => {
  it('wraps an input with its field key', () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Field
        id="contact.email"
        name="email"
        label="Email"
        hint="For your receipt"
        value=""
        onValueChange={onValueChange}
      />,
    );
    const wrapper = container.querySelector('.ec-field')!;

    expect(wrapper).toHaveAttribute('data-ec-field', 'contact.email');
    expect(wrapper).toHaveAttribute('data-field-key', 'email');
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('For your receipt');
  });

  it('reports typing', async () => {
    const onValueChange = vi.fn();
    render(<Field id="city" label="City" value="" onValueChange={onValueChange} />);

    await userEvent.type(screen.getByLabelText('City'), 'L');

    expect(onValueChange).toHaveBeenLastCalledWith('L');
  });

  it('marks an optional field and shows its error', () => {
    render(
      <Field id="company" label="Company" optional error="Too long" errorKey="shipping.company" />,
    );

    expect(screen.getByText('(optional)')).toHaveClass('ec-field__optional');
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Too long')).toBeInTheDocument();
  });

  it('draws a select with its options', async () => {
    const onValueChange = vi.fn();
    render(
      <Field
        id="country"
        control="select"
        label="Country"
        placeholder="Select a country"
        options={[
          { value: 'US', label: 'United States' },
          { value: 'XX', label: 'Closed', disabled: true },
        ]}
        value=""
        onValueChange={onValueChange}
      />,
    );

    await userEvent.selectOptions(screen.getByLabelText('Country'), 'US');

    expect(onValueChange).toHaveBeenCalledWith('US');
    expect(screen.getByRole('option', { name: 'Closed' })).toBeDisabled();
  });

  it('draws a textarea, a password and a required checkbox', async () => {
    const onCheckedChange = vi.fn();
    const { container } = render(
      <>
        <Field id="notes" control="textarea" label="Notes" maxLength={200} />
        <Field id="password" control="password" label="Password" autoComplete="new-password" />
        <Field
          id="terms"
          control="checkbox"
          label="I agree"
          required
          checked={false}
          onCheckedChange={onCheckedChange}
        />
      </>,
    );

    expect(container.querySelector('textarea')).not.toBeNull();
    expect(container.querySelector('input[type="password"]')).toHaveAttribute(
      'autocomplete',
      'new-password',
    );
    expect(container.querySelector('[data-part="required"]')).toHaveTextContent('*');

    await userEvent.click(screen.getByRole('checkbox'));

    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
