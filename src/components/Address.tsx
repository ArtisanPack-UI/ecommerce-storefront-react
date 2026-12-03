/**
 * `ec-address`: a postal address, on its own or in a titled card with an
 * "Edit" link.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-address>`. The
 * presenter sends the address already formatted into lines.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Card } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { cx, filled } from '../internal/classes';

/**
 * Props for {@link Address}.
 *
 * @since 1.0.0
 */
export interface AddressProps {
  /** The formatted lines; none draws "No address". */
  lines: string[];
  /** The phone number, or null. */
  phone?: string | null;
  /** A card title, such as "Shipping address". Without one, no card. */
  title?: string | null;
  /** The card's "Edit" link. */
  editHref?: string | null;
  className?: string;
}

function AddressLines({
  lines,
  phone,
  className,
}: {
  lines: string[];
  phone: string | null;
  className?: string;
}): ReactElement {
  if (0 === lines.length) {
    return (
      <p className={cx('ec-address', 'ec-address--empty', className)} data-address="empty">
        {__('No address')}
      </p>
    );
  }

  return (
    <address className={cx('ec-address', className)} data-address="">
      {lines.map((line, index) => (
        <span key={index} className="ec-address__line">
          {line}
        </span>
      ))}
      {null !== phone ? (
        <span className="ec-address__line ec-address__phone">
          <span className="apui-sr-only">{__('Phone:')}</span> {phone}
        </span>
      ) : null}
    </address>
  );
}

/**
 * An address.
 *
 * @since 1.0.0
 *
 * @param props - The lines, phone and card options.
 * @returns The address.
 */
export function Address({
  lines,
  phone = null,
  title = null,
  editHref = null,
  className,
}: AddressProps): ReactElement {
  if (!filled(title)) {
    return <AddressLines lines={lines} phone={phone} className={className} />;
  }

  return (
    <Card
      className={cx('ec-address-card', className)}
      title={title}
      data-address-card=""
      actions={
        filled(editHref) ? (
          <Button variant="link" color="primary" size="sm" href={editHref} data-address-edit="">
            {__('Edit')}
            <span className="apui-sr-only">: {title}</span>
          </Button>
        ) : undefined
      }
    >
      <AddressLines lines={lines} phone={phone} />
    </Card>
  );
}
