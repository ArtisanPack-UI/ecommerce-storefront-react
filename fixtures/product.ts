/**
 * Product page demo data: the page's props, each purchase form's props, the
 * reviews, related products and recently viewed rows, shaped like the
 * ecommerce-storefront-inertia presenters' output.
 */

import type {
  ProductShowProps,
  StorefrontBundledFormProps,
  StorefrontDigitalFormProps,
  StorefrontGroupedFormProps,
  StorefrontMoney,
  StorefrontOptionsFormProps,
  StorefrontProductReviews,
  StorefrontPurchaseFormBase,
  StorefrontRecentlyViewed,
  StorefrontRelatedProducts,
  StorefrontSimpleFormProps,
  StorefrontVariableFormProps,
} from '@artisanpack-ui/ecommerce-storefront-core';

import { galleryItems, image, prices, productCards, rating, stock } from './catalog';
import { SHOP } from './shared';

export const PRODUCT_URL = `${SHOP}/products/linen-shirt`;

export function money(amount: number, currency = 'USD'): StorefrontMoney {
  const formatted = `$${(amount / 100).toFixed(2)}`;

  return {
    amount,
    currency,
    formatted,
    magnitude: formatted,
    negative: false,
    equivalent: null,
  };
}

/** The props every purchase form shares. */
export function formBase(
  overrides: Partial<StorefrontPurchaseFormBase> = {},
): StorefrontPurchaseFormBase {
  return {
    productId: 7,
    addUrl: '/shop/products/linen-shirt/cart',
    optionsUrl: '/shop/products/linen-shirt/options',
    showQuantity: true,
    quantity: 1,
    maxQuantity: 99,
    canAdd: true,
    blockedReason: null,
    unitPrice: money(4800),
    actions: [],
    backInStock: null,
    ...overrides,
  };
}

export const backInStock = {
  title: 'This product is sold out',
  email: '',
  emailLocked: false,
  url: '/shop/products/linen-shirt/notify',
  variantId: null,
};

export function simpleForm(
  overrides: Partial<StorefrontSimpleFormProps> = {},
): StorefrontSimpleFormProps {
  return formBase(overrides);
}

export function variableForm(
  overrides: Partial<StorefrontVariableFormProps> = {},
): StorefrontVariableFormProps {
  return {
    ...formBase(),
    groups: [
      {
        id: 1,
        label: 'Color',
        control: 'swatches',
        placeholder: 'Select a color',
        options: [
          {
            value: '11',
            label: 'Blue',
            swatch: '#2563eb',
            selected: true,
            disabled: false,
            soldOut: false,
            reason: null,
          },
          {
            value: '12',
            label: 'Green',
            swatch: '#16a34a',
            selected: false,
            disabled: false,
            soldOut: false,
            reason: null,
          },
          {
            value: '13',
            label: 'Red',
            swatch: '#dc2626',
            selected: false,
            disabled: true,
            soldOut: true,
            reason: 'Out of stock',
          },
        ],
      },
      {
        id: 2,
        label: 'Size',
        control: 'select',
        placeholder: 'Select a size',
        options: [
          {
            value: '21',
            label: 'Small',
            swatch: null,
            selected: false,
            disabled: false,
            soldOut: false,
            reason: null,
          },
          {
            value: '22',
            label: 'Medium',
            swatch: null,
            selected: false,
            disabled: false,
            soldOut: false,
            reason: null,
          },
          {
            value: '23',
            label: 'Large',
            swatch: null,
            selected: false,
            disabled: true,
            soldOut: false,
            reason: 'Not available with your other choices',
          },
        ],
      },
    ],
    selected: { '1': 11 },
    variantId: null,
    matrix: [
      { variantId: 101, attributeValueIds: [11, 21], available: true, priced: true },
      { variantId: 102, attributeValueIds: [11, 22], available: true, priced: true },
      { variantId: 103, attributeValueIds: [12, 21], available: true, priced: true },
    ],
    soldOutSelectable: true,
    missingChoice: { '2': 'Choose a size to add this to your cart.' },
    selectionNotice: null,
    canAdd: false,
    blockedReason: 'Choose a size to add this to your cart.',
    ...overrides,
  };
}

export function groupedForm(
  overrides: Partial<StorefrontGroupedFormProps> = {},
): StorefrontGroupedFormProps {
  return {
    ...formBase({ showQuantity: false, unitPrice: null }),
    rows: [
      {
        id: 31,
        name: 'Enamel mug',
        price: { ...prices.regular, amount: '$9.00' },
        unitPrice: money(900),
        stock: stock.inStock,
        buyable: true,
      },
      {
        id: 32,
        name: 'Linen napkins',
        price: { ...prices.regular, amount: '$12.00' },
        unitPrice: money(1200),
        stock: stock.inStock,
        buyable: true,
      },
      {
        id: 33,
        name: 'Picnic blanket',
        price: prices.regular,
        unitPrice: money(4800),
        stock: stock.outOfStock,
        buyable: false,
      },
    ],
    ...overrides,
  };
}

export function bundledForm(
  overrides: Partial<StorefrontBundledFormProps> = {},
): StorefrontBundledFormProps {
  return {
    ...formBase({ unitPrice: money(2500) }),
    items: [
      { id: 41, name: 'Enamel mug', quantity: 2 },
      { id: 42, name: 'Linen napkins', quantity: 1 },
    ],
    total: money(2500),
    saving: money(1500),
    ...overrides,
  };
}

export function digitalForm(
  overrides: Partial<StorefrontDigitalFormProps> = {},
): StorefrontDigitalFormProps {
  return {
    ...formBase({ unitPrice: money(1500) }),
    notes: ['Instant download after checkout', 'PDF, 24 pages'],
    licenseTypes: [
      { value: 'personal', label: 'Personal' },
      { value: 'commercial', label: 'Commercial' },
    ],
    licenseType: '',
    ...overrides,
  };
}

export function optionsForm(
  overrides: Partial<StorefrontOptionsFormProps> = {},
): StorefrontOptionsFormProps {
  return {
    ...formBase(),
    fields: [
      {
        type: 'text',
        name: 'engraving',
        id: 'ec-option-engraving',
        label: 'Engraving',
        options: [],
        required: false,
        default: '',
        help: 'Up to 12 characters.',
        meta: {},
        maxLength: 12,
        visibleWhen: [],
        disables: {},
        cards: false,
      },
      {
        type: 'select',
        name: 'wrap',
        id: 'ec-option-wrap',
        label: 'Gift wrap',
        options: [
          {
            value: 'none',
            label: 'None',
            hint: null,
            delta: null,
            image: null,
            swatch: null,
            disabled: false,
            reason: null,
          },
          {
            value: 'paper',
            label: 'Paper',
            hint: null,
            delta: '+$3.00',
            image: null,
            swatch: null,
            disabled: false,
            reason: null,
          },
        ],
        required: true,
        default: 'none',
        help: null,
        meta: {},
        maxLength: null,
        visibleWhen: [],
        disables: {},
        cards: false,
      },
      {
        type: 'radio',
        name: 'finish',
        id: 'ec-option-finish',
        label: 'Finish',
        options: [
          {
            value: 'matte',
            label: 'Matte',
            hint: 'Soft feel',
            delta: null,
            image: null,
            swatch: null,
            disabled: false,
            reason: null,
          },
          {
            value: 'gloss',
            label: 'Gloss',
            hint: null,
            delta: '+$5.00',
            image: null,
            swatch: null,
            disabled: false,
            reason: null,
          },
        ],
        required: true,
        default: 'matte',
        help: null,
        meta: {},
        maxLength: null,
        visibleWhen: [],
        disables: {},
        cards: false,
      },
      {
        type: 'swatch',
        name: 'thread',
        id: 'ec-option-thread',
        label: 'Thread',
        options: [
          {
            value: 'gold',
            label: 'Gold',
            hint: null,
            delta: null,
            image: null,
            swatch: '#d4a017',
            disabled: false,
            reason: null,
          },
          {
            value: 'silver',
            label: 'Silver',
            hint: null,
            delta: null,
            image: null,
            swatch: '#c0c0c0',
            disabled: false,
            reason: null,
          },
        ],
        required: false,
        default: null,
        help: 'Shows on the cuff.',
        meta: {},
        maxLength: null,
        visibleWhen: [],
        disables: {},
        cards: false,
      },
      {
        type: 'checkbox',
        name: 'rush',
        id: 'ec-option-rush',
        label: 'Rush order',
        options: [],
        required: false,
        default: false,
        help: null,
        meta: {},
        maxLength: null,
        visibleWhen: [],
        disables: {},
        cards: false,
      },
      {
        type: 'info',
        name: 'contents',
        id: 'ec-option-contents',
        label: 'In the box',
        options: [],
        required: false,
        default: null,
        help: null,
        meta: { items: [{ quantity: 2, name: 'Mug' }] },
        maxLength: null,
        visibleWhen: [],
        disables: {},
        cards: false,
      },
    ],
    values: { engraving: '', wrap: 'none', finish: 'matte', thread: null, rush: false },
    separately: false,
    reactive: true,
    showsQuote: true,
    quotedPrice: '$48.00',
    ...overrides,
  };
}

export function reviews(
  overrides: Partial<StorefrontProductReviews> = {},
): StorefrontProductReviews {
  return {
    histogram: [
      { stars: 5, count: 7, percent: 58 },
      { stars: 4, count: 3, percent: 25 },
      { stars: 3, count: 1, percent: 8 },
      { stars: 2, count: 0, percent: 0 },
      { stars: 1, count: 1, percent: 8 },
    ],
    total: 12,
    average: 4.3,
    summary: rating(4.3, 12, '#reviews'),
    ratingFilter: null,
    reviews: [
      {
        id: 1,
        rating: 5,
        title: 'Lovely fabric',
        body: 'Soft and breathable.',
        author: 'Sam',
        verifiedPurchase: true,
        date: '2026-10-01T10:00:00+00:00',
        dateLabel: 'October 1, 2026',
      },
      {
        id: 2,
        rating: 4,
        title: null,
        body: 'Runs a little large.',
        author: 'Alex',
        verifiedPurchase: false,
        date: '2026-09-12T10:00:00+00:00',
        dateLabel: 'September 12, 2026',
      },
    ],
    pagination: { currentPage: 1, lastPage: 2, perPage: 10, total: 12, pageName: 'reviews-page' },
    canReview: true,
    reason: null,
    loginUrl: null,
    guest: false,
    honeypotName: 'website',
    submitUrl: '/shop/products/linen-shirt/reviews',
    ...overrides,
  };
}

export function emptyReviews(
  overrides: Partial<StorefrontProductReviews> = {},
): StorefrontProductReviews {
  return reviews({
    histogram: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, percent: 0 })),
    total: 0,
    average: 0,
    summary: rating(0, 0),
    reviews: [],
    pagination: { currentPage: 1, lastPage: 1, perPage: 10, total: 0, pageName: 'reviews-page' },
    ...overrides,
  });
}

export const relatedProducts: Record<string, StorefrontRelatedProducts> = {
  upsells: {
    type: 'upsell',
    title: 'You may also like',
    columns: 4,
    products: productCards.slice(0, 3),
  },
  related: { type: 'related', title: 'Related products', columns: 4, products: productCards },
};

export const recentlyViewed: StorefrontRecentlyViewed = {
  title: 'Recently viewed',
  columns: 4,
  products: productCards.slice(0, 3).map(({ id, name, url, image: picture, price }) => ({
    id,
    name,
    url,
    image: picture,
    price,
  })),
};

/** The product page's own props (a simple product in stock). */
export function productShow(overrides: Partial<ProductShowProps> = {}): ProductShowProps {
  return {
    product: {
      id: 7,
      name: 'Linen shirt',
      slug: 'linen-shirt',
      url: PRODUCT_URL,
      sku: 'LIN-001',
      rating: rating(4.3, 12, '#reviews'),
    },
    variantId: null,
    gallery: {
      name: 'Linen shirt',
      items: galleryItems,
      active: 0,
      thumbnails: 'bottom',
      zoom: true,
    },
    price: prices.regular,
    stock: stock.inStock,
    shortDescription: '<p>A breezy shirt in washed linen.</p>',
    description: '<p>Cut from European flax.</p>',
    specifications: [
      { label: 'Material', value: '100% linen' },
      { label: 'Care', value: 'Machine wash cold' },
    ],
    shippingReturns: '<p>Free returns within 30 days.</p>',
    category: { id: 2, name: 'Shirts', url: `${SHOP}/category/clothing/shirts` },
    breadcrumbs: [
      { label: 'Shop', url: SHOP },
      { label: 'Shirts', url: `${SHOP}/category/clothing/shirts` },
      { label: 'Linen shirt', url: null },
    ],
    highlights: [{ icon: 'truck', title: 'Free shipping over $75.00', description: null }],
    form: { component: 'simple', props: simpleForm() },
    soldOut: null,
    sections: [
      {
        key: 'reviews',
        component: 'reviews',
        props: reviews() as unknown as Record<string, unknown>,
      },
      { key: 'upsells', component: 'related-products', props: { type: 'upsell' } },
      { key: 'related', component: 'related-products', props: { type: 'related' } },
    ],
    relatedProducts,
    feedback: {
      openCart: false,
      announcement: null,
      notifySubscribed: false,
      reviewSubmitted: null,
    },
    ...overrides,
  };
}

export const productImage = image('Linen shirt');
