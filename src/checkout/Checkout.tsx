/**
 * The checkout.
 *
 * @since 1.0.0
 */

import { __, type StorefrontCheckoutStep } from '@artisanpack-ui/ecommerce-storefront-core';
import { Alert, Button, Icon, Step, Steps } from '@artisanpack-ui/react';
import { useCallback, useEffect, useRef, type ComponentType, type ReactElement } from 'react';

import { EmptyState } from '../components/EmptyState';
import { getRegistries } from '../registries';
import { registerPaymentDrivers } from './payment/registerPaymentDrivers';
import { usePageErrors } from '../useStorefront';
import { CheckoutErrorSummary } from './CheckoutErrorSummary';
import { CheckoutOrderSummary } from './CheckoutOrderSummary';
import { CheckoutStepSummary } from './CheckoutStepSummary';
import {
  CheckoutProvider,
  takeStepFocus,
  useCheckout,
  useCheckoutState,
  type CheckoutProps,
} from './checkoutState';
import { Placement } from './Placement';
import { AddressStep } from './steps/AddressStep';
import { ContactStep } from './steps/ContactStep';
import { PaymentStep } from './steps/PaymentStep';
import { ReviewStep } from './steps/ReviewStep';
import { ShippingStep } from './steps/ShippingStep';

/**
 * Props a satellite's checkout step component gets (`checkoutSteps`
 * registry).
 *
 * @since 1.0.0
 */
export interface CheckoutStepComponentProps {
  /** The step, with its `completeUrl`. */
  step: StorefrontCheckoutStep;
  /** Posts to the step's `completeUrl`, moving the checkout on. */
  complete: (data?: Record<string, unknown>) => void;
}

registerPaymentDrivers();

const CORE_STEPS: Record<string, ComponentType> = {
  contact: ContactStep,
  address: AddressStep,
  shipping: ShippingStep,
  review: ReviewStep,
  payment: PaymentStep,
};

/**
 * The open step's form: a core step's, or the component a satellite
 * registered for its step.
 */
function StepBody({ step }: { step: StorefrontCheckoutStep }): ReactElement | null {
  const { post } = useCheckout();
  const complete = useCallback(
    (data: Record<string, unknown> = {}) => post(step.completeUrl, data),
    [post, step.completeUrl],
  );

  if (null !== step.component) {
    const Satellite = getRegistries().checkoutSteps.get(step.component)?.component;

    return undefined === Satellite ? null : <Satellite step={step} complete={complete} />;
  }

  const Core = CORE_STEPS[step.key];

  return undefined === Core ? null : <Core />;
}

/**
 * The page's "Checkout" title, when it shows one.
 */
function Title(): ReactElement | null {
  const { props } = useCheckout();

  return false === props.showTitle ? null : (
    <h1 className="ec-checkout__title">{__('Checkout')}</h1>
  );
}

/**
 * The order was placed and there is no confirmation page: thank the
 * shopper, and move focus to the page's heading, as the "Place order"
 * button is gone.
 */
function Placed({ number }: { number: string }): ReactElement {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heading = root.current?.querySelector<HTMLElement>('h1, h2');

    if (undefined !== heading && null !== heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus();
    }
  }, []);

  return (
    <div ref={root} className="ec-checkout__placed" data-checkout-placed="">
      <Title />

      <EmptyState
        icon="circle-check"
        title={__('Thank you for your order')}
        description={__("Your order :number is placed. We've emailed you a confirmation.", {
          number,
        })}
        card
      />
    </div>
  );
}

/**
 * The steps beside the order summary.
 */
function CheckoutSteps(): ReactElement {
  const { props, goTo } = useCheckout();
  const { steps, layout, status, payment } = props;
  const singlePage = 'single_page' === layout;
  const current = steps.find((step) => step.current) ?? null;
  const blocking = [...steps].reverse().find((step) => step.reachable)?.label ?? '';
  const currentKey = current?.key ?? null;

  useEffect(() => {
    if (takeStepFocus() && null !== currentKey) {
      document.getElementById(`ec-checkout-step-${currentKey}`)?.focus();
    }
  }, [currentKey]);

  return (
    <div className="ec-checkout__layout">
      <div className="ec-checkout__main">
        <Title />

        {!singlePage && steps.length > 0 ? (
          <>
            {null !== current ? (
              // Below 768px; the live announcement says the same to assistive tech.
              <p className="ec-checkout__step-line" aria-hidden="true" data-checkout-step-line="">
                {__('Step :number of :total', { number: current.number, total: steps.length })}{' '}
                &middot; <span>{current.label}</span>
              </p>
            ) : null}

            <div aria-hidden="true" className="ec-checkout__progress" data-checkout-progress="">
              <Steps value={props.progress}>
                {steps.map((step) => (
                  <Step key={step.key} title={step.label} />
                ))}
              </Steps>
            </div>
          </>
        ) : null}

        {status.adjustments.length > 0 ? (
          <Alert color="warning" title={__("We've updated your cart")} data-checkout-adjustments="">
            <ul className="ec-checkout__adjustments">
              {status.adjustments.map((adjustment, index) => (
                <li key={index}>{adjustment}</li>
              ))}
            </ul>
          </Alert>
        ) : null}

        {null !== payment.stranded ? (
          <Alert
            color="warning"
            icon="circle-alert"
            title={payment.stranded.title}
            description={payment.stranded.message}
            data-checkout-payment-stranded=""
          />
        ) : null}

        <CheckoutErrorSummary />

        <ol
          role="list"
          className="ec-checkout__steps"
          aria-label={__('Checkout steps')}
          data-checkout-steps=""
        >
          {steps.map((step) => {
            const done = !step.current && step.complete && step.reachable;
            const state = step.current ? 'current' : done ? 'complete' : 'upcoming';

            return (
              <li
                key={`${step.key}-${state}`}
                className="ec-checkout-step"
                data-state={state}
                aria-current={step.current ? 'step' : undefined}
                data-checkout-step={step.key}
                data-checkout-step-state={state}
              >
                <div className="ec-checkout-step__header">
                  <h2
                    id={`ec-checkout-step-${step.key}`}
                    tabIndex={-1}
                    className="ec-checkout-step__title"
                  >
                    <span className="ec-checkout-step__number" aria-hidden="true">
                      {done ? <Icon name="check" /> : step.number}
                    </span>
                    <span className="apui-sr-only">
                      {__('Step :number:', { number: step.number })}
                    </span>
                    <span>{step.label}</span>
                    {done ? (
                      <span className="apui-sr-only">{__('(completed)')}</span>
                    ) : !step.reachable ? (
                      <span className="apui-sr-only" data-checkout-step-unavailable="">
                        {__('(not available yet)')}
                      </span>
                    ) : null}
                  </h2>

                  {done ? (
                    <Button
                      variant="ghost"
                      color="neutral"
                      size="sm"
                      leadingIcon="pencil"
                      onClick={() => goTo(step.key)}
                      aria-label={__('Edit :step', { step: step.label })}
                      data-checkout-edit={step.key}
                    >
                      {__('Edit')}
                    </Button>
                  ) : null}
                </div>

                {step.current ? (
                  <div className="ec-checkout-step__body">
                    <StepBody step={step} />
                  </div>
                ) : done ? (
                  <div className="ec-checkout-step__summary" data-checkout-step-summary={step.key}>
                    <CheckoutStepSummary step={step.key} />
                  </div>
                ) : singlePage && !step.reachable ? (
                  <p className="ec-checkout-step__locked" data-checkout-step-locked={step.key}>
                    {__('Complete “:step” first.', { step: blocking })}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>

      <CheckoutOrderSummary summary={props.summary} cartUrl={props.urls.cart} />
    </div>
  );
}

/**
 * What the checkout shows: the placed order, why it can't be shown, the
 * sign-in prompt, an unpaid placed order, or the steps.
 */
function CheckoutBody(): ReactElement {
  const { props } = useCheckout();
  const { status, urls } = props;

  if (null !== status.placedOrder) {
    return <Placed number={status.placedOrder} />;
  }

  if (null !== status.unavailable) {
    return (
      <>
        <Title />
        <EmptyState
          icon="shopping-bag"
          title={status.unavailable}
          card
          data-checkout-unavailable=""
        >
          {null !== urls.cart ? (
            <Button href={urls.cart} color="primary">
              {__('Go to your cart')}
            </Button>
          ) : null}
        </EmptyState>
      </>
    );
  }

  if (status.signInRequired) {
    return (
      <>
        <Title />
        <EmptyState
          icon="lock"
          title={__('Sign in to check out')}
          description={__('You need an account to place an order with this store.')}
          card
          data-checkout-sign-in-required=""
        >
          {null !== urls.login ? (
            <Button href={urls.login} color="primary" data-checkout-login="">
              {__('Sign in')}
            </Button>
          ) : null}
          {null !== urls.register ? (
            <Button
              variant="outline"
              color="neutral"
              href={urls.register}
              data-checkout-register=""
            >
              {__('Create an account')}
            </Button>
          ) : null}
        </EmptyState>
      </>
    );
  }

  if (null !== props.placement) {
    return <Placement placement={props.placement} />;
  }

  return <CheckoutSteps />;
}

/**
 * The checkout: the steps beside a sticky order summary (from 1024px;
 * below that the summary is a "Show order summary" bar above the title),
 * with the "Checkout" title first when `showTitle`.
 *
 * Multi-step: the design-system Steps from 768px (below that, "Step 2 of
 * 5 · Address"), then every step as a card: finished steps collapse to
 * what they chose with "Edit", the open step shows its form, and the
 * steps still to come are muted. Single page: every step, with the ones
 * after an unfinished step disabled and saying why. A satellite's step is
 * the component it registered in the `checkoutSteps` registry.
 *
 * After an order is placed but its payment isn't finished, the payment for
 * that order is shown instead, with "Finish paying for order …" as the
 * title.
 *
 * @since 1.0.0
 *
 * @param props - The checkout page's props.
 * @returns The checkout.
 */
export function Checkout(props: CheckoutProps): ReactElement {
  const state = useCheckoutState(props, usePageErrors());

  return (
    <CheckoutProvider value={state}>
      <div className="ec-checkout" data-ecommerce-checkout="" data-checkout-layout={props.layout}>
        <p
          className="apui-sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-checkout-announcement=""
        >
          {props.status.announcement}
        </p>

        <CheckoutBody />
      </div>
    </CheckoutProvider>
  );
}

export type { CheckoutProps };
