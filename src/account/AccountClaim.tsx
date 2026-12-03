/**
 * Claiming guest orders.
 *
 * Mirrors ecommerce-storefront-livewire's `account/claim`: the lead line,
 * then a success Alert after a claim ("Order {number} is now in your
 * account", or how many joined, with an outline "View orders") in a polite
 * live region, or an error Alert in an assertive one. The form sits in a
 * Card: the order number and shipping postcode, then "Claim orders".
 *
 * The form posts `order_number` and `postal_code` to `claimUrl`, which
 * redirects back with `claimed` or `failure`.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type AccountClaimProps,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, Card } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactElement } from 'react';

import { Field } from '../components/Field';
import { ErrorSummary } from '../internal/ErrorSummary';
import { useFieldIds } from '../internal/fieldIds';
import { usePageErrors } from '../useStorefront';

/**
 * Props for {@link AccountClaim}.
 *
 * @since 1.0.0
 */
export type AccountClaimViewProps = Omit<AccountClaimProps, 'shell'>;

/**
 * The claim page's body.
 *
 * @since 1.0.0
 *
 * @param props - Where to post, the orders link and the last claim's result.
 * @returns The claim form.
 */
export function AccountClaim({
  claimUrl,
  ordersUrl,
  claimed,
  failure,
}: AccountClaimViewProps): ReactElement {
  const errors = usePageErrors();
  const fieldIds = useFieldIds('ec-account-claim', {
    order_number: 'number',
    postal_code: 'postcode',
  });
  const [orderNumber, setOrderNumber] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [processing, setProcessing] = useState(false);
  const [submission, setSubmission] = useState(0);

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (null === claimUrl) {
      return;
    }

    router.post(
      claimUrl,
      { order_number: orderNumber, postal_code: postalCode },
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onSuccess: (page) => {
          // A claim that worked clears the form for the next one.
          if (null !== (page.props as Partial<AccountClaimViewProps>).claimed) {
            setOrderNumber('');
            setPostalCode('');
          }
        },
        onFinish: () => {
          setProcessing(false);
          setSubmission((count) => count + 1);
        },
      },
    );
  };

  return (
    <div className="ec-claim" data-account-claim="">
      <p className="ec-claim__lead">
        {__(
          "Ordered before you had an account? Enter the order number and the postcode it was shipped to, and we'll add your guest orders placed with this email address to your account.",
        )}
      </p>

      <div role="alert" aria-live="assertive" className="ec-claim__region">
        {null !== failure ? (
          <Alert color="error" icon="circle-alert" title={failure} data-account-claim-failure="" />
        ) : null}
      </div>

      <div aria-live="polite" className="ec-claim__region">
        {null !== claimed ? (
          <Alert
            color="success"
            icon="circle-check"
            title={
              1 === claimed.count
                ? __('Order :number is now in your account', { number: claimed.number })
                : trans_choice(
                    ':count order is now in your account|:count orders are now in your account',
                    claimed.count,
                    { count: claimed.count },
                  )
            }
            description={
              1 === claimed.count
                ? __("You'll find it in your order history.")
                : __("You'll find them in your order history.")
            }
            data-account-claim-success=""
            {...(null !== ordersUrl
              ? {
                  actions: (
                    <Button
                      variant="outline"
                      color="neutral"
                      size="sm"
                      href={ordersUrl}
                      data-account-claim-orders=""
                    >
                      {__('View orders')}
                    </Button>
                  ),
                }
              : {})}
          />
        ) : null}
      </div>

      <Card className="ec-claim__card">
        <form onSubmit={submit} className="ec-claim__form" noValidate data-account-claim-form="">
          <ErrorSummary
            id="ec-account-claim"
            errors={errors}
            fieldIds={fieldIds}
            submission={submission}
          />

          <div className="ec-claim__fields">
            <Field
              id={fieldIds.order_number}
              name="order_number"
              label={__('Order number')}
              autoComplete="off"
              required
              error={errors.order_number ?? null}
              value={orderNumber}
              onValueChange={setOrderNumber}
              attributes={{ className: 'ec-claim__number', spellCheck: false }}
            />
            <Field
              id={fieldIds.postal_code}
              name="postal_code"
              label={__('Shipping postcode')}
              autoComplete="postal-code"
              required
              error={errors.postal_code ?? null}
              value={postalCode}
              onValueChange={setPostalCode}
            />
          </div>

          <div>
            <Button
              type="submit"
              color="primary"
              disabled={processing || null === claimUrl}
              data-account-claim-submit=""
            >
              {__('Claim orders')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
