/**
 * The address book.
 *
 * Mirrors ecommerce-storefront-livewire's `account/addresses`: "Saved
 * addresses" (the page's h1) with "Add an address" at the end. The
 * addresses are Cards, two across from 768px: the label with its "Default
 * shipping" and "Default billing" Badges, the address, then a footer with
 * "Edit", "Use for shipping" and "Use for billing" (each only while it
 * isn't already the default) and "Delete". No addresses is the EmptyState
 * in a Card. Adding and editing open the address form in a Dialog; deleting
 * asks first in an alert Dialog.
 *
 * A new address posts to `storeUrl`, an edit PATCHes the address's
 * `updateUrl`, "Delete" sends DELETE to its `deleteUrl` and "Use for …"
 * posts `{ type }` to its `defaultUrl`; each redirects back with a toast.
 * Errors come back keyed by field.
 *
 * @since 1.0.0
 */

import {
  __,
  type AccountAddressesProps,
  type StorefrontAccountAddress,
  type StorefrontAccountAddressForm,
  type StorefrontAddressFieldName,
  type StorefrontAddressValues,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Badge, Button, Card, Checkbox, Dialog } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import { useRef, useState, type FormEvent, type ReactElement } from 'react';

import { Address } from '../components/Address';
import { AddressForm } from '../components/AddressForm';
import { EmptyState } from '../components/EmptyState';
import { Field } from '../components/Field';
import { ErrorSummary } from '../internal/ErrorSummary';
import { useFieldIds } from '../internal/fieldIds';
import { useStorefront, usePageErrors } from '../useStorefront';

/**
 * Props for {@link AccountAddresses}.
 *
 * @since 1.0.0
 */
export interface AccountAddressesViewProps extends Omit<AccountAddressesProps, 'shell'> {
  /** Draw "Saved addresses" as the page's h1. */
  showTitle?: boolean;
}

/** The address form's field name prefix: ids and error keys are `form.city`. */
const FORM = 'form';

/** The form id the dialog's "Save address" submits. */
const FORM_ID = 'ec-account-address-form';

/**
 * The address fields of a form's values, without the label and the flags.
 *
 * @param form - The form's values.
 * @returns The address fields.
 */
function addressValues(form: StorefrontAccountAddressForm): StorefrontAddressValues {
  const {
    label: _label,
    is_default_shipping: _shipping,
    is_default_billing: _billing,
    ...address
  } = form;

  return address;
}

/**
 * The address book.
 *
 * @since 1.0.0
 *
 * @param props - The addresses, the blank form and where to save.
 * @returns The address book.
 */
export function AccountAddresses({
  addresses,
  failed,
  blankForm,
  form,
  labelMax,
  storeUrl,
  showTitle = true,
}: AccountAddressesViewProps): ReactElement {
  const pageErrors = usePageErrors();
  const { routes } = useStorefront();
  const root = useRef<HTMLDivElement>(null);
  const fieldIds = useFieldIds('ec-account-address', { label: 'label' });
  const [editing, setEditing] = useState<StorefrontAccountAddress | null>(null);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<StorefrontAccountAddressForm>(blankForm);
  const [saving, setSaving] = useState(false);
  const [submission, setSubmission] = useState(0);
  const [deleting, setDeleting] = useState<StorefrontAccountAddress | null>(null);
  const [removing, setRemoving] = useState(false);
  const [defaulting, setDefaulting] = useState(false);
  // A dialog opened afresh doesn't show the last save's errors.
  const [showErrors, setShowErrors] = useState(false);
  const errors = showErrors ? pageErrors : {};

  const storefrontBase = routes.storefront.base;
  const formatUrl =
    null === storefrontBase ? null : `${storefrontBase.replace(/\/+$/, '')}/address-format`;

  // The address form's errors carry the form's prefix (`form.city`); the
  // server keys them by field (`city`).
  const addressErrors = Object.fromEntries(
    Object.entries(errors)
      .filter(([key]) => 'label' !== key)
      .map(([key, message]) => [`${FORM}.${key}`, message]),
  );
  const summaryIds = Object.fromEntries(
    Object.keys(errors).map((key) => [key, 'label' === key ? fieldIds.label : `${FORM}.${key}`]),
  );

  const startAdding = (): void => {
    setEditing(null);
    setValues(blankForm);
    setShowErrors(false);
    setOpen(true);
  };

  const startEditing = (address: StorefrontAccountAddress): void => {
    setEditing(address);
    setValues(address.form);
    setShowErrors(false);
    setOpen(true);
  };

  const save = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setShowErrors(true);

    const options = {
      preserveScroll: true,
      onStart: () => setSaving(true),
      onSuccess: () => setOpen(false),
      onFinish: () => {
        setSaving(false);
        setSubmission((count) => count + 1);
      },
    };

    if (null === editing) {
      if (null !== storeUrl) {
        router.post(storeUrl, { ...values }, options);
      }
    } else if (null !== editing.updateUrl) {
      router.patch(editing.updateUrl, { ...values }, options);
    }
  };

  const remove = (): void => {
    if (null === deleting || null === deleting.deleteUrl) {
      return;
    }

    router.delete(deleting.deleteUrl, {
      preserveScroll: true,
      onStart: () => setRemoving(true),
      onSuccess: () => {
        setDeleting(null);

        // Focus was on the removed card, or nowhere: move it to "Add an
        // address" once the dialog has handed it back.
        setTimeout(() => {
          const active = document.activeElement;

          if (null !== active && active !== document.body && active.isConnected) {
            return;
          }

          root.current?.querySelector<HTMLElement>('[data-account-address-add]')?.focus();
        }, 100);
      },
      onFinish: () => setRemoving(false),
    });
  };

  const makeDefault = (address: StorefrontAccountAddress, type: 'shipping' | 'billing'): void => {
    if (null === address.defaultUrl) {
      return;
    }

    router.post(
      address.defaultUrl,
      { type },
      {
        preserveScroll: true,
        onStart: () => setDefaulting(true),
        onFinish: () => setDefaulting(false),
      },
    );
  };

  const isDefaultShipping = null !== editing && editing.defaultShipping;
  const isDefaultBilling = null !== editing && editing.defaultBilling;

  return (
    <div className="ec-addresses" data-account-addresses="" ref={root}>
      {failed ? (
        <Alert
          color="warning"
          icon="circle-alert"
          title={__("Your addresses couldn't be loaded")}
          description={__('Try again in a moment.')}
          data-account-addresses-failed=""
        />
      ) : null}

      {showTitle || !failed ? (
        <div className="ec-addresses__head">
          {showTitle ? <h1 className="ec-addresses__title">{__('Saved addresses')}</h1> : null}

          {!failed ? (
            <Button
              leadingIcon="plus"
              color="primary"
              className="ec-addresses__add"
              onClick={startAdding}
              disabled={null === storeUrl}
              data-account-address-add=""
            >
              {__('Add an address')}
            </Button>
          ) : null}
        </div>
      ) : null}

      {0 === addresses.length && !failed ? (
        <EmptyState
          card
          icon="map-pin"
          title={__('No saved addresses')}
          description={__('Save an address to check out faster.')}
          data-account-no-addresses=""
        >
          <Button
            color="primary"
            onClick={startAdding}
            disabled={null === storeUrl}
            data-account-address-add-empty=""
          >
            {__('Add an address')}
          </Button>
        </EmptyState>
      ) : addresses.length > 0 ? (
        <ul className="ec-addresses__list" aria-label={__('Saved addresses')}>
          {addresses.map((row) => {
            // Each button names its address for screen readers, after the visible word (WCAG 2.5.3).
            const name = [row.label, row.summary]
              .filter((part): part is string => null !== part && '' !== part)
              .join(', ');

            return (
              <li key={row.id} className="ec-addresses__item" data-account-address={row.id}>
                <Card
                  className="ec-address-book-card"
                  footer={
                    <div className="ec-address-book-card__actions">
                      <Button
                        variant="ghost"
                        color="neutral"
                        size="sm"
                        leadingIcon="pencil"
                        onClick={() => startEditing(row)}
                        disabled={null === row.updateUrl}
                        data-account-address-edit={row.id}
                      >
                        {__('Edit')}
                        <span className="apui-sr-only">: {name}</span>
                      </Button>

                      {!row.defaultShipping ? (
                        <Button
                          variant="ghost"
                          color="neutral"
                          size="sm"
                          onClick={() => makeDefault(row, 'shipping')}
                          disabled={defaulting || null === row.defaultUrl}
                          data-account-address-make-default="shipping"
                        >
                          {__('Use for shipping')}
                          <span className="apui-sr-only">: {name}</span>
                        </Button>
                      ) : null}

                      {!row.defaultBilling ? (
                        <Button
                          variant="ghost"
                          color="neutral"
                          size="sm"
                          onClick={() => makeDefault(row, 'billing')}
                          disabled={defaulting || null === row.defaultUrl}
                          data-account-address-make-default="billing"
                        >
                          {__('Use for billing')}
                          <span className="apui-sr-only">: {name}</span>
                        </Button>
                      ) : null}

                      <Button
                        variant="ghost"
                        color="error"
                        size="sm"
                        leadingIcon="trash"
                        className="ec-address-book-card__delete"
                        onClick={() => setDeleting(row)}
                        disabled={null === row.deleteUrl}
                        data-account-address-delete={row.id}
                      >
                        {__('Delete')}
                        <span className="apui-sr-only">: {name}</span>
                      </Button>
                    </div>
                  }
                >
                  <div className="ec-address-book-card__head">
                    <h2 className="ec-address-book-card__title">{row.label ?? __('Address')}</h2>

                    {row.defaultShipping ? (
                      <Badge color="primary" size="sm" data-account-address-default="shipping">
                        {__('Default shipping')}
                      </Badge>
                    ) : null}

                    {row.defaultBilling ? (
                      <Badge color="neutral" size="sm" data-account-address-default="billing">
                        {__('Default billing')}
                      </Badge>
                    ) : null}
                  </div>

                  <Address lines={row.address.lines} phone={row.address.phone} />
                </Card>
              </li>
            );
          })}
        </ul>
      ) : null}

      <Dialog
        open={open}
        onOpenChange={setOpen}
        size="lg"
        title={null === editing ? __('Add an address') : __('Edit address')}
        data-account-address-modal=""
        footer={
          <>
            <Button variant="ghost" color="neutral" onClick={() => setOpen(false)}>
              {__('Cancel')}
            </Button>
            <Button
              type="submit"
              form={FORM_ID}
              color="primary"
              disabled={saving}
              data-account-address-save=""
            >
              {__('Save address')}
            </Button>
          </>
        }
      >
        <form id={FORM_ID} onSubmit={save} className="ec-addresses__form" noValidate>
          <ErrorSummary
            id="ec-account-address"
            errors={errors}
            fieldIds={summaryIds}
            submission={submission}
          />

          <Field
            id={fieldIds.label}
            name="label"
            errorKey="label"
            label={__('Label')}
            hint={__('For example, Home or Work.')}
            maxLength={labelMax}
            error={errors.label ?? null}
            value={values.label}
            onValueChange={(label) => setValues((current) => ({ ...current, label }))}
          />

          <AddressForm
            name={FORM}
            form={form}
            values={addressValues(values)}
            onChange={(field: StorefrontAddressFieldName, value: string) =>
              setValues((current) => ({ ...current, [field]: value }))
            }
            errors={addressErrors}
            formatUrl={formatUrl}
          />

          <div className="ec-addresses__flags">
            {isDefaultShipping ? (
              <p className="ec-addresses__flag-note" data-account-address-is-default="shipping">
                {__('This is your default shipping address.')}
              </p>
            ) : (
              <Checkbox
                label={__('Make this my default shipping address')}
                checked={values.is_default_shipping}
                onCheckedChange={(checked) =>
                  setValues((current) => ({ ...current, is_default_shipping: checked }))
                }
                data-account-address-flag="shipping"
              />
            )}

            {isDefaultBilling ? (
              <p className="ec-addresses__flag-note" data-account-address-is-default="billing">
                {__('This is your default billing address.')}
              </p>
            ) : (
              <Checkbox
                label={__('Make this my default billing address')}
                checked={values.is_default_billing}
                onCheckedChange={(checked) =>
                  setValues((current) => ({ ...current, is_default_billing: checked }))
                }
                data-account-address-flag="billing"
              />
            )}
          </div>
        </form>
      </Dialog>

      <Dialog
        open={null !== deleting}
        onOpenChange={(next) => {
          if (!next) {
            setDeleting(null);
          }
        }}
        role="alertdialog"
        size="sm"
        color="error"
        icon="trash"
        hideClose
        title={__('Delete this address?')}
        description={__(
          'It will be removed from your address book. Orders that used it keep their copy.',
        )}
        data-account-address-delete-modal=""
        footer={
          <>
            <Button variant="ghost" color="neutral" onClick={() => setDeleting(null)}>
              {__('Cancel')}
            </Button>
            <Button
              color="error"
              onClick={remove}
              disabled={removing}
              data-account-address-delete-confirm=""
            >
              {__('Delete address')}
            </Button>
          </>
        }
      />
    </div>
  );
}
