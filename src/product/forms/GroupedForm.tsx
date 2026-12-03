/**
 * The `grouped` purchase form: a quantity per child product.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/forms/grouped`:
 * a table of the group's products with a quantity box per buyable row, the
 * running item count and total, and "Add selected to cart".
 *
 * @since 1.0.0
 */

import {
  __,
  formatMoney,
  trans_choice,
  type StorefrontGroupedFormProps,
  type StorefrontGroupedRow,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge, Icon, Input, Table } from '@artisanpack-ui/react';
import { useState, type ReactElement } from 'react';

import { Price } from '../../components/Price';
import { StockStatus } from '../../components/StockStatus';
import { useStorefront } from '../../useStorefront';
import { AddToCart } from '../AddToCart';
import { usePurchaseFormContext } from '../PurchaseFormContext';
import { PURCHASE_ERROR_BAG, useErrorBag, useStorefrontPost } from '../support';

/**
 * The item count and total of the chosen quantities.
 *
 * @since 1.0.0
 *
 * @param rows - The form's rows.
 * @param quantities - Row id to quantity.
 * @param locale - The shopper's locale.
 * @returns The count, and the total (null when a chosen row has no unit price).
 */
export function groupedSummary(
  rows: StorefrontGroupedRow[],
  quantities: Record<string, number | null>,
  locale: string,
): { count: number; total: string | null } {
  let count = 0;
  let amount = 0;
  let currency: string | null = null;
  let priced = true;

  for (const row of rows) {
    const quantity = quantities[String(row.id)] ?? 0;

    if (!row.buyable || null === quantity || quantity < 1) {
      continue;
    }

    count += quantity;

    if (null === row.unitPrice || null === row.unitPrice.amount) {
      priced = false;
      continue;
    }

    amount += row.unitPrice.amount * quantity;
    currency = row.unitPrice.currency;
  }

  return {
    count,
    total: priced && null !== currency ? formatMoney(amount, currency, locale) : null,
  };
}

/**
 * The grouped purchase form.
 *
 * @since 1.0.0
 *
 * @param props - The form's props.
 * @returns The form.
 */
export function GroupedForm(props: StorefrontGroupedFormProps): ReactElement {
  const formId = `ec-product-${props.productId}`;
  const { locale } = useStorefront();
  const { buttonText = null } = usePurchaseFormContext();
  const errors = useErrorBag(PURCHASE_ERROR_BAG);
  const [quantities, setQuantities] = useState<Record<string, number | null>>({});
  const { post, processing } = useStorefrontPost(PURCHASE_ERROR_BAG);
  const summary = groupedSummary(props.rows, quantities, locale);

  if (0 === props.rows.length) {
    return (
      <div className="ec-purchase-form" data-purchase-form="grouped">
        <p className="ec-purchase-form__notice">
          {__('None of the products in this group are available right now.')}
        </p>
      </div>
    );
  }

  return (
    <div className="ec-purchase-form" data-purchase-form="grouped">
      <Table<StorefrontGroupedRow>
        headers={[
          { key: 'name', label: __('Item') },
          { key: 'price', label: __('Price'), numeric: true },
          { key: 'quantity', label: __('Quantity'), numeric: true },
        ]}
        rows={props.rows}
        keyBy="id"
        label={__('Products in this group')}
        stickyHeader={false}
        className="ec-grouped-table"
        data-grouped-table=""
        renderHeader={(column) =>
          'quantity' === column.key ? (
            <>
              <span aria-hidden="true">{__('Qty')}</span>
              <span className="apui-sr-only">{column.label}</span>
            </>
          ) : (
            column.label
          )
        }
        renderCell={(row, column) => {
          if ('name' === column.key) {
            return (
              <span className="ec-grouped-table__item" data-grouped-child={row.id}>
                <span className="ec-grouped-table__name">{row.name}</span>
                {row.buyable ? null : row.stock.purchasable ? (
                  <Badge variant="soft" color="neutral" size="sm" data-grouped-unavailable="">
                    {__('Unavailable')}
                  </Badge>
                ) : (
                  <StockStatus stock={row.stock} />
                )}
              </span>
            );
          }

          if ('price' === column.key) {
            return <Price price={row.price} />;
          }

          const id = String(row.id);

          return row.buyable ? (
            <Input
              id={`${formId}-child-${row.id}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={props.maxQuantity}
              step={1}
              placeholder="0"
              aria-label={__('Quantity of :name', { name: row.name })}
              value={null === (quantities[id] ?? null) ? '' : String(quantities[id])}
              onValueChange={(raw) => {
                const number = '' === raw ? null : Number(raw);

                setQuantities((current) => ({
                  ...current,
                  [id]: null === number || Number.isNaN(number) ? null : number,
                }));
              }}
              error={errors[`quantities.${row.id}`] ?? undefined}
              className="ec-grouped-table__quantity"
              data-grouped-quantity={row.id}
            />
          ) : (
            <>
              <span aria-hidden="true">–</span>
              <span className="apui-sr-only">
                {__(":name can't be added right now.", { name: row.name })}
              </span>
            </>
          );
        }}
      />

      {undefined !== errors.quantities ? (
        <p id={`${formId}-quantities-error`} className="ec-purchase-form__error" data-form-error="">
          <Icon name="circle-alert" aria-hidden="true" />
          {errors.quantities}
        </p>
      ) : null}

      <p
        className="ec-grouped-summary"
        aria-live="polite"
        aria-atomic="true"
        data-grouped-summary=""
      >
        {summary.count > 0 ? (
          <>
            <span>
              {trans_choice(':count item|:count items', summary.count, { count: summary.count })}
            </span>
            {null !== summary.total ? (
              <>
                <span className="apui-sr-only">·</span>
                <bdi className="ec-grouped-summary__total" data-grouped-total="">
                  {summary.total}
                </bdi>
              </>
            ) : null}
          </>
        ) : null}
      </p>

      <AddToCart
        form={props}
        formId={formId}
        quantity={null}
        onQuantityChange={() => undefined}
        onAdd={() => {
          const chosen: Record<string, number> = {};

          for (const [id, quantity] of Object.entries(quantities)) {
            if (null !== quantity && quantity > 0) {
              chosen[id] = quantity;
            }
          }

          post(props.addUrl, { quantities: chosen });
        }}
        processing={processing}
        showQuantity={false}
        blockedReason={__('None of these products are in stock.')}
        buttonLabel={buttonText ?? __('Add selected to cart')}
        priceOnButton={false}
      />
    </div>
  );
}
