/**
 * `ec-currency`: the currency switcher, in the header or the footer.
 *
 * Mirrors ecommerce-storefront-livewire's `Currency/Switcher`: a design-system
 * DropdownMenu of radio items, shown only when the store sells in more than
 * one currency. Choosing a currency posts it to the switcher's `url`; the
 * redirect back reprices the page. A refused choice comes back as the
 * page's `currency` error.
 *
 * @since 1.0.0
 */

import { __, type StorefrontCurrencySwitcher } from '@artisanpack-ui/ecommerce-storefront-core';
import { DropdownMenu } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import type { ReactElement } from 'react';

import { usePageErrors, useStorefront } from '../useStorefront';

/**
 * Props for {@link CurrencySwitcher}.
 *
 * @since 1.0.0
 */
export interface CurrencySwitcherProps {
  /** The switcher; defaults to the shared `ecommerceStorefront.currency`. */
  switcher?: StorefrontCurrencySwitcher;
  /** Where it sits, as `data-currency-placement`. Default `header`. */
  placement?: string;
}

/**
 * The currency switcher.
 *
 * @since 1.0.0
 *
 * @param props - The switcher and its placement.
 * @returns The switcher.
 */
export function CurrencySwitcher({
  switcher,
  placement = 'header',
}: CurrencySwitcherProps): ReactElement {
  const shared = useStorefront();
  const errors = usePageErrors();
  const currency = switcher ?? shared.currency;
  const error = errors.currency;

  return (
    <div
      className="ec-currency"
      data-ecommerce-currency-switcher=""
      data-currency-placement={placement}
    >
      {currency.show ? (
        <>
          <DropdownMenu
            align="end"
            items={currency.items.map((item) => ({
              type: item.type,
              value: item.value,
              label: item.label,
              shortcut: item.shortcut,
              checked: item.checked,
            }))}
            label={
              <>
                <span className="apui-sr-only">{__('Currency')}</span>{' '}
                <span data-currency-code="">{currency.current}</span>
              </>
            }
            onCheckedChange={({ value, checked }) => {
              if (checked && value !== currency.current && null !== currency.url) {
                router.post(currency.url, { currency: value }, { preserveScroll: true });
              }
            }}
            data-currency-menu=""
          />
          {undefined !== error ? (
            <p className="ec-currency__error" role="alert" data-currency-error="">
              {error}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
