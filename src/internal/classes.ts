/**
 * Joins class names, skipping empty ones.
 *
 * @internal
 *
 * @param names - Class names, or falsy values to skip.
 * @returns The class attribute.
 */
export function cx(...names: Array<string | false | null | undefined>): string {
  return names.filter((name): name is string => 'string' === typeof name && '' !== name).join(' ');
}

/**
 * An id fragment safe for `id` attributes: anything but letters, digits,
 * `_` and `-` becomes `-`.
 *
 * @internal
 *
 * @param value - The raw value.
 * @returns The fragment.
 */
export function idFragment(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]+/g, '-');
}

/**
 * Whether a value is a non-empty string.
 *
 * @internal
 *
 * @param value - The value.
 * @returns True for a string with text.
 */
export function filled(value: string | null | undefined): value is string {
  return 'string' === typeof value && '' !== value.trim();
}
