import { describe, expect, it } from 'vitest';

import { shopperAddress } from '../../fixtures';
import { addressLines, shipToLine, stepUrl } from '../../src';
import { checkoutUrls } from '../../fixtures';

describe('addressLines', () => {
  it('draws an address as display lines', () => {
    expect(
      addressLines({ ...shopperAddress, company: 'Engines Ltd', address2: 'Suite 4' }),
    ).toEqual([
      'Ada Lovelace',
      'Engines Ltd',
      '12 Analytical Way',
      'Suite 4',
      'Portland, OR 97201',
      'US',
    ]);
  });

  it('leaves out what is empty', () => {
    expect(addressLines({ city: ' ', region: 'Bavaria', country_code: 'DE' })).toEqual([
      'Bavaria',
      'DE',
    ]);
    expect(addressLines({})).toEqual([]);
  });
});

describe('shipToLine', () => {
  it('puts the street, city, region and postcode on one line', () => {
    expect(shipToLine(shopperAddress)).toBe('12 Analytical Way, Portland, OR 97201');
    expect(shipToLine({ country_code: 'US' })).toBe('');
  });
});

describe('stepUrl', () => {
  it('adds the step to the checkout URL', () => {
    expect(stepUrl(checkoutUrls, 'review')).toBe('https://shop.test/shop/checkout?step=review');
    expect(stepUrl({ ...checkoutUrls, checkout: '/shop/checkout' }, 'review')).toBe(
      '/shop/checkout?step=review',
    );
    expect(stepUrl({ ...checkoutUrls, checkout: null }, 'review')).toBeNull();
  });
});
