import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { address } from '../../fixtures';
import { Address } from '../../src';

describe('Address', () => {
  it('draws the lines and phone', () => {
    const { container } = render(<Address lines={address.lines} phone={address.phone} />);
    const element = container.querySelector('address')!;

    expect(element).toHaveClass('ec-address');
    expect(element.querySelectorAll('.ec-address__line')).toHaveLength(5);
    expect(element.querySelector('.ec-address__phone')).toHaveTextContent(
      'Phone: +44 20 7946 0000',
    );
  });

  it('sits in a titled card with an edit link', () => {
    const { container } = render(
      <Address lines={address.lines} title="Shipping address" editHref="/account/addresses" />,
    );

    expect(container.querySelector('[data-address-card]')).toHaveClass(
      'apui-card',
      'ec-address-card',
    );
    expect(screen.getByRole('heading')).toHaveTextContent('Shipping address');
    expect(screen.getByRole('link', { name: 'Edit: Shipping address' })).toHaveAttribute(
      'href',
      '/account/addresses',
    );
  });

  it('says there is no address', () => {
    const { container } = render(<Address lines={[]} />);

    expect(container.firstElementChild).toHaveAttribute('data-address', 'empty');
    expect(container).toHaveTextContent('No address');
  });
});
