/**
 * The cart and checkout commerce blocks: Cart Contents and Checkout Steps,
 * with the editor previews the Livewire blocks draw
 * (`blocks/cart-preview` and `blocks/checkout-preview`).
 *
 * @since 1.0.0
 */

import {
  __,
  type CheckoutIndexProps,
  type StorefrontCartContentsBlockProps,
  type StorefrontCartPreviewLine,
  type StorefrontCheckoutStepsBlockProps,
  type StorefrontMoney,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge, Button, Card, Icon, Input, Skeleton, Step, Steps } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

import { Cart } from '../cart/Cart';
import { Checkout } from '../checkout/Checkout';
import { registerPaymentDrivers } from '../checkout/payment/registerPaymentDrivers';
import { Money } from '../components/Money';
import { useStorefrontPage } from '../useStorefront';
import type { StorefrontBlockComponentProps } from './types';

registerPaymentDrivers();

/**
 * The checkout page's name.
 *
 * @since 1.0.0
 */
export const CHECKOUT_PAGE = 'EcommerceStorefront/Checkout/Index';

/**
 * Props for {@link CartPreview}.
 *
 * @since 1.0.0
 */
export interface CartPreviewProps {
  lines: StorefrontCartPreviewLine[];
  subtotal: StorefrontMoney;
  showCrossSells: boolean;
  showCoupon: boolean;
}

/**
 * The Cart Contents block's editor preview: a sample cart, never saved.
 *
 * @since 1.0.0
 *
 * @param props - The sample lines, their subtotal and the block's options.
 * @returns The preview.
 */
export function CartPreview({
  lines,
  subtotal,
  showCrossSells,
  showCoupon,
}: CartPreviewProps): ReactElement {
  return (
    <div className="ec-cart-preview" data-cart-preview="">
      <div className="ec-block-notice ec-block-notice--sample" data-commerce-sample="">
        <Badge color="info" leadingIcon="info">
          {__('Sample cart')}
        </Badge>
        <p className="ec-block-notice__message">
          {__(
            "Shoppers see their own cart here. This preview uses your newest products and isn't saved.",
          )}
        </p>
      </div>

      <div className="ec-cart-preview__layout">
        <Card className="ec-cart-preview__lines">
          <ul role="list" className="ec-cart-preview__list" aria-label={__('Items in your cart')}>
            {lines.map((line, index) => (
              <li key={index} className="ec-cart-preview__line" data-cart-preview-line="">
                <div className="ec-cart-preview__media" aria-hidden="true">
                  {null !== line.image ? (
                    <img
                      src={line.image.url}
                      srcSet={line.image.srcset ?? undefined}
                      sizes={null !== line.image.srcset ? '96px' : undefined}
                      width={96}
                      height={96}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <Icon name="image" />
                  )}
                </div>

                <div className="ec-cart-preview__details">
                  <p className="ec-cart-preview__name">{line.name}</p>
                  <p className="ec-cart-preview__quantity">
                    {__('Quantity: :count', { count: 1 })}
                  </p>
                </div>

                <p className="ec-cart-preview__amount">
                  <Money money={line.total} />
                </p>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="ec-cart-preview__summary" title={__('Order summary')}>
          {showCoupon ? (
            <Input
              id="ec-cart-preview-coupon"
              label={__('Coupon code')}
              disabled
              data-cart-preview-coupon=""
            />
          ) : null}

          <dl className="ec-cart-preview__totals">
            <div className="ec-cart-preview__total">
              <dt>{__('Subtotal')}</dt>
              <dd>
                <Money money={subtotal} />
              </dd>
            </div>

            <div className="ec-cart-preview__total">
              <dt>{__('Shipping')}</dt>
              <dd>{__('Calculated at checkout')}</dd>
            </div>
          </dl>

          <Button color="primary" className="ec-cart-preview__checkout" disabled>
            {__('Checkout')}
          </Button>
        </Card>
      </div>

      {showCrossSells ? (
        <p
          className="ec-block-notice ec-block-notice__message ec-cart-preview__cross-sells"
          data-cart-preview-cross-sells=""
        >
          {__("Cross-sells for the shopper's cart appear here.")}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The Cart Contents block: the cart page's cart without its title, or the
 * sample cart in an editor preview.
 *
 * @since 1.0.0
 *
 * @param props - The cart page's props, or the preview.
 * @returns The cart.
 */
export function CartContentsBlock({
  props,
}: StorefrontBlockComponentProps<StorefrontCartContentsBlockProps>): ReactElement {
  if (null !== props.preview) {
    return (
      <CartPreview
        lines={props.preview.lines}
        subtotal={props.preview.subtotal}
        showCrossSells={props.preview.showCrossSells}
        showCoupon={props.showCoupon}
      />
    );
  }

  const { preview: _preview, ...cart } = props;

  return <Cart {...cart} />;
}

/**
 * Props for {@link CheckoutPreview}.
 *
 * @since 1.0.0
 */
export interface CheckoutPreviewProps {
  layout: StorefrontCheckoutStepsBlockProps['layout'];
  steps: StorefrontCheckoutStepsBlockProps['steps'];
}

/**
 * The Checkout Steps block's preview: the steps in the chosen layout,
 * without a cart.
 *
 * @since 1.0.0
 *
 * @param props - The layout and the core steps.
 * @returns The preview.
 */
export function CheckoutPreview({ layout, steps }: CheckoutPreviewProps): ReactElement {
  const singlePage = 'single_page' === layout;
  const first = steps[0];

  return (
    <div className="ec-checkout-preview" data-checkout-preview={layout}>
      <div className="ec-block-notice ec-block-notice--sample" data-commerce-sample="">
        <Badge color="info">{singlePage ? __('Single page') : __('Multi-step')}</Badge>
        <p className="ec-block-notice__message">{__('Shoppers check out their own cart here.')}</p>
      </div>

      {singlePage ? (
        <ol role="list" className="ec-checkout-preview__sections" aria-label={__('Checkout steps')}>
          {steps.map((step, index) => (
            <li
              key={step.key}
              data-checkout-preview-step={step.key}
              aria-current={0 === index ? 'step' : undefined}
            >
              <Card
                surface={0 === index ? 'default' : 'sunken'}
                className="ec-checkout-preview__section"
                data-upcoming={0 !== index ? '' : undefined}
              >
                <p className="ec-checkout-preview__section-title">
                  <span className="ec-checkout-preview__marker" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span>{step.label}</span>
                </p>
              </Card>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <Steps value={1} label={__('Checkout steps')} className="ec-checkout-preview__steps">
            {steps.map((step) => (
              <Step key={step.key} title={step.label} data-checkout-preview-step={step.key} />
            ))}
          </Steps>

          {undefined !== first ? (
            <Card className="ec-checkout-preview__current" title={first.label}>
              <div className="ec-checkout-preview__placeholder" aria-hidden="true">
                <Skeleton className="ec-checkout-preview__field" />
                <Skeleton className="ec-checkout-preview__button" />
              </div>
            </Card>
          ) : null}
        </>
      )}
    </div>
  );
}

/**
 * The Checkout Steps block. On the checkout page it draws the checkout from
 * the page's props in the block's layout; elsewhere (an editor preview, a
 * page with no cart to check out) it draws the preview of the steps.
 *
 * @since 1.0.0
 *
 * @param props - The layout and the core steps.
 * @returns The checkout, or its preview.
 */
export function CheckoutStepsBlock({
  props,
}: StorefrontBlockComponentProps<StorefrontCheckoutStepsBlockProps>): ReactElement {
  const page = useStorefrontPage();

  if (CHECKOUT_PAGE === page.component && undefined !== page.props.steps) {
    const checkout = page.props as unknown as CheckoutIndexProps;

    return <Checkout {...checkout} layout={props.layout} />;
  }

  return <CheckoutPreview layout={props.layout} steps={props.steps} />;
}
