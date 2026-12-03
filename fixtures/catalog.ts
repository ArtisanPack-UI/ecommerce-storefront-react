/**
 * Demo catalog data for the stories and tests: product cards, prices,
 * stock, ratings, category tiles, gallery images and option choices, in the
 * shapes the ecommerce-storefront-inertia presenters send.
 */

import type {
  StorefrontAddressForm,
  StorefrontCategoryTile,
  StorefrontChoiceCardOption,
  StorefrontGalleryItem,
  StorefrontImage,
  StorefrontPrice,
  StorefrontPriceRange,
  StorefrontProductCard,
  StorefrontRatingSummary,
  StorefrontStockStatus,
  StorefrontSwatchOption,
} from '@artisanpack-ui/ecommerce-storefront-core';

import { SHOP } from './shared';

/** An inline SVG image, so stories and tests need no network. */
export function placeholderImage(label: string, hue = 210): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="hsl(${hue} 30% 85%)"/><text x="300" y="310" font-family="sans-serif" font-size="40" text-anchor="middle" fill="hsl(${hue} 30% 30%)">${label}</text></svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function image(label: string, hue = 210): StorefrontImage {
  return { url: placeholderImage(label, hue), srcset: null, alt: label, width: 600, height: 600 };
}

export const prices: Record<
  'regular' | 'sale' | 'range' | 'rangeSale' | 'free' | 'taxed' | 'unavailable',
  StorefrontPrice
> = {
  regular: {
    kind: 'regular',
    amount: '$48.00',
    was: null,
    min: null,
    max: null,
    onSale: false,
    percentOff: null,
    taxNote: null,
    currency: 'USD',
  },
  sale: {
    kind: 'sale',
    amount: '$36.00',
    was: '$48.00',
    min: null,
    max: null,
    onSale: true,
    percentOff: 25,
    taxNote: null,
    currency: 'USD',
  },
  range: {
    kind: 'range',
    amount: null,
    was: null,
    min: '$24.00',
    max: '$32.00',
    onSale: false,
    percentOff: null,
    taxNote: null,
    currency: 'USD',
  },
  rangeSale: {
    kind: 'range',
    amount: null,
    was: null,
    min: '$18.00',
    max: '$32.00',
    onSale: true,
    percentOff: null,
    taxNote: null,
    currency: 'USD',
  },
  free: {
    kind: 'free',
    amount: '$0.00',
    was: null,
    min: null,
    max: null,
    onSale: false,
    percentOff: null,
    taxNote: null,
    currency: 'USD',
  },
  taxed: {
    kind: 'regular',
    amount: '€48,00',
    was: null,
    min: null,
    max: null,
    onSale: false,
    percentOff: null,
    taxNote: 'incl. VAT',
    currency: 'EUR',
  },
  unavailable: {
    kind: 'unavailable',
    amount: null,
    was: null,
    min: null,
    max: null,
    onSale: false,
    percentOff: null,
    taxNote: null,
    currency: null,
  },
};

export const stock: Record<
  'inStock' | 'lowStock' | 'backorder' | 'outOfStock',
  StorefrontStockStatus
> = {
  inStock: {
    status: 'in_stock',
    quantity: null,
    label: 'In stock',
    icon: 'circle-check',
    color: 'success',
    purchasable: true,
  },
  lowStock: {
    status: 'low_stock',
    quantity: 3,
    label: 'Only 3 left',
    icon: 'circle-alert',
    color: 'warning',
    purchasable: true,
  },
  backorder: {
    status: 'backorder',
    quantity: null,
    label: 'Available on backorder',
    icon: 'clock',
    color: 'info',
    purchasable: true,
  },
  outOfStock: {
    status: 'out_of_stock',
    quantity: 0,
    label: 'Out of stock',
    icon: 'x',
    color: 'error',
    purchasable: false,
  },
};

export function rating(
  value: number,
  count: number,
  href: string | null = null,
): StorefrontRatingSummary {
  const formatted = String(Math.round(value * 10) / 10);
  const countText = 1 === count ? '1 review' : `${count} reviews`;

  return {
    rating: value,
    formatted,
    stars: Math.round(value),
    starValue: Math.round(value * 2) / 2,
    count,
    countText,
    compactCount: `(${count})`,
    spokenLabel: `Rated ${formatted} out of 5, ${countText}`,
    href,
  };
}

export function productCard(overrides: Partial<StorefrontProductCard> = {}): StorefrontProductCard {
  return {
    id: 1,
    name: 'Linen shirt',
    url: `${SHOP}/products/linen-shirt`,
    image: image('Linen shirt'),
    category: 'Clothing',
    price: prices.regular,
    onSale: false,
    stock: stock.inStock,
    soldOut: false,
    rating: rating(4.5, 12, `${SHOP}/products/linen-shirt#reviews`),
    cta: 'add',
    badges: [],
    actions: [],
    headingLevel: 3,
    ...overrides,
  };
}

export const productCards: StorefrontProductCard[] = [
  productCard(),
  productCard({
    id: 2,
    name: 'Wool socks, 3-pack',
    url: `${SHOP}/products/wool-socks`,
    image: image('Wool socks', 30),
    price: prices.sale,
    onSale: true,
    stock: stock.lowStock,
    rating: rating(4, 3),
    badges: ['New'],
  }),
  productCard({
    id: 3,
    name: 'Canvas tote',
    url: `${SHOP}/products/canvas-tote`,
    image: null,
    category: null,
    price: prices.range,
    rating: rating(0, 0),
    cta: 'options',
  }),
  productCard({
    id: 4,
    name: 'Ceramic mug',
    url: `${SHOP}/products/ceramic-mug`,
    image: image('Ceramic mug', 140),
    category: 'Home',
    stock: stock.outOfStock,
    soldOut: true,
    cta: 'sold_out',
  }),
];

export const categoryTiles: StorefrontCategoryTile[] = [
  {
    id: 1,
    name: 'Clothing',
    url: `${SHOP}/category/clothing`,
    image: { ...image('Clothing'), full: placeholderImage('Clothing') },
    count: 12,
  },
  { id: 2, name: 'Home', url: `${SHOP}/category/home`, image: null, count: 1 },
  {
    id: 3,
    name: 'Archive',
    url: null,
    image: { ...image('Archive', 300), full: placeholderImage('Archive', 300) },
    count: 0,
  },
];

export const galleryItems: StorefrontGalleryItem[] = [
  { ...image('Front', 210), key: 'front', mediaId: 1, full: placeholderImage('Front', 210) },
  { ...image('Back', 30), key: 'back', mediaId: 2, full: placeholderImage('Back', 30) },
  { ...image('Detail', 140), key: 'detail', mediaId: 3, full: placeholderImage('Detail', 140) },
];

export const swatchOptions: StorefrontSwatchOption[] = [
  {
    value: 'sand',
    label: 'Sand',
    color: '#d8c3a5',
    image: null,
    count: null,
    meta: null,
    selected: true,
    disabled: false,
    soldOut: false,
    reason: null,
  },
  {
    value: 'sage',
    label: 'Sage',
    color: '#8a9a5b',
    image: null,
    count: null,
    meta: null,
    selected: false,
    disabled: false,
    soldOut: false,
    reason: null,
  },
  {
    value: 'navy',
    label: 'Navy',
    color: '#1f2a44',
    image: null,
    count: null,
    meta: null,
    selected: false,
    disabled: true,
    soldOut: true,
    reason: 'Sold out',
  },
];

export const sizeOptions: StorefrontSwatchOption[] = [
  {
    value: 's',
    label: 'S',
    color: null,
    image: null,
    count: 4,
    meta: null,
    selected: false,
    disabled: false,
    soldOut: false,
    reason: null,
  },
  {
    value: 'm',
    label: 'M',
    color: null,
    image: null,
    count: 9,
    meta: null,
    selected: false,
    disabled: false,
    soldOut: false,
    reason: null,
  },
  {
    value: 'l',
    label: 'L',
    color: null,
    image: null,
    count: 2,
    meta: '+$4.00',
    selected: false,
    disabled: false,
    soldOut: false,
    reason: null,
  },
];

export const choiceOptions: StorefrontChoiceCardOption[] = [
  {
    value: 'standard',
    label: 'Standard',
    hint: '3–5 business days',
    meta: '$5.00',
    image: null,
    selected: true,
    disabled: false,
    reason: null,
  },
  {
    value: 'express',
    label: 'Express',
    hint: '1–2 business days',
    meta: '$15.00',
    image: null,
    selected: false,
    disabled: false,
    reason: null,
  },
  {
    value: 'pickup',
    label: 'Store pickup',
    hint: null,
    meta: 'Free',
    image: null,
    selected: false,
    disabled: true,
    reason: 'Not available for this address',
  },
];

export const priceRange: StorefrontPriceRange = {
  min: 0,
  max: 20000,
  step: 100,
  from: 2000,
  to: null,
  currency: 'USD',
  decimals: 2,
  divisor: 100,
  symbol: '$',
};

export const addressForm: StorefrontAddressForm = {
  countries: [
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'GB', label: 'United Kingdom' },
  ],
  fields: [
    {
      name: 'first_name',
      label: 'First name',
      autocomplete: 'given-name',
      required: false,
      wide: false,
    },
    {
      name: 'last_name',
      label: 'Last name',
      autocomplete: 'family-name',
      required: false,
      wide: false,
    },
    {
      name: 'company',
      label: 'Company',
      autocomplete: 'organization',
      required: false,
      wide: true,
    },
    { name: 'phone', label: 'Phone', autocomplete: 'tel', required: false, wide: true },
    {
      name: 'address1',
      label: 'Address',
      autocomplete: 'address-line1',
      required: true,
      wide: true,
    },
    {
      name: 'address2',
      label: 'Apartment, suite, etc.',
      autocomplete: 'address-line2',
      required: false,
      wide: true,
    },
    { name: 'city', label: 'City', autocomplete: 'address-level2', required: true, wide: false },
  ],
  format: {
    country: 'US',
    regions: [
      { value: 'CA', label: 'California' },
      { value: 'NY', label: 'New York' },
    ],
    regionLabel: 'State',
    postcodeLabel: 'ZIP code',
    postcodeRequired: true,
    postcodeHint: null,
  },
};

export const address = {
  lines: ['Ada Lovelace', '12 Analytical Way', 'London NW1 6XE', 'United Kingdom'],
  phone: '+44 20 7946 0000',
};
