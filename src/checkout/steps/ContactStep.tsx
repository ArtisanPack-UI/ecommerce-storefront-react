/**
 * Checkout step: contact.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, Checkbox, Icon } from '@artisanpack-ui/react';
import { useState, type FormEvent, type ReactElement } from 'react';

import { Field } from '../../components/Field';
import { useCheckout } from '../checkoutState';

/**
 * For a guest, the sign-in prompt (a person icon, "Have an account? Sign
 * in for faster checkout." and an outline "Sign in"), or, when the store
 * needs an account to pay, an info Alert with "Sign in" and "Create an
 * account". Then the email (a mail icon, and a hint saying what it's used
 * for), "Email me news and offers" and "Continue". Posts `{ email,
 * marketing_consent }` to `urls.contact`.
 *
 * @since 1.0.0
 *
 * @returns The step's form.
 */
export function ContactStep(): ReactElement {
  const { props, errors, post, processing } = useCheckout();
  const { status, urls } = props;
  const [email, setEmail] = useState(props.forms?.email ?? '');
  const [marketingConsent, setMarketingConsent] = useState(props.forms?.marketingConsent ?? false);

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    post(urls.contact, { email, marketing_consent: marketingConsent });
  };

  return (
    <form noValidate className="ec-checkout-form" onSubmit={submit} data-checkout-contact-form="">
      {status.isGuest && null !== urls.login && !status.needsAccount ? (
        <div className="ec-checkout-callout" data-checkout-sign-in-link="">
          <Icon name="user" className="ec-checkout-callout__icon" aria-hidden="true" />
          <p className="ec-checkout-callout__text">
            {__('Have an account? Sign in for faster checkout.')}
          </p>
          <Button
            href={urls.login}
            variant="outline"
            color="neutral"
            size="sm"
            className="ec-checkout-callout__action"
          >
            {__('Sign in')}
          </Button>
        </div>
      ) : null}

      {status.needsAccount ? (
        <Alert
          color="info"
          icon="info"
          title={__("You'll need an account to pay")}
          description={__(
            'Fill in your details now, then sign in or create an account before paying.',
          )}
          actions={
            <>
              {null !== urls.login ? (
                <Button variant="outline" color="neutral" size="sm" href={urls.login}>
                  {__('Sign in')}
                </Button>
              ) : null}
              {null !== urls.register ? (
                <Button variant="outline" color="neutral" size="sm" href={urls.register}>
                  {__('Create an account')}
                </Button>
              ) : null}
            </>
          }
          data-checkout-account-needed=""
        />
      ) : null}

      <div data-field="email">
        <Field
          id="ec-checkout-email"
          name="email"
          type="email"
          label={__('Email')}
          hint={__("We'll send your receipt and shipping updates here.")}
          leadingIcon="mail"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          error={errors.email ?? null}
          onValueChange={setEmail}
        />
      </div>

      <Checkbox
        label={__('Email me news and offers')}
        checked={marketingConsent}
        onCheckedChange={setMarketingConsent}
        data-checkout-marketing=""
      />

      <div className="ec-checkout-form__actions">
        <Button
          type="submit"
          color="primary"
          className="ec-checkout-form__submit"
          disabled={urls.contact === processing}
          data-checkout-contact-submit=""
        >
          {__('Continue')}
        </Button>
      </div>
    </form>
  );
}
