/**
 * The guest order lookup.
 *
 * Mirrors ecommerce-storefront-livewire's `order/lookup`: a centered 480px
 * column with "Find your order" (the page's h1) and where to find both
 * details. A failure is an error Alert above the form in an assertive live
 * region; when no order matched, the order number field is marked invalid.
 * The form sits in a Card: email (with a mail icon) and order number, then
 * a full-width "Find my order". "Have an account? Sign in to see all your
 * orders" sits under the Card.
 *
 * The form posts `email` and `order_number` to `findUrl`; a match
 * redirects to the order's signed page.
 *
 * @since 1.0.0
 */

import { __, type OrderLookupProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, Card, Link } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactElement } from 'react';

import { Field } from '../components/Field';
import { ErrorSummary } from '../internal/ErrorSummary';
import { useFieldIds } from '../internal/fieldIds';
import { usePageErrors } from '../useStorefront';

/**
 * Props for {@link OrderLookup}.
 *
 * @since 1.0.0
 */
export interface OrderLookupViewProps extends OrderLookupProps {
  /** Draw "Find your order" as the page's h1. */
  showTitle?: boolean;
}

/**
 * The lookup.
 *
 * @since 1.0.0
 *
 * @param props - Where to post, the sign-in link and the last failure.
 * @returns The lookup.
 */
export function OrderLookup({
  findUrl,
  loginUrl,
  failure,
  showTitle = true,
}: OrderLookupViewProps): ReactElement {
  const errors = usePageErrors();
  const fieldIds = useFieldIds('ec-order-lookup', { email: 'email', order_number: 'number' });
  const [email, setEmail] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [processing, setProcessing] = useState(false);
  const [submission, setSubmission] = useState(0);
  const notFound = null !== failure && failure.notFound;

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    router.post(
      findUrl,
      { email, order_number: orderNumber },
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => {
          setProcessing(false);
          setSubmission((count) => count + 1);
        },
      },
    );
  };

  return (
    <div className="ec-lookup" data-order-lookup="">
      <div className="ec-lookup__intro">
        {showTitle ? <h1 className="ec-lookup__title">{__('Find your order')}</h1> : null}

        <p className="ec-lookup__lead">
          {__(
            "Enter the email address you used at checkout and your order number. You'll find both in your order confirmation email.",
          )}
        </p>
      </div>

      <div role="alert" aria-live="assertive" className="ec-lookup__failure">
        {null !== failure ? (
          <Alert
            color="error"
            icon="circle-alert"
            title={failure.message}
            description={
              failure.notFound
                ? __('Check the order number and use the same email as at checkout.')
                : undefined
            }
            data-order-lookup-failure=""
          />
        ) : null}
      </div>

      <Card className="ec-lookup__card">
        <form onSubmit={submit} className="ec-lookup__form" noValidate data-order-lookup-form="">
          <ErrorSummary
            id="ec-order-lookup"
            errors={errors}
            fieldIds={fieldIds}
            submission={submission}
          />

          <Field
            id={fieldIds.email}
            name="email"
            type="email"
            leadingIcon="mail"
            label={__('Email')}
            autoComplete="email"
            required
            error={errors.email ?? null}
            value={email}
            onValueChange={setEmail}
            attributes={{ size: 'lg' }}
          />
          <Field
            id={fieldIds.order_number}
            name="order_number"
            label={__('Order number')}
            autoComplete="off"
            required
            error={errors.order_number ?? null}
            value={orderNumber}
            onValueChange={setOrderNumber}
            attributes={{
              size: 'lg',
              className: 'ec-lookup__number',
              spellCheck: false,
              invalid: notFound,
            }}
          />

          <Button
            type="submit"
            size="lg"
            color="primary"
            className="ec-lookup__submit"
            disabled={processing}
            data-order-lookup-submit=""
          >
            {__('Find my order')}
          </Button>
        </form>
      </Card>

      {null !== loginUrl ? (
        <p className="ec-lookup__login" data-order-lookup-login="">
          {__('Have an account?')}{' '}
          <Link href={loginUrl}>{__('Sign in to see all your orders')}</Link>
        </p>
      ) : null}
    </div>
  );
}
