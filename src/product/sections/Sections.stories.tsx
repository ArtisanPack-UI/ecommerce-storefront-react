import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';

import {
  emptyReviews,
  pageProps,
  recentlyViewed,
  relatedProducts,
  reviews,
} from '../../../fixtures';
import { RecentlyViewed, RecentlyViewedPlaceholder } from './RecentlyViewed';
import { RelatedProducts } from './RelatedProducts';
import { Reviews } from './Reviews';
import { SoldOutNotice } from './SoldOutNotice';

const meta: Meta = {
  title: 'Product/Sections',
  parameters: { inertiaPage: { props: pageProps({ product: { id: 7 } }) } },
};

export default meta;

type Story = StoryObj;

export const ReviewsPopulated: Story = {
  render: () => <Reviews {...reviews()} productId={7} />,
};
export const ReviewsEmpty: Story = {
  render: () => <Reviews {...emptyReviews()} productId={7} />,
};
export const ReviewsFilteredEmpty: Story = {
  render: () => <Reviews {...emptyReviews({ ratingFilter: 2 })} productId={7} />,
};
export const ReviewsForm: Story = {
  render: () => <Reviews {...reviews({ guest: true })} productId={7} />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Write a review' }));
    await expect(within(canvasElement).getByRole('heading', { level: 3 })).toHaveFocus();
  },
};
export const ReviewsFormErrors: Story = {
  ...ReviewsForm,
  parameters: {
    inertiaPage: {
      props: pageProps({
        product: { id: 7 },
        errors: { review: { rating: 'Choose a rating.', author_name: 'Enter your name.' } },
      }),
    },
  },
};
export const ReviewsSubmitted: Story = {
  render: () => <Reviews {...reviews()} productId={7} reviewSubmitted={{ published: true }} />,
};
export const ReviewsIneligible: Story = {
  render: () => (
    <Reviews
      {...reviews({
        canReview: false,
        reason: 'Sign in to write a review.',
        loginUrl: '#',
        guest: true,
      })}
      productId={7}
    />
  ),
};
export const RelatedLoading: Story = {
  render: () => <RelatedProducts sectionKey="related" type="related" />,
};
export const RelatedLoaded: Story = {
  render: () => <RelatedProducts sectionKey="related" type="related" />,
  parameters: { inertiaPage: { props: pageProps({ product: { id: 7 }, relatedProducts }) } },
};
export const RecentlyViewedLoading: Story = {
  render: () => <RecentlyViewedPlaceholder title="Recently viewed" count={4} />,
};
export const RecentlyViewedLoaded: Story = {
  render: () => <RecentlyViewed data={recentlyViewed} />,
};
export const SoldOut: Story = { render: () => <SoldOutNotice /> };
