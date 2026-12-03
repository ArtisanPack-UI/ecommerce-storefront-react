/**
 * `ec-empty-state`: the design-system EmptyState with the storefront's
 * defaults, optionally in a card and optionally a live status.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-empty-state>`.
 *
 * @since 1.0.0
 */

import type { StorefrontEmptyStateProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Card, EmptyState as ApuiEmptyState } from '@artisanpack-ui/react';
import type { ReactElement, ReactNode } from 'react';

import { cx, filled } from '../internal/classes';

/**
 * Props for {@link EmptyState}.
 *
 * @since 1.0.0
 */
export interface EmptyStateProps extends StorefrontEmptyStateProps {
  /** Actions under the description, such as a "Continue shopping" button. */
  children?: ReactNode;
  className?: string;
}

/**
 * An empty state.
 *
 * @since 1.0.0
 *
 * @param props - The title, description, icon and options.
 * @returns The empty state.
 */
export function EmptyState({
  title,
  description = null,
  icon = 'inbox',
  size = 'md',
  headingLevel = 2,
  card = false,
  live = false,
  children,
  className,
}: EmptyStateProps): ReactElement {
  const body = (
    <ApuiEmptyState
      className={cx('ec-empty-state', className)}
      role={live ? 'status' : undefined}
      data-empty-state=""
      icon={icon}
      title={title}
      description={filled(description) ? description : undefined}
      size={'sm' === size ? 'sm' : 'md'}
      headingLevel={headingLevel}
      actions={children}
    />
  );

  return card ? (
    <Card className="ec-empty-state-card" data-empty-state-card="">
      {body}
    </Card>
  ) : (
    body
  );
}
