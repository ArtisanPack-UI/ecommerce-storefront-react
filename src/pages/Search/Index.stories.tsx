import type { SearchIndexPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { idleSearch, noResultsSearch, pageProps, searchListing } from '../../../fixtures';
import { storefrontLayout } from '../../layout/StorefrontLayout';
import SearchIndex from './Index';

const story = (listing: SearchIndexPageProps['listing']): StoryObj<typeof SearchIndex> => {
  const all = pageProps({ listing });

  return {
    args: all,
    parameters: { inertiaPage: { component: 'EcommerceStorefront/Search/Index', props: all } },
  };
};

const meta: Meta<typeof SearchIndex> = {
  title: 'Pages/Search/Index',
  component: SearchIndex,
  parameters: { layout: 'fullscreen' },
  render: (args) => storefrontLayout(<SearchIndex {...args} />),
};

export default meta;

export const Results = story(searchListing());
export const NoResults = story(noResultsSearch());
export const Idle = story(idleSearch());
export const Unavailable = story(
  searchListing({
    searched: false,
    products: [],
    total: 0,
    groups: [],
    resultsLabel: '',
    emptyState: {
      key: 'unavailable',
      icon: 'triangle-alert',
      title: 'Search is unavailable right now',
      description: 'Try again in a moment, or browse the catalog.',
      tips: [],
    },
  }),
);
export const TermTooLong = story(
  searchListing({
    searched: false,
    products: [],
    total: 0,
    groups: [],
    resultsLabel: '',
    error: 'Search for at most 200 characters.',
  }),
);
