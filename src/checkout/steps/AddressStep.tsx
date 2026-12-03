/**
 * Checkout step: address.
 *
 * @since 1.0.0
 */

import {
  __,
  type StorefrontAddressFieldName,
  type StorefrontAddressForm,
  type StorefrontAddressValues,
  type StorefrontCheckoutSavedAddress,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Checkbox, RadioGroup } from '@artisanpack-ui/react';
import { useState, type FormEvent, type ReactElement } from 'react';

import { AddressForm } from '../../components/AddressForm';
import { useCheckout } from '../checkoutState';

/**
 * The saved addresses as radio card options.
 *
 * @param saved - The saved addresses (the last is "Use a new address").
 * @returns The options.
 */
function savedOptions(saved: StorefrontCheckoutSavedAddress[]) {
  return saved.map((address) => ({
    value: address.id,
    label: address.name,
    ...(null !== address.hint ? { description: address.hint } : {}),
  }));
}

/**
 * One address group: the saved addresses (for a signed-in shopper) and,
 * for a new address, the form.
 */
function AddressGroup({
  model,
  saved,
  choice,
  onChoice,
  form,
  values,
  onChange,
  legend,
  newLegend,
}: {
  model: 'shipping' | 'billing';
  saved: StorefrontCheckoutSavedAddress[];
  choice: string;
  onChoice: (value: string) => void;
  form: StorefrontAddressForm | null;
  values: StorefrontAddressValues;
  onChange: (field: StorefrontAddressFieldName, value: string) => void;
  legend: string;
  newLegend: string;
}): ReactElement {
  const { props, errors } = useCheckout();
  const hasSaved = saved.length > 0;

  return (
    <div className="ec-checkout-form__group" {...{ [`data-checkout-${model}-address`]: '' }}>
      {hasSaved ? (
        <RadioGroup
          id={`ec-checkout-saved-${model}`}
          name={`saved_${model}`}
          label={legend}
          variant="cards"
          className="ec-checkout-choices"
          options={savedOptions(saved)}
          value={choice}
          onValueChange={(value) => onChoice(String(value))}
          data-checkout-saved={model}
        />
      ) : null}

      {(!hasSaved || 'new' === choice) && null !== form ? (
        <AddressForm
          name={model}
          form={form}
          values={values}
          onChange={onChange}
          errors={errors}
          legend={hasSaved ? newLegend : legend}
          section={model}
          formatUrl={props.urls.addressFormat}
        />
      ) : null}
    </div>
  );
}

/**
 * "Ship to" and the address form, then "Billing address is the same as
 * shipping" (checked); unchecked, "Bill to" and a second form. A cart that
 * doesn't ship asks for the billing address only, and says why. A
 * signed-in shopper with saved addresses picks one from radio cards (or
 * "Use a new address", which opens the form), and can save a new one to
 * their address book. Then "Continue".
 *
 * @since 1.0.0
 *
 * @returns The step's form.
 */
export function AddressStep(): ReactElement {
  const { props, post, processing } = useCheckout();
  const { address, urls } = props;
  const forms = props.forms;
  const [shipping, setShipping] = useState<StorefrontAddressValues>(forms?.shipping ?? {});
  const [billing, setBilling] = useState<StorefrontAddressValues>(forms?.billing ?? {});
  const [sameAsShipping, setSameAsShipping] = useState(forms?.billingSameAsShipping ?? true);
  const [savedShipping, setSavedShipping] = useState(forms?.savedShipping ?? 'new');
  const [savedBilling, setSavedBilling] = useState(forms?.savedBilling ?? 'new');
  const [saveToAddressBook, setSaveToAddressBook] = useState(false);

  const hasSaved = address.savedAddresses.length > 0;
  const newAddress = !hasSaved || 'new' === (address.ships ? savedShipping : savedBilling);
  const asksBilling = !address.ships || !sameAsShipping;

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    post(urls.address, {
      shipping: address.ships ? shipping : null,
      billing: asksBilling ? billing : null,
      billing_same_as_shipping: address.ships && sameAsShipping,
      saved_shipping: hasSaved && address.ships ? savedShipping : null,
      saved_billing: hasSaved && asksBilling ? savedBilling : null,
      save_to_address_book: newAddress && address.canSave && saveToAddressBook,
    });
  };

  return (
    <form
      noValidate
      className="ec-checkout-form ec-checkout-form--loose"
      onSubmit={submit}
      data-checkout-address-form=""
    >
      {address.ships ? (
        <>
          <AddressGroup
            model="shipping"
            saved={address.savedAddresses}
            choice={savedShipping}
            onChoice={setSavedShipping}
            form={address.shippingForm}
            values={shipping}
            onChange={(field, value) => setShipping((current) => ({ ...current, [field]: value }))}
            legend={__('Ship to')}
            newLegend={__('Shipping address')}
          />

          <Checkbox
            label={__('Billing address is the same as shipping')}
            checked={sameAsShipping}
            onCheckedChange={setSameAsShipping}
            data-checkout-billing-same=""
          />
        </>
      ) : (
        <p className="ec-checkout-form__note" data-checkout-digital-only="">
          {__('Nothing in your order ships, so we only need your billing address.')}
        </p>
      )}

      {asksBilling ? (
        <AddressGroup
          model="billing"
          saved={address.savedAddresses}
          choice={savedBilling}
          onChoice={setSavedBilling}
          form={address.billingForm}
          values={billing}
          onChange={(field, value) => setBilling((current) => ({ ...current, [field]: value }))}
          legend={__('Bill to')}
          newLegend={__('Billing address')}
        />
      ) : null}

      {newAddress && address.canSave ? (
        <Checkbox
          label={__('Save this address to my address book')}
          checked={saveToAddressBook}
          onCheckedChange={setSaveToAddressBook}
          data-checkout-save-address=""
        />
      ) : null}

      <div className="ec-checkout-form__actions">
        <Button
          type="submit"
          color="primary"
          className="ec-checkout-form__submit"
          disabled={urls.address === processing}
          data-checkout-address-submit=""
        >
          {__('Continue')}
        </Button>
      </div>
    </form>
  );
}
