/**
 * The cart: the cart page's body, and the Cart Contents block's.
 *
 * Mirrors ecommerce-storefront-livewire's `Cart/Index`. With `showTitle`
 * (the cart page), "Your cart" and the item count come first; after a
 * removal, a bar says what went with "Undo". Then the lines in a
 * design-system Card (thumbnail, name, options, the price each, any notice,
 * the quantity stepper and an icon-only remove, the line total at the end)
 * and "Continue shopping", beside the sticky order summary: the coupon
 * input group and the applied coupon as a chip, "Estimate shipping", the
 * totals and "Checkout", the page's one solid primary button. An empty cart
 * is an empty-state Card with "Continue shopping". The sections the server
 * lists (cross-sells by default) follow, each drawn by the component the
 * `cartSections` registry holds for it.
 *
 * Every change is a form post that redirects back with the new props and a
 * `feedback` prop: its announcement goes to the polite live region, and
 * focus moves to the restored line or to "Undo" when the control that had
 * it is gone.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type CartIndexProps,
  type StorefrontCartLine,
  type StorefrontCartSection,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge, Button, Icon, Link } from '@artisanpack-ui/react';
import { useEffect, useRef, useState, type FormEvent, type ReactElement } from 'react';

import { useStorefrontRouter } from '../internal/storefrontRouter';
import { EmptyState } from '../components/EmptyState';
import { Field } from '../components/Field';
import { Money } from '../components/Money';
import { getRegistries } from '../registries';
import { usePageErrors, useStorefront } from '../useStorefront';
import { cartActionUrl } from './cartRoutes';
import { LineControls } from './LineControls';
import { OrderTotals } from './OrderTotals';
import { ShippingEstimate } from './ShippingEstimate';
import { useFocusAfterChange } from './useFocusAfterChange';
import { registerCartBuiltIns } from './builtIns';

registerCartBuiltIns();

/**
 * Props for {@link Cart}.
 *
 * @since 1.0.0
 */
export type CartProps = CartIndexProps;

/**
 * The options every cart page write is sent with: the redirect back keeps
 * the page's scroll and local state (the estimate's quoted rates).
 */
const WRITE_OPTIONS = { preserveScroll: true, preserveState: true } as const;

/**
 * Props for one cart page line.
 */
interface CartLineRowProps {
  line: StorefrontCartLine;
  cartUrl: string | null;
  error: string | null;
  removing: boolean;
  onRemove: (line: StorefrontCartLine) => void;
}

/**
 * One line on the cart page.
 *
 * @param props - The line and its callbacks.
 * @returns The line.
 */
function CartLineRow({ line, cartUrl, error, removing, onRemove }: CartLineRowProps): ReactElement {
  const removeLabel = __('Remove :name', { name: line.name });
  const visits = useStorefrontRouter();

  return (
    <li className="ec-cart-line ec-cart__line" data-cart-line={line.id}>
      <span className="ec-cart-line__thumb" aria-hidden="true">
        {null !== line.image ? (
          <img
            src={line.image.url}
            {...(null !== line.image.srcset ? { srcSet: line.image.srcset, sizes: '96px' } : {})}
            width={96}
            height={96}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <Icon name="image" />
        )}
      </span>

      <div className="ec-cart-line__body">
        <div className="ec-cart-line__head">
          <h3 className="ec-cart-line__name">
            {null !== line.url ? <a href={line.url}>{line.name}</a> : line.name}
          </h3>

          <p className="ec-cart-line__total" data-cart-line-total="">
            <span className="apui-sr-only">{__('Line total:')}</span>
            {line.free ? __('Free') : <Money money={line.total} />}
          </p>
        </div>

        {line.options.length > 0 ? (
          <p className="ec-cart-line__options">
            <span className="apui-sr-only">{__('Options:')}</span>
            {line.options.join(' · ')}
          </p>
        ) : null}

        <p className="ec-cart-line__options">
          <span className="apui-sr-only">{__('Price each:')}</span>
          <Money money={line.unit} /> <span aria-hidden="true">{__('each')}</span>
        </p>

        {line.free ? (
          <Badge variant="soft" color="success" size="sm" leadingIcon="gift" data-cart-line-free="">
            {__('Free gift')}
          </Badge>
        ) : null}

        {null !== line.unsellable ? (
          <p
            className="ec-cart-line__problem"
            data-cart-line-unsellable=""
            {...(line.short ? { 'data-cart-line-short': '' } : {})}
          >
            {line.unsellable}
          </p>
        ) : null}

        {null !== line.unsellable && !line.short ? (
          <div className="ec-cart-line__controls">
            <Button
              variant="outline"
              color="neutral"
              size="sm"
              aria-label={removeLabel}
              disabled={removing}
              onClick={() => onRemove(line)}
              data-cart-line-remove=""
            >
              {__('Remove')}
            </Button>
          </div>
        ) : !line.free ? (
          <LineControls
            id={`ec-cart-quantity-${line.id}`}
            itemName={line.name}
            size="sm"
            quantity={line.quantity}
            max={line.maxQuantity}
            error={error}
            onCommit={(quantity) => {
              if (null !== cartUrl) {
                visits.patch(
                  cartActionUrl(cartUrl, `lines/${line.id}`),
                  { quantity },
                  WRITE_OPTIONS,
                );
              }
            }}
          >
            <Button
              variant="ghost"
              color="neutral"
              size="sm"
              iconOnly
              leadingIcon="trash"
              aria-label={removeLabel}
              disabled={removing}
              onClick={() => onRemove(line)}
              data-cart-line-remove=""
            />
          </LineControls>
        ) : null}
      </div>
    </li>
  );
}

/**
 * The coupon form and the applied coupon's chip.
 *
 * @param props - The applied coupon, the route and the error.
 * @returns The coupon block.
 */
function CouponForm({
  coupon,
  cartUrl,
  error,
}: {
  coupon: string | null;
  cartUrl: string | null;
  error: string | null;
}): ReactElement {
  const [code, setCode] = useState('');
  const [applying, setApplying] = useState(false);
  const [removals, setRemovals] = useState(0);
  const visits = useStorefrontRouter();

  // After a removal the chip (and its button, which had focus) is gone:
  // hand focus to the coupon field, once per removal, only when focus was lost.
  useEffect(() => {
    if (0 === removals || null !== coupon) {
      return;
    }

    const timer = setTimeout(() => {
      if (null === document.activeElement || document.activeElement === document.body) {
        document.getElementById('ec-cart-coupon')?.focus();
      }
    });

    return () => clearTimeout(timer);
  }, [removals, coupon]);

  const apply = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (null === cartUrl) {
      return;
    }

    setApplying(true);
    visits.post(
      cartActionUrl(cartUrl, 'coupon'),
      { code },
      {
        ...WRITE_OPTIONS,
        onSuccess: () => setCode(''),
        onFinish: () => setApplying(false),
      },
    );
  };

  const remove = (applied: string): void => {
    if (null === cartUrl) {
      return;
    }

    visits.delete(cartActionUrl(cartUrl, 'coupon'), {
      ...WRITE_OPTIONS,
      data: { code: applied },
      onSuccess: () => setRemovals((count) => count + 1),
    });
  };

  return (
    <div className="ec-cart-summary__coupon" data-cart-coupon="">
      <form onSubmit={apply} className="ec-input-group" noValidate>
        <Field
          id="ec-cart-coupon"
          name="code"
          label={__('Coupon code')}
          autoComplete="off"
          maxLength={64}
          value={code}
          error={error}
          errorKey="code"
          onValueChange={setCode}
          attributes={{ autoCapitalize: 'characters' }}
        />
        <Button
          variant="outline"
          color="neutral"
          type="submit"
          disabled={applying}
          data-cart-coupon-apply=""
        >
          {__('Apply')}
        </Button>
      </form>

      {null !== coupon ? (
        <p className="ec-chip" data-variant="coupon">
          <Icon name="tag" className="ec-chip__icon" aria-hidden="true" />
          <span className="apui-sr-only">{__('Coupon applied:')}</span>
          <span data-cart-coupon-code="">{coupon}</span>
          <button
            type="button"
            className="ec-chip__remove"
            aria-label={__('Remove coupon :code', { code: coupon })}
            onClick={() => remove(coupon)}
            data-cart-coupon-remove=""
          >
            <Icon name="x" aria-hidden="true" />
          </button>
        </p>
      ) : null}
    </div>
  );
}

/**
 * A section below the cart, drawn by the `cartSections` component the
 * server names; nothing when none is registered for it.
 *
 * @param props - The section.
 * @returns The section, or nothing.
 */
function CartSection({ section }: { section: StorefrontCartSection }): ReactElement | null {
  const Component = getRegistries().cartSections.get(section.component)?.component;

  if (undefined === Component) {
    return null;
  }

  return (
    <div data-cart-section={section.key}>
      <Component {...section.props} sectionKey={section.key} section={section} />
    </div>
  );
}

/**
 * The cart.
 *
 * @since 1.0.0
 *
 * @param props - The cart page's props.
 * @returns The cart.
 */
export function Cart({
  cart,
  showTitle,
  showCoupon,
  estimate,
  countries,
  urls,
  sections,
  feedback,
}: CartProps): ReactElement {
  const shared = useStorefront();
  const errors = usePageErrors();
  const root = useRef<HTMLDivElement>(null);
  const [removing, setRemoving] = useState<number | null>(null);
  const [undoing, setUndoing] = useState(false);
  const visits = useStorefrontRouter();
  const [quoteAnnouncement, setQuoteAnnouncement] = useState<{
    message: string;
    for: unknown;
  } | null>(null);
  const cartUrl = shared.cart.url;
  const storefrontBase = shared.routes.storefront.base;
  const blocked = cart.checkoutBlocked;

  useFocusAfterChange(
    root,
    feedback,
    '[data-cart-line-remove], [data-cart-empty] a, #ecommerce-storefront-content',
  );

  // A redirect back brings new feedback, whose announcement replaces the quote's.
  const announcement =
    null !== quoteAnnouncement && quoteAnnouncement.for === feedback
      ? quoteAnnouncement.message
      : (feedback.announcement ?? '');

  const onRemove = (line: StorefrontCartLine): void => {
    if (null === cartUrl) {
      return;
    }

    setRemoving(line.id);
    visits.delete(cartActionUrl(cartUrl, `lines/${line.id}`), {
      ...WRITE_OPTIONS,
      onFinish: () => setRemoving(null),
    });
  };

  const undo = (): void => {
    if (null === cartUrl) {
      return;
    }

    setUndoing(true);
    visits.post(
      cartActionUrl(cartUrl, 'undo'),
      {},
      { ...WRITE_OPTIONS, onFinish: () => setUndoing(false) },
    );
  };

  return (
    <div className="ec-cart" data-ecommerce-cart="" ref={root}>
      <p
        className="apui-sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-cart-announcement=""
      >
        {announcement}
      </p>

      {showTitle ? (
        <div className="ec-cart__heading">
          <h1 className="ec-cart__title">{__('Your cart')}</h1>

          {cart.lines.length > 0 ? (
            <p className="ec-cart__count" data-cart-item-count="">
              {trans_choice(':count item|:count items', cart.count, { count: cart.count })}
            </p>
          ) : null}
        </div>
      ) : null}

      {null !== feedback.removedLine && feedback.removedLine.undoable ? (
        <div className="ec-cart__undo" data-cart-undo="">
          <Icon name="trash" aria-hidden="true" />
          <p>{__(':name was removed from your cart.', { name: feedback.removedLine.name })}</p>
          <Button
            variant="ghost"
            color="neutral"
            size="sm"
            disabled={undoing}
            onClick={undo}
            data-cart-undo-button=""
          >
            {__('Undo')}
          </Button>
        </div>
      ) : null}

      {0 === cart.lines.length ? (
        <EmptyState
          icon="shopping-bag"
          title={__('Your cart is empty')}
          description={__('Find something you like and add it to your cart.')}
          card
          live
          data-cart-empty=""
        >
          {null !== urls.catalog ? (
            <Button href={urls.catalog} color="primary">
              {__('Continue shopping')}
            </Button>
          ) : null}
        </EmptyState>
      ) : (
        <div className="ec-cart__layout">
          <section className="ec-cart__main" aria-labelledby="ec-cart-lines-heading">
            <h2 id="ec-cart-lines-heading" className="apui-sr-only">
              {__('Items in your cart')}
            </h2>

            <ul
              role="list"
              className="apui-card ec-cart__lines"
              data-surface="default"
              data-cart-lines=""
            >
              {cart.lines.map((line) => (
                <CartLineRow
                  key={line.id}
                  line={line}
                  cartUrl={cartUrl}
                  error={errors[`quantities.${line.id}`] ?? null}
                  removing={removing === line.id}
                  onRemove={onRemove}
                />
              ))}
            </ul>

            {null !== urls.catalog ? (
              <Link
                href={urls.catalog}
                standalone
                leadingIcon="arrow-left"
                className="ec-cart__continue"
                data-cart-continue=""
              >
                {__('Continue shopping')}
              </Link>
            ) : null}
          </section>

          <section
            className="apui-card ec-cart-summary"
            data-surface="default"
            aria-labelledby="ec-cart-summary-heading"
            data-cart-summary=""
          >
            <h2 id="ec-cart-summary-heading" className="ec-cart-summary__title">
              {__('Order summary')}
            </h2>

            {showCoupon ? (
              <CouponForm coupon={cart.coupon} cartUrl={cartUrl} error={errors.code ?? null} />
            ) : null}

            {cart.requiresShipping && null !== estimate && null !== cartUrl ? (
              <ShippingEstimate
                estimate={estimate}
                countries={countries}
                cartUrl={cartUrl}
                formatUrl={
                  null === storefrontBase
                    ? null
                    : `${storefrontBase.replace(/\/+$/, '')}/address-format`
                }
                errors={errors}
                onAnnounce={(message) => setQuoteAnnouncement({ message, for: feedback })}
              />
            ) : null}

            {null !== cart.totals ? <OrderTotals totals={cart.totals} /> : null}

            <div className="ec-cart-summary__actions">
              {null !== blocked ? (
                <>
                  <Button
                    color="primary"
                    size="lg"
                    leadingIcon="lock"
                    className="ec-cart-summary__checkout"
                    disabled
                    aria-describedby="ec-cart-checkout-blocked"
                    data-cart-checkout=""
                  >
                    {__('Checkout')}
                  </Button>
                  <p
                    id="ec-cart-checkout-blocked"
                    className="ec-cart-summary__blocked"
                    data-cart-checkout-blocked=""
                  >
                    {'short' === blocked
                      ? __('Lower the quantities marked to check out.')
                      : __("Remove the items that can't be bought to check out.")}
                  </p>
                </>
              ) : null !== urls.checkout ? (
                <Button
                  href={urls.checkout}
                  color="primary"
                  size="lg"
                  leadingIcon="lock"
                  className="ec-cart-summary__checkout"
                  data-cart-checkout=""
                >
                  {__('Checkout')}
                </Button>
              ) : null}

              {cart.requiresShipping ? (
                <p className="ec-cart-summary__note">
                  {__('Taxes are estimated until you enter your address.')}
                </p>
              ) : null}
            </div>
          </section>
        </div>
      )}

      {sections.map((section) => (
        <CartSection key={section.key} section={section} />
      ))}
    </div>
  );
}
