/**
 * A form's error summary: the design-system ValidationSummary, titled with
 * how many things to fix, each error a link to its field.
 *
 * Mirrors ecommerce-storefront-livewire's `partials/error-summary`. Fields
 * keep their own inline errors too. Pass a `submission` that changes on
 * each failed submit, so the summary is drawn again and announced.
 *
 * @since 1.0.0
 */

import { trans_choice } from '@artisanpack-ui/ecommerce-storefront-core';
import { ValidationSummary } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

/**
 * Props for {@link ErrorSummary}.
 *
 * @since 1.0.0
 */
export interface ErrorSummaryProps {
  /** Unique on the page; the summary's id is `{id}-errors`. */
  id: string;
  /** The errors, keyed by field. */
  errors: Record<string, string>;
  /** Error key => the field's element id, when they differ. */
  fieldIds?: Record<string, string>;
  /** Error keys shown elsewhere, such as in a form-level alert. */
  except?: string[];
  /** Changes on each submit, so the summary is drawn (and announced) again. */
  submission?: number;
}

/**
 * The summary, or nothing when there are no errors.
 *
 * @since 1.0.0
 *
 * @param props - The errors and the field ids.
 * @returns The summary.
 */
export function ErrorSummary({
  id,
  errors,
  fieldIds = {},
  except = [],
  submission = 0,
}: ErrorSummaryProps): ReactElement | null {
  const summary = Object.entries(errors)
    .filter(([key]) => !except.includes(key))
    .map(([key, message]) => ({ field: fieldIds[key] ?? key, message }));

  if (0 === summary.length) {
    return null;
  }

  return (
    <ValidationSummary
      key={`${id}-errors-${submission}`}
      errors={summary}
      title={trans_choice(
        'Fix :count thing to continue|Fix :count things to continue',
        summary.length,
        { count: summary.length },
      )}
      id={`${id}-errors`}
      className="ec-error-summary"
      data-error-summary=""
    />
  );
}
