import { describe, expect, it } from 'vitest';

import { filterGroups } from '../../fixtures';
import {
  buildQuery,
  choiceValue,
  listingUrl,
  optionValues,
  toggleValue,
  withChoice,
  withOption,
  withPrice,
  withToggle,
} from '../../src';

const group = (key: string) => filterGroups.find((item) => item.key === key)!;
const custom = {
  key: 'material',
  type: 'custom-options' as const,
  label: 'Material',
  param: 'f[material][]',
  options: [],
};
const customToggle = {
  key: 'gift',
  type: 'custom-toggle' as const,
  label: 'Gift',
  param: 'f[gift]',
  count: null,
  selected: false,
  disabled: false,
};

describe('listing URLs', () => {
  it("builds the query PHP's http_build_query would", () => {
    expect(
      buildQuery({ sort: 'price_asc', attr: { colour: ['blue', 'red'] }, f: { gift: '1' } }),
    ).toBe('sort=price_asc&attr%5Bcolour%5D%5B0%5D=blue&attr%5Bcolour%5D%5B1%5D=red&f%5Bgift%5D=1');
  });

  it('leaves the query string off an empty state', () => {
    expect(listingUrl('/shop', {})).toBe('/shop');
    expect(listingUrl('/shop', { page: 2, q: 'a b' })).toBe('/shop?page=2&q=a%20b');
  });
});

describe('filter state', () => {
  it('sets and clears single-choice groups', () => {
    const state = withChoice({}, group('category'), 'shirts');

    expect(state).toEqual({ category: 'shirts' });
    expect(choiceValue(state, group('category'))).toBe('shirts');
    expect(withChoice(state, group('category'), '')).toEqual({});
    expect(withChoice({}, group('rating'), '4')).toEqual({ rating: 4 });
    expect(withChoice({ rating: 4 }, group('rating'), '0')).toEqual({});
    expect(choiceValue({}, group('rating'))).toBe('0');
    const tag = { key: 'tag', type: 'tag' as const, label: 'Tag', param: 'tag', options: [] };

    expect(withChoice({}, tag, 'gifts')).toEqual({ tag: 'gifts' });
    expect(choiceValue({ tag: 'gifts' }, tag)).toBe('gifts');
    expect(withChoice({ tag: 'gifts' }, tag, '')).toEqual({});
  });

  it('turns attribute and custom options on and off', () => {
    const on = withOption({}, group('attr.colour'), 'blue', true);

    expect(on).toEqual({ attr: { colour: ['blue'] } });
    expect(optionValues(on, group('attr.colour'))).toEqual(['blue']);
    expect(withOption(on, group('attr.colour'), 'blue', false)).toEqual({});

    const material = withOption({}, custom, 'linen', true);

    expect(material).toEqual({ f: { material: ['linen'] } });
    expect(optionValues(material, custom)).toEqual(['linen']);
    expect(withOption(material, custom, 'linen', false)).toEqual({});
  });

  it('turns toggles on and off', () => {
    const on = withToggle({}, group('in_stock'), true);

    expect(on).toEqual({ in_stock: '1' });
    expect(toggleValue(on, group('in_stock'))).toBe(true);
    expect(withToggle(on, group('in_stock'), false)).toEqual({});
    expect(withToggle({}, customToggle, true)).toEqual({ f: { gift: '1' } });
    expect(toggleValue({ f: { gift: '1' } }, customToggle)).toBe(true);
    expect(withToggle({ f: { gift: '1' } }, customToggle, false)).toEqual({});
  });

  it('sets the price bounds with their currency, or clears them', () => {
    expect(withPrice({}, 2000, null, 'USD')).toEqual({ price_min: 2000, price_currency: 'USD' });
    expect(withPrice({ price_min: 2000, price_currency: 'USD' }, null, null, 'USD')).toEqual({});
  });

  it('leaves state alone for a group of another kind', () => {
    expect(withOption({ sort: 'x' }, group('category'), 'a', true)).toEqual({ sort: 'x' });
    expect(withToggle({ sort: 'x' }, group('category'), true)).toEqual({ sort: 'x' });
    expect(choiceValue({}, group('in_stock'))).toBe('');
    expect(toggleValue({}, group('category'))).toBe(false);
  });
});
