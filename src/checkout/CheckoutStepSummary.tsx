/**
 * What a finished checkout step chose.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactElement } from 'react';

import { Address } from '../components/Address';
import { Money } from '../components/Money';
import { addressLines } from './addressLines';
import { useCheckout } from './checkoutState';

/**
 * Props of {@link CheckoutStepSummary}.
 *
 * @since 1.0.0
 */
export interface CheckoutStepSummaryProps {
  /** The step's key. */
  step: string;
}

/**
 * Under a finished step's title: the email, the ship-to and bill-to
 * addresses side by side (from 640px), the shipping option and its price,
 * what the review settled (terms accepted, an account to create, a note),
 * or the payment.
 *
 * @since 1.0.0
 *
 * @param props - The step.
 * @returns The summary.
 */
export function CheckoutStepSummary({ step }: CheckoutStepSummaryProps): ReactElement | null {
  const { props } = useCheckout();
  const { forms, address, shipping, review, payment } = props;

  switch (step) {
    case 'contact':
      return <p className="ec-step-summary__text">{forms?.email ?? ''}</p>;

    case 'address':
      return (
        <div className="ec-step-summary__addresses">
          {address.ships && null !== forms ? (
            <div>
              <p className="ec-step-summary__label">{__('Ship to')}</p>
              <Address lines={addressLines(forms.shipping, address.shippingForm)} />
            </div>
          ) : null}

          <div>
            <p className="ec-step-summary__label">{__('Bill to')}</p>
            {null !== forms && (!address.ships || !forms.billingSameAsShipping) ? (
              <Address lines={addressLines(forms.billing, address.billingForm)} />
            ) : (
              <p className="ec-step-summary__text">{__('Same as shipping')}</p>
            )}
          </div>
        </div>
      );

    case 'shipping': {
      if (null === shipping.chosen) {
        return null;
      }

      // What is charged (zero under free shipping), not the rate's own price.
      const charged = props.summary?.totals?.shipping ?? null;

      return (
        <p className="ec-step-summary__text">
          {shipping.chosen.label} &middot;{' '}
          {null !== charged && 'chosen' === charged.state && (charged.amount.amount ?? 0) > 0 ? (
            <Money money={charged.amount} />
          ) : (
            __('Free')
          )}
        </p>
      );
    }

    case 'review': {
      const parts = [
        review.summary?.terms ? __('Terms accepted') : null,
        review.summary?.account ? __('Account will be created') : null,
        review.summary?.note ? __('Note added') : null,
      ].filter((part): part is string => null !== part);

      return (
        <p className="ec-step-summary__text">
          {0 === parts.length ? __('Done') : parts.join(' · ')}
        </p>
      );
    }

    case 'payment':
      return (
        <p className="ec-step-summary__text">
          {payment.required
            ? (payment.gatewayLabel ?? __('Payment confirmed'))
            : __('No payment needed')}
        </p>
      );

    default:
      return <p className="ec-step-summary__text">{__('Done')}</p>;
  }
}
