import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { emptyReviews, recentlyViewed, relatedProducts, reviews } from '../../fixtures';
import {
  RecentlyViewed,
  RelatedProducts,
  Reviews,
  SoldOutNotice,
  getRegistries,
  registerProductBuiltIns,
  relatedHeading,
} from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Reviews', () => {
  it('draws the average, the breakdown and the list', () => {
    renderWithPage(<Reviews {...reviews()} productId={7} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Customer reviews' })).toBeInTheDocument();
    expect(document.querySelector('.ec-reviews__average')).toHaveTextContent('4.3');
    expect(screen.getAllByText('12 reviews').length).toBeGreaterThan(0);

    const breakdown = screen.getByRole('list', { name: 'Rating breakdown' });
    const twoStars = within(breakdown).getByRole('button', { name: /2 stars: 0 reviews/ });

    expect(twoStars).toBeDisabled();
    expect(twoStars).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('heading', { level: 3, name: 'Lovely fabric' })).toBeInTheDocument();
    expect(screen.getByText('Verified purchase')).toBeInTheDocument();
    expect(screen.getByText('October 1, 2026')).toHaveAttribute(
      'datetime',
      '2026-10-01T10:00:00+00:00',
    );
  });

  it('filters by a rating and clears the filter', async () => {
    const get = vi.spyOn(router, 'get');
    const { unmount } = renderWithPage(<Reviews {...reviews()} productId={7} />, {
      url: '/shop/products/linen-shirt?reviews-page=2',
    });

    await userEvent.click(screen.getByRole('button', { name: /5 stars: 7 reviews/ }));

    expect(get).toHaveBeenCalledWith(
      '/shop/products/linen-shirt?review-rating=5',
      {},
      expect.objectContaining({ only: ['sections'], preserveScroll: true }),
    );
    unmount();

    renderWithPage(<Reviews {...reviews({ ratingFilter: 5 })} productId={7} />, {
      url: '/shop/products/linen-shirt?review-rating=5',
    });

    expect(screen.getByRole('button', { name: /5 stars/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('12 reviews shown')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Show all reviews' }));

    expect(get).toHaveBeenLastCalledWith('/shop/products/linen-shirt', {}, expect.anything());
  });

  it('pages with ?reviews-page=', async () => {
    const get = vi.spyOn(router, 'get');
    renderWithPage(<Reviews {...reviews()} productId={7} />, { url: '/shop/products/linen-shirt' });

    const nav = screen.getByRole('navigation', { name: /Pagination/i });
    await userEvent.click(within(nav).getByRole('button', { name: /2/ }));

    await waitFor(() =>
      expect(get).toHaveBeenCalledWith(
        '/shop/products/linen-shirt?reviews-page=2',
        {},
        expect.anything(),
      ),
    );
  });

  it('opens the form, focuses its heading, and posts a review', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<Reviews {...reviews()} productId={7} />);

    const open = screen.getByRole('button', { name: 'Write a review' });

    expect(open).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(open);

    expect(open).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('heading', { level: 3, name: 'Write a review' })).toHaveFocus();

    await userEvent.click(screen.getByRole('radio', { name: /4/ }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Title' }), 'Great');
    await userEvent.click(screen.getByRole('button', { name: 'Submit review' }));

    expect(post).toHaveBeenCalledWith(
      '/shop/products/linen-shirt/reviews',
      { rating: 4, title: 'Great', body: '', website: '' },
      expect.objectContaining({ errorBag: 'review' }),
    );
  });

  it('asks guests for their name and email, and returns focus on Cancel', async () => {
    renderWithPage(<Reviews {...reviews({ guest: true })} productId={7} />);

    await userEvent.click(screen.getByRole('button', { name: 'Write a review' }));

    expect(screen.getByRole('textbox', { name: /Your name/ })).toBeRequired();
    expect(screen.getByRole('textbox', { name: /Your email/ })).toBeRequired();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Write a review' })).toHaveFocus(),
    );
    expect(screen.queryByRole('heading', { level: 3, name: 'Write a review' })).toBeNull();
  });

  it('summarizes the form errors and shows a refusal', async () => {
    renderWithPage(<Reviews {...reviews()} productId={7} />, {
      props: {
        errors: {
          review: { rating: 'Choose a rating.', review: 'You have already reviewed this product.' },
        },
      },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Write a review' }));

    expect(screen.getByText('Fix 1 thing to continue')).toBeInTheDocument();
    expect(screen.getByText('You have already reviewed this product.')).toBeInTheDocument();
  });

  it('thanks the shopper, with focus, after a submit', () => {
    renderWithPage(<Reviews {...reviews()} productId={7} reviewSubmitted={{ published: false }} />);

    const notice = screen
      .getByText('Thanks — your review is awaiting moderation')
      .closest('[data-review-submitted]');

    expect(notice).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Write a review' })).toBeNull();
  });

  it('says why the shopper cannot review, linking guests to sign in', () => {
    renderWithPage(
      <Reviews
        {...reviews({
          canReview: false,
          reason: 'Sign in to review.',
          loginUrl: '/login',
          guest: true,
        })}
        productId={7}
      />,
    );

    expect(screen.getByRole('link', { name: 'Sign in to review.' })).toHaveAttribute(
      'href',
      '/login',
    );
  });

  it('draws the empty states', () => {
    const { unmount } = renderWithPage(<Reviews {...emptyReviews()} productId={7} />);

    expect(screen.getByText('No reviews yet')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Rating breakdown' })).toBeNull();
    unmount();

    renderWithPage(<Reviews {...emptyReviews({ ratingFilter: 2, total: 0 })} productId={7} />);
    expect(screen.getByText('No reviews with this rating')).toBeInTheDocument();
  });
});

describe('RelatedProducts', () => {
  it('shows the placeholder until the deferred suggestions arrive', () => {
    renderWithPage(<RelatedProducts sectionKey="upsells" type="upsell" />);

    expect(screen.getByRole('heading', { name: 'You may also like' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Loading suggestions…');
  });

  it('draws the row with previous and next buttons once loaded', async () => {
    renderWithPage(<RelatedProducts sectionKey="related" type="related" />, {
      props: { relatedProducts, product: { id: 7 } },
    });

    const list = screen.getByRole('list', { name: 'Related products' });

    expect(list).toHaveAttribute('id', 'ec-related-related-7-list');
    expect(within(list).getAllByRole('listitem').length).toBe(
      relatedProducts.related!.products.length,
    );

    const scrollBy = vi.fn();
    list.scrollBy = scrollBy;
    await userEvent.click(screen.getByRole('button', { name: 'Next products' }));

    expect(scrollBy).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Previous products' })).toHaveAttribute(
      'aria-controls',
      'ec-related-related-7-list',
    );
  });

  it('adds a card to the cart', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<RelatedProducts sectionKey="upsells" />, { props: { relatedProducts } });

    await userEvent.click(screen.getAllByRole('button', { name: /Add to cart/ })[0]!);

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/shop/cart/add',
      { product_id: relatedProducts.upsells!.products[0]!.id, quantity: 1 },
      expect.objectContaining({ only: ['ecommerceStorefront', 'ecommerceStorefrontCart'] }),
    );
  });

  it('reloads the cart page with a cross-sell added from it', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<RelatedProducts sectionKey="upsells" />, {
      component: 'EcommerceStorefront/Cart/Index',
      props: { relatedProducts },
    });

    await userEvent.click(screen.getAllByRole('button', { name: /Add to cart/ })[0]!);

    expect(post).toHaveBeenCalledWith(
      expect.any(String),
      expect.anything(),
      expect.objectContaining({
        only: [
          'ecommerceStorefront',
          'ecommerceStorefrontCart',
          'cart',
          'estimate',
          'feedback',
          'sections',
          'relatedProducts',
        ],
      }),
    );
  });

  it('draws nothing for a section without suggestions', () => {
    const { container } = renderWithPage(<RelatedProducts sectionKey="none" />, {
      props: { relatedProducts },
    });

    expect(container.querySelector('[data-related-products]')).toBeEmptyDOMElement();
  });

  it('names the cross-sells for the page they are on', () => {
    expect(relatedHeading('cross_sell', true)).toBe('Complete your order');
    expect(relatedHeading('cross_sell', false)).toBe('Frequently bought together');
    expect(relatedHeading(undefined, false)).toBe('Related products');
  });
});

describe('RecentlyViewed', () => {
  it('draws a row it is given', () => {
    renderWithPage(<RecentlyViewed data={recentlyViewed} />);

    expect(screen.getByRole('heading', { name: 'Recently viewed' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(3);
  });

  it('loads the row from the route, showing the placeholder meanwhile', async () => {
    const fetch = vi.fn(async (_url: string) => new Response(JSON.stringify(recentlyViewed)));
    vi.stubGlobal('fetch', fetch);
    renderWithPage(<RecentlyViewed productId={7} limit={3} />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading recently viewed products…');

    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3));
    expect(fetch.mock.calls[0]![0]).toBe(
      'https://shop.test/shop/recently-viewed?product=7&limit=3',
    );
  });

  it('draws only its root when there is nothing to show', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 500 })),
    );
    const { container } = renderWithPage(<RecentlyViewed />);

    await waitFor(() =>
      expect(container.querySelector('[data-recently-viewed]')).toBeEmptyDOMElement(),
    );
  });
});

describe('built-in registrations', () => {
  it('registers the forms, sections and the cart cross-sells', () => {
    registerProductBuiltIns();

    const registries = getRegistries();

    expect(registries.productForms.all().map((entry) => entry.key)).toEqual([
      'simple',
      'variable',
      'grouped',
      'bundled',
      'digital',
      'options',
    ]);
    expect(registries.productSections.has('reviews')).toBe(true);
    expect(registries.productSections.get('sold-out')?.component).toBe(SoldOutNotice);
  });

  it('draws the sold-out notice', () => {
    renderWithPage(<SoldOutNotice />);

    expect(screen.getByText('This item is sold out')).toBeInTheDocument();
  });
});
