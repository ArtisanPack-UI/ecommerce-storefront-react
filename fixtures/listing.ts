/**
 * Demo listings for the catalog, category, tag and search pages and the
 * header search, in the shapes ecommerce-storefront-inertia's
 * `CatalogListing`, `SearchListing` and `HeaderSearchPresenter` send.
 */

import type {
  StorefrontCatalogHeader,
  StorefrontCatalogListing,
  StorefrontCategoryHeader,
  StorefrontFilterGroup,
  StorefrontHeaderSearchResults,
  StorefrontProductGrid,
  StorefrontSearchListing,
  StorefrontTagHeader,
} from '@artisanpack-ui/ecommerce-storefront-core';

import { image, prices, productCards } from './catalog';
import { SHOP } from './shared';

export const filterGroups: StorefrontFilterGroup[] = [
  {
    key: 'category',
    type: 'category',
    label: 'Category',
    param: 'category',
    options: [
      {
        value: 'clothing',
        label: 'Clothing',
        count: 4,
        selected: false,
        disabled: false,
        depth: 0,
      },
      { value: 'shirts', label: 'Shirts', count: 2, selected: false, disabled: false, depth: 1 },
      { value: 'home', label: 'Home', count: 0, selected: false, disabled: true, depth: 0 },
    ],
  },
  {
    key: 'price',
    type: 'price',
    label: 'Price',
    param: 'price_min',
    min: 0,
    max: 12000,
    step: 100,
    currency: 'USD',
    from: null,
    to: null,
  },
  {
    key: 'attr.colour',
    type: 'attribute',
    attribute: 'colour',
    label: 'Colour',
    param: 'attr[colour][]',
    options: [
      {
        value: 'blue',
        label: 'Blue',
        count: 3,
        selected: false,
        disabled: false,
        color: '#2f6fd6',
        image: null,
      },
      {
        value: 'green',
        label: 'Green',
        count: 2,
        selected: false,
        disabled: false,
        color: '#2e9b57',
        image: null,
      },
    ],
  },
  {
    key: 'in_stock',
    type: 'toggle',
    label: 'In stock only',
    param: 'in_stock',
    count: 3,
    selected: false,
    disabled: false,
  },
  {
    key: 'rating',
    type: 'rating',
    label: 'Customer rating',
    param: 'rating',
    options: [
      { value: '4', label: '4 stars & up', count: 2, selected: false, disabled: false },
      { value: '3', label: '3 stars & up', count: 3, selected: false, disabled: false },
    ],
  },
];

/**
 * A catalog listing.
 *
 * @param overrides - Keys to replace.
 * @returns The listing.
 */
export function catalogListing(
  overrides: Partial<StorefrontCatalogListing> = {},
): StorefrontCatalogListing {
  const products = overrides.products ?? productCards;
  const total = overrides.total ?? products.length;

  return {
    heading: null,
    filterable: true,
    products,
    total,
    pagination: {
      currentPage: 1,
      lastPage: 1,
      perPage: 24,
      total,
      from: 0 === total ? null : 1,
      to: 0 === total ? null : products.length,
      prevUrl: null,
      nextUrl: null,
    },
    sort: 'newest',
    sorts: [
      { value: 'newest', label: 'Newest' },
      { value: 'price_asc', label: 'Price: low to high' },
      { value: 'price_desc', label: 'Price: high to low' },
    ],
    perPage: 24,
    perPageValues: [12, 24, 48],
    currency: 'USD',
    groups: filterGroups,
    activeFilters: [],
    filtered: false,
    state: {},
    urls: { base: SHOP, clear: SHOP },
    addToCartUrl: `${SHOP}/cart/add`,
    ...overrides,
  };
}

/** A listing with two filters on. */
export function filteredListing(
  overrides: Partial<StorefrontCatalogListing> = {},
): StorefrontCatalogListing {
  return catalogListing({
    activeFilters: [
      {
        group: 'category',
        value: null,
        label: 'Clothing',
        removeUrl: `${SHOP}?attr%5Bcolour%5D%5B0%5D=blue`,
      },
      {
        group: 'attr.colour',
        value: 'blue',
        label: 'Colour: Blue',
        removeUrl: `${SHOP}?category=clothing`,
      },
    ],
    filtered: true,
    state: { category: 'clothing', attr: { colour: ['blue'] } },
    ...overrides,
  });
}

export const catalogHeader: StorefrontCatalogHeader = {
  title: 'All products',
  description: 'Goods for slow mornings, made to last.',
  breadcrumbs: [
    { label: 'Shop', url: SHOP },
    { label: 'All products', url: null },
  ],
};

export const categoryHeader: StorefrontCategoryHeader = {
  id: 7,
  name: 'Clothing',
  url: `${SHOP}/category/clothing`,
  description: '<p>Linen and wool for every season.</p>',
  image: { ...image('Clothing', 20), width: 1200, height: 800 },
  breadcrumbs: [
    { label: 'Shop', url: SHOP },
    { label: 'Clothing', url: null },
  ],
  subcategories: [
    { id: 8, name: 'Shirts', url: `${SHOP}/category/clothing/shirts` },
    { id: 9, name: 'Accessories', url: `${SHOP}/category/clothing/accessories` },
  ],
};

export const tagHeader: StorefrontTagHeader = {
  id: 3,
  name: 'Gift ideas',
  breadcrumbs: [
    { label: 'Shop', url: SHOP },
    { label: 'Gift ideas', url: null },
  ],
};

/**
 * A search listing.
 *
 * @param overrides - Keys to replace.
 * @returns The listing.
 */
export function searchListing(
  overrides: Partial<StorefrontSearchListing> = {},
): StorefrontSearchListing {
  const base = catalogListing({
    products: productCards.slice(0, 2),
    urls: { base: `${SHOP}/search`, clear: `${SHOP}/search?q=linen` },
    state: { q: 'linen' },
    sort: 'relevance',
  });

  return {
    ...base,
    term: 'linen',
    searched: true,
    suggestions: [],
    resultsLabel: '2 results',
    emptyState: {
      key: 'no-results',
      icon: 'search',
      title: 'No results for “linen”',
      description: 'Check the spelling or try a broader term.',
      tips: ['Check the spelling.', 'Try fewer words.'],
    },
    error: null,
    browseUrl: SHOP,
    ...overrides,
  };
}

/** A search with no results and "Did you mean" suggestions. */
export function noResultsSearch(): StorefrontSearchListing {
  return searchListing({
    term: 'lenin',
    state: { q: 'lenin' },
    products: [],
    total: 0,
    groups: [],
    resultsLabel: '0 results',
    suggestions: [{ term: 'linen', url: `${SHOP}/search?q=linen` }],
    emptyState: {
      key: 'no-results',
      icon: 'search',
      title: 'No results for “lenin”',
      description: 'Check the spelling or try a broader term.',
      tips: ['Check the spelling.', 'Try fewer words.'],
    },
  });
}

/** The search page before a search. */
export function idleSearch(): StorefrontSearchListing {
  return searchListing({
    term: '',
    state: {},
    searched: false,
    products: [],
    total: 0,
    groups: [],
    resultsLabel: '',
    emptyState: {
      key: 'idle',
      icon: 'search',
      title: 'Search the store',
      description: 'Type a product name, a category or a keyword.',
      tips: [],
    },
  });
}

export const productGrid: StorefrontProductGrid = {
  heading: 'Featured',
  columns: 4,
  currency: 'USD',
  showPrice: true,
  showRating: true,
  showAddToCart: true,
  products: productCards,
  addToCartUrl: `${SHOP}/cart/add`,
};

export const headerSearchResults: StorefrontHeaderSearchResults = {
  term: 'lin',
  state: 'results',
  error: null,
  products: [
    {
      id: 1,
      name: 'Linen shirt',
      parts: [
        { text: 'Lin', match: true },
        { text: 'en shirt', match: false },
      ],
      category: 'Clothing',
      url: `${SHOP}/products/linen-shirt`,
      image: { url: image('Linen shirt').url, srcset: null, alt: 'Linen shirt' },
      price: prices.regular,
    },
    {
      id: 5,
      name: 'Linen napkins',
      parts: [
        { text: 'Lin', match: true },
        { text: 'en napkins', match: false },
      ],
      category: null,
      url: `${SHOP}/products/linen-napkins`,
      image: null,
      price: prices.sale,
    },
  ],
  categories: [
    {
      id: 10,
      name: 'Linen shirts',
      parts: [
        { text: 'Lin', match: true },
        { text: 'en shirts', match: false },
      ],
      url: `${SHOP}/category/linen-shirts`,
    },
  ],
  total: 7,
  searchUrl: `${SHOP}/search`,
  allUrl: `${SHOP}/search?q=lin`,
};
