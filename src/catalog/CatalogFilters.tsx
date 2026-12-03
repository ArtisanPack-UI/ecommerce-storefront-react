/**
 * The catalog filter groups.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/catalog/partials/filters`,
 * drawn in the desktop sidebar and again in the mobile drawer (`idPrefix`
 * keeps their ids apart). The groups stack between dividers:
 *
 * - Category, tag and rating: the design-system RadioGroup markup, written
 *   out so each option carries its depth and count. "All" first; options
 *   with no products are disabled.
 * - Price: the price range (two thumbs and two amount fields).
 * - Attributes and custom option groups: the swatches.
 * - In stock, on sale and custom toggles: a design-system Toggle, the label
 *   followed by the count.
 *
 * The groups draw the state they're given; changes go to the handlers.
 *
 * @since 1.0.0
 */

import {
  __,
  subunit,
  type StorefrontFilterGroup,
  type StorefrontFilterOption,
  type StorefrontListingState,
  type StorefrontPriceFilterGroup,
  type StorefrontPriceRange,
  type StorefrontSwatchOption,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Toggle } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { PriceRange, type PriceRangeValue } from '../components/PriceRange';
import { useStorefront } from '../useStorefront';
import { Swatches } from '../components/Swatches';
import { choiceValue, optionValues, toggleValue } from './listingState';

/**
 * Props for {@link CatalogFilters}.
 *
 * @since 1.0.0
 */
export interface CatalogFiltersProps {
  groups: StorefrontFilterGroup[];
  /** The state the controls show (the shopper's latest choices). */
  state: StorefrontListingState;
  /** Keeps the sidebar's and the drawer's ids apart. */
  idPrefix: string;
  /** A category, tag or rating was chosen. */
  onChoice: (group: StorefrontFilterGroup, value: string) => void;
  /** An attribute or custom option was turned on or off. */
  onOption: (group: StorefrontFilterGroup, value: string, checked: boolean) => void;
  /** A toggle was turned on or off. */
  onToggle: (group: StorefrontFilterGroup, on: boolean) => void;
  /** The price bounds changed. */
  onPrice: (group: StorefrontPriceFilterGroup, value: PriceRangeValue) => void;
}

/**
 * An id fragment for a group key (`attr.colour` → `attr-colour`).
 *
 * @param key - The key.
 * @returns The fragment.
 */
function idFragment(key: string): string {
  return key.replace(/[^A-Za-z0-9_-]/g, '-');
}

/**
 * The currency's symbol in the storefront's language.
 *
 * The locale comes from the shared props, not the document, so the server
 * render and the browser's hydration draw the same symbol.
 *
 * @param currency - ISO 4217 code.
 * @param locale - The storefront locale (`pt_BR`), or undefined for the default.
 * @returns The symbol.
 */
function currencySymbol(currency: string, locale?: string): string {
  try {
    const lang = undefined === locale || '' === locale ? undefined : locale.replace('_', '-');

    return (
      new Intl.NumberFormat(lang, { style: 'currency', currency })
        .formatToParts(0)
        .find((part) => 'currency' === part.type)?.value ?? currency
    );
  } catch {
    return currency;
  }
}

/**
 * A price group as the price range component takes it.
 *
 * @since 1.0.0
 *
 * @param group - The price group.
 * @param locale - The storefront locale, for the currency symbol.
 * @returns The range.
 */
export function priceRangeFor(
  group: StorefrontPriceFilterGroup,
  locale?: string,
): StorefrontPriceRange {
  let decimals = 2;

  try {
    decimals = subunit(group.currency);
  } catch {
    decimals = 2;
  }

  return {
    min: group.min,
    max: group.max,
    step: group.step,
    from: group.from,
    to: group.to,
    currency: group.currency,
    decimals,
    divisor: 10 ** decimals,
    symbol: currencySymbol(group.currency, locale),
  };
}

/**
 * A filter option as a swatch.
 *
 * @param option - The option.
 * @param selected - Whether it is chosen.
 * @returns The swatch.
 */
function swatchFor(option: StorefrontFilterOption, selected: boolean): StorefrontSwatchOption {
  return {
    value: option.value,
    label: option.label,
    color: option.color ?? null,
    image: option.image ?? null,
    count: option.count,
    meta: null,
    selected,
    disabled: option.disabled,
    soldOut: false,
    reason: null,
  };
}

/**
 * A single-choice group: category, tag or rating.
 *
 * @param props - The group, its id, the chosen value and the handler.
 * @returns The fieldset.
 */
function ChoiceGroup({
  group,
  groupId,
  value,
  onChoice,
}: {
  group: StorefrontFilterGroup & { options: StorefrontFilterOption[] };
  groupId: string;
  value: string;
  onChoice: CatalogFiltersProps['onChoice'];
}): ReactElement {
  const rating = 'rating' === group.type;
  const options: Array<StorefrontFilterOption & { depth?: number }> = [
    {
      value: rating ? '0' : '',
      label: rating ? __('All ratings') : __('All'),
      count: null,
      selected: false,
      disabled: false,
      depth: 0,
    },
    ...group.options,
  ];

  return (
    <fieldset
      className="apui-radio-group ec-filters__options"
      id={groupId}
      data-orientation="vertical"
      data-variant="default"
    >
      <legend data-scope="radio-group" data-part="label" className="ec-filters__legend">
        {group.label}
      </legend>

      <div data-scope="radio-group" data-part="items">
        {options.map((option, index) => (
          <label
            key={`${groupId}-${option.value}`}
            data-scope="radio-group"
            data-part="item"
            className="ec-filters__option"
            data-depth={Math.min(4, Math.max(0, Math.trunc(option.depth ?? 0)))}
            data-disabled={option.disabled ? '' : undefined}
          >
            <span data-scope="radio-group" data-part="box">
              <input
                type="radio"
                data-scope="radio-group"
                data-part="control"
                id={`${groupId}-${index}`}
                name={groupId}
                value={option.value}
                checked={value === option.value}
                disabled={option.disabled}
                onChange={() => onChoice(group, option.value)}
              />
              <span data-scope="radio-group" data-part="indicator" aria-hidden="true" />
            </span>
            <span data-scope="radio-group" data-part="item-text">
              {option.label}
            </span>
            {null !== option.count ? (
              <span data-scope="radio-group" data-part="item-meta" className="ec-filters__count">
                {option.count}
              </span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * The filter groups.
 *
 * @since 1.0.0
 *
 * @param props - The groups, the state and the handlers.
 * @returns The groups.
 */
export function CatalogFilters({
  groups,
  state,
  idPrefix,
  onChoice,
  onOption,
  onToggle,
  onPrice,
}: CatalogFiltersProps): ReactElement {
  const { locale } = useStorefront();
  const control = (group: StorefrontFilterGroup, groupId: string): ReactElement => {
    switch (group.type) {
      case 'category':
      case 'tag':
      case 'rating':
        return (
          <ChoiceGroup
            group={group}
            groupId={groupId}
            value={choiceValue(state, group)}
            onChoice={onChoice}
          />
        );

      case 'price':
        return (
          <PriceRange
            range={priceRangeFor(
              {
                ...group,
                from: state.price_min ?? null,
                to: state.price_max ?? null,
              },
              locale,
            )}
            label={group.label}
            idPrefix={groupId}
            onValueChange={(value) => onPrice(group, value)}
          />
        );

      case 'attribute':
      case 'custom-options':
        return (
          <Swatches
            name={groupId}
            legend={group.label}
            options={group.options.map((option) =>
              swatchFor(option, optionValues(state, group).includes(option.value)),
            )}
            multiple
            idPrefix={groupId}
            onValueChange={(value, checked) => onOption(group, value, checked)}
          />
        );

      default:
        return (
          <Toggle
            id={groupId}
            label={
              null === group.count
                ? group.label
                : __(':label (:count)', { label: group.label, count: group.count })
            }
            size="sm"
            checked={toggleValue(state, group)}
            onCheckedChange={(on) => onToggle(group, on)}
            disabled={group.disabled}
            className="ec-filters__toggle"
          />
        );
    }
  };

  return (
    <div className="ec-filters" data-catalog-filters={idPrefix}>
      {groups.map((group) => {
        const groupId = `${idPrefix}-${idFragment(group.key)}`;

        return (
          <div key={groupId} className="ec-filters__group" data-filter-group={group.key}>
            {control(group, groupId)}
          </div>
        );
      })}
    </div>
  );
}
