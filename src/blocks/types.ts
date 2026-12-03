/**
 * Types shared by the commerce block components.
 *
 * @since 1.0.0
 */

import type { ComponentType } from 'react';

/**
 * What a commerce block's component gets: the block's props (the
 * `-core` props type for its name) and its clamped attributes.
 *
 * @since 1.0.0
 */
export interface StorefrontBlockComponentProps<TProps = unknown> {
  /** The block's props, as its presentation carries them. */
  props: TProps;
  /** The block's attributes, clamped to its schema. */
  attributes: Record<string, unknown>;
}

/**
 * A commerce block's component.
 *
 * @since 1.0.0
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type StorefrontBlockComponent = ComponentType<StorefrontBlockComponentProps<any>>;
