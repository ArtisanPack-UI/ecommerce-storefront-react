import type { Meta, StoryObj } from '@storybook/react-vite';

import { headerSearchResults, pageProps, SHOP } from '../../fixtures';
import { HeaderSearch } from './HeaderSearch';

const meta: Meta<typeof HeaderSearch> = {
  title: 'Search/HeaderSearch',
  component: HeaderSearch,
  parameters: { layout: 'padded', inertiaPage: { props: pageProps() } },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420, minHeight: 420 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof HeaderSearch>;

const empty = { ...headerSearchResults, products: [], categories: [], total: 0, allUrl: null };

export const Idle: Story = {};
export const Results: Story = {
  args: { defaultQuery: 'lin', defaultResults: headerSearchResults, defaultOpen: true },
};
export const Loading: Story = {
  args: {
    defaultQuery: 'lin',
    defaultResults: headerSearchResults,
    defaultOpen: true,
    defaultLoading: true,
  },
};
export const NoMatches: Story = {
  args: { defaultQuery: 'zzz', defaultResults: { ...empty, term: 'zzz' }, defaultOpen: true },
};
export const Throttled: Story = {
  args: {
    defaultQuery: 'lin',
    defaultResults: { ...empty, state: 'throttled', allUrl: `${SHOP}/search?q=lin` },
    defaultOpen: true,
  },
};
export const Failed: Story = {
  args: { defaultQuery: 'lin', defaultResults: { ...empty, state: 'failed' }, defaultOpen: true },
};
export const WithoutShortcut: Story = {
  parameters: {
    inertiaPage: { props: pageProps({}, { search: { url: `${SHOP}/search`, shortcut: false } }) },
  },
};
