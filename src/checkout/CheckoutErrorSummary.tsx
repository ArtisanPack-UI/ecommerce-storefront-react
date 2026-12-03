/**
 * The checkout's error summary.
 *
 * @since 1.0.0
 */

import { __, trans_choice } from '@artisanpack-ui/ecommerce-storefront-core';
import { ValidationSummary } from '@artisanpack-ui/react';
import type { MouseEvent, ReactElement } from 'react';

import { useCheckout } from './checkoutState';

/**
 * Moves focus to a field the summary links to: the control inside the
 * field's `data-field-key` or `data-field` wrapper, when the design
 * system's own lookup (by id or name) found nothing.
 *
 * @param event - The click.
 */
function focusField(event: MouseEvent<HTMLDivElement>): void {
  if (event.defaultPrevented) {
    return;
  }

  const link = (event.target as HTMLElement).closest('a');

  if (null === link || '' === link.hash) {
    return;
  }

  const key = decodeURIComponent(link.hash.slice(1));
  const field = [...document.querySelectorAll<HTMLElement>('[data-field-key], [data-field]')].find(
    (element) => (element.dataset.fieldKey ?? element.dataset.field) === key,
  );
  const control = field?.querySelector<HTMLElement>('input:not([type=hidden]), select, textarea');

  if (undefined !== control && null !== control) {
    event.preventDefault();
    control.focus();
    control.scrollIntoView?.({ block: 'center' });
  }
}

/**
 * Every problem on the step, each prefixed with its field's label
 * (`errorLabels`) and linked to the field. It is re-created after each
 * failed submit, so it is announced and focused again.
 *
 * @since 1.0.0
 *
 * @returns The summary, or null without errors.
 */
export function CheckoutErrorSummary(): ReactElement | null {
  const { errors, errorRound, props } = useCheckout();
  const entries = Object.entries(errors).filter(([, message]) => '' !== message);

  if (0 === entries.length) {
    return null;
  }

  const labelled = Object.fromEntries(
    entries.map(([field, message]) => {
      const label = props.errorLabels[field];

      return [
        field,
        undefined === label ? message : __(':field: :message', { field: label, message }),
      ];
    }),
  );

  return (
    <ValidationSummary
      key={`checkout-errors-${errorRound}`}
      errors={labelled}
      title={trans_choice(
        'There is :count problem to fix:|There are :count problems to fix:',
        entries.length,
        { count: entries.length },
      )}
      id="ec-checkout-errors"
      className="ec-error-summary"
      onClick={focusField}
      data-checkout-errors=""
    />
  );
}
