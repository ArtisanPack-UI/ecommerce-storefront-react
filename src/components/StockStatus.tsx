/**
 * `ec-stock`: a product's stock status badge.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-stock-status>`:
 * a soft badge with the status icon, or (compact, on product cards) a ghost
 * badge with a dot that only shows when the product isn't simply in stock.
 *
 * @since 1.0.0
 */

import type { StorefrontStockStatus } from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge } from '@artisanpack-ui/react';
import type { HTMLAttributes, ReactElement } from 'react';

import { cx } from '../internal/classes';

/**
 * Props for {@link StockStatus}.
 *
 * @since 1.0.0
 */
export interface StockStatusProps extends HTMLAttributes<HTMLSpanElement> {
  /** The stock status, with its label, icon and color. */
  stock: StorefrontStockStatus;
  /** The product card's dot badge, hidden while in stock. */
  compact?: boolean;
}

/**
 * A stock status.
 *
 * @since 1.0.0
 *
 * @param props - The status.
 * @returns The badge, or nothing when compact and in stock.
 */
export function StockStatus({
  stock,
  compact = false,
  className,
  ...rest
}: StockStatusProps): ReactElement | null {
  if (compact && 'in_stock' === stock.status) {
    return null;
  }

  return compact ? (
    <Badge
      {...rest}
      variant="ghost"
      color={stock.color}
      dot
      className={cx('ec-stock', className)}
      data-stock-status={stock.status}
    >
      {stock.label}
    </Badge>
  ) : (
    <Badge
      {...rest}
      variant="soft"
      color={stock.color}
      leadingIcon={stock.icon}
      className={cx('ec-stock', className)}
      data-stock-status={stock.status}
    >
      {stock.label}
    </Badge>
  );
}
