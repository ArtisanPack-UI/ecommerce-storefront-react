/**
 * Checkout step: review.
 *
 * @since 1.0.0
 */

import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Checkbox } from '@artisanpack-ui/react';
import { useState, type FormEvent, type ReactElement } from 'react';

import { Field } from '../../components/Field';
import { useCheckout } from '../checkoutState';

/**
 * Before payment, what's left to settle: the optional order note (with a
 * character count), "Create an account with this email" for guests when
 * the store offers it (the password under it once checked), the terms
 * checkbox with its link (when a terms page is set), and "Continue to
 * payment". Posts `{ note, accept_terms, create_account, password }` to
 * `urls.review`; the password is never sent back.
 *
 * @since 1.0.0
 *
 * @returns The step's form.
 */
export function ReviewStep(): ReactElement {
  const { props, errors, post, processing } = useCheckout();
  const { review, urls } = props;
  const [note, setNote] = useState(props.forms?.note ?? '');
  const [acceptTerms, setAcceptTerms] = useState(props.forms?.acceptTerms ?? false);
  const [createAccount, setCreateAccount] = useState(props.forms?.createAccount ?? false);
  const [password, setPassword] = useState('');
  const [termsBefore, termsAfter = ''] = __('I accept the :terms').split(':terms', 2);

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    post(urls.review, {
      note,
      accept_terms: null !== review.termsUrl && acceptTerms,
      create_account: review.offersAccount && createAccount,
      password: review.offersAccount && createAccount ? password : null,
    });
  };

  return (
    <form
      noValidate
      className="ec-checkout-form ec-checkout-form--loose"
      onSubmit={submit}
      data-checkout-review-form=""
    >
      <div data-field="note">
        <Field
          control="textarea"
          id="ec-checkout-order-note"
          name="note"
          label={__('Order note')}
          optional
          placeholder={__('Anything the store should know about your order')}
          hint={__('Anything the store should know about your order. Up to :max characters.', {
            max: review.noteMaxLength,
          })}
          maxLength={review.noteMaxLength}
          value={note}
          error={errors.note ?? null}
          onValueChange={setNote}
          attributes={{ rows: 3, 'data-checkout-order-note': '' }}
        />
      </div>

      {review.offersAccount ? (
        <div className="ec-checkout-callout ec-checkout-callout--stacked" data-checkout-account="">
          <Checkbox
            label={__('Create an account with this email')}
            description={__('Track this order and check out faster next time.')}
            checked={createAccount}
            onCheckedChange={setCreateAccount}
            data-checkout-create-account=""
          />

          {createAccount ? (
            <div className="ec-checkout-callout__nested" data-field="password">
              <Field
                control="password"
                id="ec-checkout-password"
                name="password"
                label={__('Password')}
                autoComplete="new-password"
                value={password}
                error={errors.password ?? null}
                onValueChange={setPassword}
                attributes={{ 'data-checkout-password': '' }}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {null !== review.termsUrl ? (
        <div data-field="accept_terms">
          <Checkbox
            id="ec-checkout-terms"
            name="accept_terms"
            checked={acceptTerms}
            onCheckedChange={setAcceptTerms}
            error={errors.accept_terms}
            label={
              <>
                {termsBefore}
                <a
                  href={review.termsUrl}
                  className="apui-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-checkout-terms-link=""
                >
                  {__('terms and conditions')}
                  <span className="apui-sr-only"> {__('(opens in a new tab)')}</span>
                </a>
                {termsAfter}
              </>
            }
            data-checkout-terms=""
          />
        </div>
      ) : null}

      <div className="ec-checkout-form__actions">
        <Button
          type="submit"
          color="primary"
          className="ec-checkout-form__submit"
          disabled={urls.review === processing}
          data-checkout-review-submit=""
        >
          {__('Continue to payment')}
        </Button>
      </div>
    </form>
  );
}
