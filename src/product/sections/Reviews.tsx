/**
 * The `reviews` product section.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/reviews`: the
 * average and a rating breakdown that filters the list, the review form
 * (with its error summary and the guest name and email), the thank-you
 * notice that takes focus after a submit, and the paged list.
 *
 * Filtering and paging reload the page's `sections` with `?review-rating=`
 * and `?reviews-page=`; the form posts to `submitUrl` in its own error bag.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type StorefrontProductReviews,
} from '@artisanpack-ui/ecommerce-storefront-core';
import {
  Alert,
  Badge,
  Button,
  Card,
  Icon,
  Link,
  Pagination,
  Progress,
  Rating,
  ValidationSummary,
} from '@artisanpack-ui/react';
import { useEffect, useRef, useState, type FormEvent, type ReactElement } from 'react';

import { useStorefrontRouter } from '../../internal/storefrontRouter';
import { EmptyState } from '../../components/EmptyState';
import { Field } from '../../components/Field';
import { RatingInput } from '../../components/RatingInput';
import { cx } from '../../internal/classes';
import { useStorefront, useStorefrontPage } from '../../useStorefront';
import { REVIEW_ERROR_BAG, useErrorBag, useStorefrontPost, visitWithQuery } from '../support';

/**
 * The query parameter the rating filter uses.
 *
 * @since 1.0.0
 */
export const REVIEW_RATING_QUERY = 'review-rating';

/**
 * Props for {@link Reviews}.
 *
 * @since 1.0.0
 */
export interface ReviewsProps extends StorefrontProductReviews {
  /** The product's id, for the element ids. */
  productId?: number;
  /** A review was just submitted (the page's `feedback.reviewSubmitted`). */
  reviewSubmitted?: { published: boolean } | null;
  /**
   * Whether the section offers the review form (the Reviews block's
   * `showForm`). Off, it drops the button, the thank-you notice and the
   * eligibility line.
   */
  allowForm?: boolean;
}

/**
 * The reviews section.
 *
 * @since 1.0.0
 *
 * @param props - The reviews.
 * @returns The section.
 */
export function Reviews({
  productId = 0,
  reviewSubmitted = null,
  allowForm = true,
  histogram,
  total,
  average,
  ratingFilter,
  reviews,
  pagination,
  canReview,
  reason,
  loginUrl,
  guest,
  honeypotName,
  submitUrl,
}: ReviewsProps): ReactElement {
  const { locale } = useStorefront();
  const { url } = useStorefrontPage();
  const visits = useStorefrontRouter();
  const formId = `ec-review-form-${productId}`;
  const headingId = `ec-reviews-${productId}-heading`;
  const submitted = null !== reviewSubmitted;
  const canWrite = allowForm && canReview && !submitted;
  const [formOpen, setShowForm] = useState(false);
  // The thank-you notice replaces the form.
  const showForm = formOpen && !submitted;
  const openButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const number = (value: number, minimum: number, maximum = minimum): string =>
    new Intl.NumberFormat(locale.replace('_', '-'), {
      minimumFractionDigits: minimum,
      maximumFractionDigits: maximum,
    }).format(value);
  const reload = ['sections'];

  const filter = (stars: number | null): void => {
    visitWithQuery(
      url,
      {
        [REVIEW_RATING_QUERY]: null === stars || stars === ratingFilter ? null : stars,
        [pagination.pageName]: null,
      },
      reload,
      visits,
    );
  };

  return (
    <section
      id="reviews"
      className="ec-reviews"
      aria-labelledby={headingId}
      data-product-reviews={productId}
    >
      <div className="ec-reviews__header">
        <h2 id={headingId} className="ec-reviews__title">
          {__('Customer reviews')}
        </h2>

        {canWrite ? (
          <Button
            ref={openButton}
            variant="outline"
            color="neutral"
            leadingIcon="pencil"
            onClick={() => setShowForm((open) => !open)}
            aria-controls={formId}
            aria-expanded={showForm ? 'true' : 'false'}
            data-review-cta=""
            data-review-open=""
          >
            {__('Write a review')}
          </Button>
        ) : null}
      </div>

      {!allowForm ? null : submitted ? (
        <SubmittedNotice published={reviewSubmitted.published} />
      ) : !canReview && null !== reason ? (
        <p className="ec-reviews__ineligible" data-review-cta="" data-review-ineligible="">
          {null !== loginUrl ? <Link href={loginUrl}>{reason}</Link> : reason}
        </p>
      ) : null}

      <div className={cx('ec-reviews__layout', 0 === total ? 'ec-reviews__layout--single' : null)}>
        {total > 0 ? (
          <Card className="ec-reviews__summary" data-review-summary="">
            <div className="ec-reviews__overall">
              <span className="ec-reviews__average" aria-hidden="true">
                {number(average, 1)}
              </span>
              <span className="ec-reviews__overall-detail">
                <Rating
                  value={average}
                  readonly
                  size="md"
                  valueLabel={__(':rating out of 5', { rating: number(average, 0, 1) })}
                />
                <span className="ec-reviews__count">
                  {trans_choice(':count review|:count reviews', total, { count: total })}
                </span>
              </span>
            </div>

            <ul
              role="list"
              className="ec-reviews__breakdown"
              aria-label={__('Rating breakdown')}
              data-review-histogram=""
            >
              {histogram.map((row) => (
                <li key={row.stars}>
                  <button
                    type="button"
                    className="ec-reviews__bar"
                    onClick={() => filter(row.stars)}
                    aria-pressed={ratingFilter === row.stars ? 'true' : 'false'}
                    disabled={0 === row.count && ratingFilter !== row.stars}
                    data-histogram-row={row.stars}
                  >
                    <span className="ec-reviews__bar-stars" aria-hidden="true">
                      {number(row.stars, 0)}
                      <Icon name="star" />
                    </span>
                    <Progress
                      value={row.percent}
                      size="sm"
                      color="accent"
                      className="ec-reviews__bar-track"
                      aria-hidden="true"
                    />
                    <span className="ec-reviews__bar-count" aria-hidden="true">
                      {number(row.count, 0)}
                    </span>
                    <span className="apui-sr-only">
                      {__(':stars: :reviews (:percent%)', {
                        stars: trans_choice(':count star|:count stars', row.stars, {
                          count: row.stars,
                        }),
                        reviews: trans_choice(':count review|:count reviews', row.count, {
                          count: row.count,
                        }),
                        percent: row.percent,
                      })}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        <div className="ec-reviews__main">
          {showForm && canWrite ? (
            <ReviewForm
              formId={formId}
              guest={guest}
              honeypotName={honeypotName}
              submitUrl={submitUrl}
              onCancel={() => {
                setShowForm(false);
                window.setTimeout(() => openButton.current?.focus(), 0);
              }}
            />
          ) : null}

          {null !== ratingFilter ? (
            <div className="ec-reviews__filter" data-review-filter={ratingFilter}>
              <span>
                {trans_choice(
                  'Showing reviews rated :count star|Showing reviews rated :count stars',
                  ratingFilter,
                  { count: ratingFilter },
                )}
              </span>
              <Button variant="ghost" color="neutral" size="sm" onClick={() => filter(null)}>
                {__('Show all reviews')}
              </Button>
            </div>
          ) : null}

          <p className="apui-sr-only" role="status" aria-live="polite">
            {null !== ratingFilter
              ? trans_choice(':count review shown|:count reviews shown', pagination.total, {
                  count: pagination.total,
                })
              : null}
          </p>

          {reviews.length > 0 ? (
            <>
              <ol role="list" className="ec-reviews__list" data-review-list="">
                {reviews.map((review) => (
                  <li key={review.id} className="ec-review" data-review={review.id}>
                    <article
                      className="ec-review__article"
                      aria-labelledby={`ec-review-${review.id}-author`}
                    >
                      <div className="ec-review__heading">
                        <Rating
                          value={review.rating}
                          readonly
                          size="sm"
                          valueLabel={__('Rated :rating out of 5', { rating: review.rating })}
                        />
                        {null !== review.title && '' !== review.title ? (
                          <h3 className="ec-review__title">{review.title}</h3>
                        ) : null}
                      </div>

                      {null !== review.body && '' !== review.body ? (
                        <p className="ec-review__body">{review.body}</p>
                      ) : null}

                      <p className="ec-review__meta">
                        <span id={`ec-review-${review.id}-author`} className="ec-review__author">
                          {review.author}
                        </span>
                        {review.verifiedPurchase ? (
                          <Badge
                            variant="soft"
                            color="success"
                            leadingIcon="check"
                            data-review-verified=""
                          >
                            {__('Verified purchase')}
                          </Badge>
                        ) : null}
                        <time dateTime={review.date ?? undefined}>{review.dateLabel}</time>
                      </p>
                    </article>
                  </li>
                ))}
              </ol>

              <Pagination
                page={pagination.currentPage}
                pageCount={pagination.lastPage}
                total={pagination.total}
                perPage={pagination.perPage}
                summary
                summaryLabel={__('Showing {from} to {to} of {total} reviews')}
                onPageChange={(page) =>
                  visitWithQuery(
                    url,
                    { [pagination.pageName]: 1 === page ? null : page },
                    reload,
                    visits,
                  )
                }
              />
            </>
          ) : null !== ratingFilter ? (
            <EmptyState
              icon="search-x"
              title={__('No reviews with this rating')}
              headingLevel={3}
              size="sm"
            >
              <Button variant="outline" color="neutral" onClick={() => filter(null)}>
                {__('Show all reviews')}
              </Button>
            </EmptyState>
          ) : !showForm ? (
            <EmptyState
              icon="message-square"
              title={__('No reviews yet')}
              description={__('Be the first to review this product.')}
              headingLevel={3}
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

/**
 * The thank-you notice, focused when it replaces the form.
 *
 * @param props - Whether the review is already published.
 * @returns The notice.
 */
function SubmittedNotice({ published }: { published: boolean }): ReactElement {
  const notice = useRef<HTMLDivElement>(null);

  useEffect(() => {
    notice.current?.focus();
  }, []);

  return (
    <Alert
      ref={notice}
      color="success"
      icon="circle-check"
      title={
        published
          ? __('Thanks — your review is published')
          : __('Thanks — your review is awaiting moderation')
      }
      role="status"
      tabIndex={-1}
      data-review-cta=""
      data-review-submitted=""
    />
  );
}

/**
 * The review form.
 *
 * @param props - The form's id, whether the shopper is a guest, the honeypot
 *   field's name, where to post, and what Cancel does.
 * @returns The form.
 */
function ReviewForm({
  formId,
  guest,
  honeypotName,
  submitUrl,
  onCancel,
}: {
  formId: string;
  guest: boolean;
  honeypotName: string;
  submitUrl: string;
  onCancel: () => void;
}): ReactElement {
  const errors = useErrorBag(REVIEW_ERROR_BAG);
  const { post, processing } = useStorefrontPost(REVIEW_ERROR_BAG);
  const heading = useRef<HTMLHeadingElement>(null);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const fieldIds: Record<string, string> = {
    rating: `${formId}-rating`,
    title: `${formId}-title`,
    body: `${formId}-body`,
    author_name: `${formId}-name`,
    author_email: `${formId}-email`,
  };
  const summary = Object.entries(errors)
    .filter(([key]) => 'review' !== key)
    .map(([key, message]) => ({ field: fieldIds[key] ?? key, message }));

  useEffect(() => {
    heading.current?.focus();
  }, []);

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    post(
      submitUrl,
      {
        rating,
        title,
        body,
        ...(guest ? { author_name: authorName, author_email: authorEmail } : {}),
        [honeypotName]: honeypot,
      },
      ['ecommerceStorefront', 'sections', 'feedback', 'product'],
    );
  };

  return (
    <Card className="ec-review-form-card">
      <form
        id={formId}
        onSubmit={submit}
        className="ec-review-form"
        aria-labelledby={`${formId}-heading`}
        noValidate
        data-review-form=""
      >
        <h3 ref={heading} id={`${formId}-heading`} tabIndex={-1} className="ec-review-form__title">
          {__('Write a review')}
        </h3>

        {summary.length > 0 ? (
          <ValidationSummary
            errors={summary}
            title={trans_choice(
              'Fix :count thing to continue|Fix :count things to continue',
              summary.length,
              { count: summary.length },
            )}
            id={`${formId}-errors`}
            className="ec-error-summary"
            data-error-summary=""
          />
        ) : null}

        {undefined !== errors.review ? (
          <Alert color="error" icon="circle-alert" title={errors.review} data-review-error="" />
        ) : null}

        <RatingInput
          id={fieldIds.rating!}
          label={__('Your rating')}
          value={rating}
          onValueChange={setRating}
          error={errors.rating ?? null}
          required
        />

        <Field
          id={fieldIds.title!}
          label={__('Title')}
          errorKey="title"
          maxLength={255}
          value={title}
          onValueChange={setTitle}
          error={errors.title ?? null}
        />

        <Field
          control="textarea"
          id={fieldIds.body!}
          label={__('Your review')}
          errorKey="body"
          maxLength={10000}
          value={body}
          onValueChange={setBody}
          error={errors.body ?? null}
          attributes={{ rows: 5 }}
        />

        {guest ? (
          <div className="ec-review-form__pair">
            <Field
              id={fieldIds.author_name!}
              label={__('Your name')}
              errorKey="author_name"
              autoComplete="name"
              required
              value={authorName}
              onValueChange={setAuthorName}
              error={errors.author_name ?? null}
            />
            <Field
              id={fieldIds.author_email!}
              type="email"
              label={__('Your email')}
              hint={__('Not shown with your review.')}
              errorKey="author_email"
              autoComplete="email"
              required
              value={authorEmail}
              onValueChange={setAuthorEmail}
              error={errors.author_email ?? null}
            />
          </div>
        ) : null}

        <div className="apui-sr-only" aria-hidden="true">
          <label htmlFor={`${formId}-${honeypotName}`}>{__('Leave this field empty')}</label>
          <input
            id={`${formId}-${honeypotName}`}
            type="text"
            name={honeypotName}
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="ec-review-form__actions">
          <Button type="submit" color="primary" disabled={processing} data-review-submit="">
            {__('Submit review')}
          </Button>
          <Button variant="ghost" color="neutral" onClick={onCancel} data-review-cancel="">
            {__('Cancel')}
          </Button>
        </div>
      </form>
    </Card>
  );
}
