/**
 * Stable, unique element ids for a form's fields.
 *
 * @since 1.0.0
 */

import { useId, useMemo } from 'react';

/**
 * Ids for a form's fields: `{base}-{unique}-{suffix}`, one per error key, so
 * two copies of a form on one page don't share ids, and the error summary
 * can link each error key to its field.
 *
 * @since 1.0.0
 *
 * @param base - The form's prefix, such as `ec-order-lookup`.
 * @param suffixes - Error key => the id's suffix.
 * @returns Error key => element id.
 */
export function useFieldIds<TKey extends string>(
  base: string,
  suffixes: Record<TKey, string>,
): Record<TKey, string> {
  const unique = useId().replace(/[^A-Za-z0-9_-]+/g, '');

  return useMemo(
    () =>
      Object.fromEntries(
        Object.entries<string>(suffixes).map(([key, suffix]) => [
          key,
          `${base}-${unique}-${suffix}`,
        ]),
      ) as Record<TKey, string>,
    // The suffixes are a literal per form; only the base and the id matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [base, unique],
  );
}
