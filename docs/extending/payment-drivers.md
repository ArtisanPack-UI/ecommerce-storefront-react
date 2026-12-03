---
title: Payment Drivers
menu_order: 30
meta_description: Writing a React payment driver for the storefront checkout with usePaymentDriver, and the core redirect and Stripe Payment Element drivers.
---

# Payment Drivers

A payment gateway's checkout UI has two halves. The server half (the gateway, its client config and the server registry entry) and the stack-neutral `PaymentDriver` contract from `-core` are covered in the [ecommerce-storefront-inertia payment drivers docs](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/checkout/payment-drivers). This page covers the React half: the component registered in the `paymentDrivers` registry, which draws the driver's UI and wraps the driver with `usePaymentDriver()`.

The storefront ships two drivers: `redirect` (`RedirectPayment`) and `stripe-payment-element` (`StripePayment`).

## How the checkout renders a driver

When the payment step has a payment session (`payment.setup`), it renders `PaymentDriverHost`. The host:

1. Looks the session's `component` up in the `paymentDrivers` registry. With nothing registered there, it renders nothing.
2. Renders the component with the driver context, a `report` function and the latest failure.
3. Acts on what the driver reports:
   - `{ status: 'confirmed', reference }`: posts the reference and the page's one-time token to `urls.paymentConfirmed`. The server checks the payment with the gateway and places the order.
   - `{ status: 'redirect', url }`: sends the browser to `url`. Only an `http(s)` URL is followed; anything else is shown as a failure.
   - `{ status: 'failed', message }`: posts to `urls.paymentFailed`.
4. Hands a refusal from the server back to the driver as its `failure`.

## What a driver component gets

`PaymentDriverComponentProps<TProps>`, where `TProps` is the type of the driver's props:

| Prop | Type | Description |
| --- | --- | --- |
| `context` | `PaymentDriverContext<TProps>` | `payment` (the `StorefrontPaymentSetup`, with the driver's typed `props`, the gateway's `label` and the session's `reference`), `returnUrl` (`urls.return`) and `stillPayable()`. |
| `report` | `(result: PaymentDriverResult) => Promise<PaymentReportOutcome \| void>` | Hands the driver's result to the checkout. Resolves once the checkout has acted on it: `'left'` when the shopper is on their way elsewhere (the confirmation page, the provider), `'stayed'` when they are still on the checkout and the driver should give "Pay" back. |
| `failure` | `PaymentDriverFailure \| null` | The latest failure the checkout knows of: `{ id, message, source? }`. `source` is `'server'` (the default: the server refused a confirmed payment) or `'driver'` (the driver's own failure, sent back only so a remounted driver shows it again). The `id` changes with every failure, so the same message shows again. |

`context.stillPayable()` posts the session's reference to `urls.paymentPayable` and resolves `true` when the session still pays for the order. When the server says the order changed, the host reloads the page so the payment is set up again for the new total. Any other failure of the check is shown as the generic payment failure.

## `usePaymentDriver()`

[`usePaymentDriver(driver, props)`](../reference/functions.md#usepaymentdriver) wraps a `PaymentDriver` for a component. Pass the driver and the props the checkout gave the component. Keep the same driver object for the component's life, for example with `useState(createDriver)`.

It:

- calls `driver.mount(element, context)` once the element is in the page, and `driver.unmount()` when the component unmounts; a `mount()` that throws shows the generic failure,
- calls `driver.confirm(context)` when you call `pay()`, and ignores further calls while a payment is under way,
- hands the result to the checkout through `report`; a `confirm()` that throws counts as a failure,
- calls `driver.error(message)` for every refusal from the server.

It returns `UsePaymentDriver`:

| Key | Type | Description |
| --- | --- | --- |
| `elementRef` | `RefObject<HTMLDivElement \| null>` | Put it on the element the driver mounts its UI in. |
| `pay` | `() => Promise<void>` | Takes the payment. |
| `status` | `'idle' \| 'paying' \| 'placing'` | `idle`: ready. `paying`: `confirm()` is running. `placing`: the checkout is placing the order or the browser is leaving for the provider. |
| `error` | `string \| null` | The failure to show, as plain text. |
| `errorId` | `number` | Bumped with every error, so a live region can announce the same message again. |

Only a failure gives "Pay" back. After a confirmed payment the status stays `placing`, because a second press would confirm a payment that has already gone through. If placing the order ends on the checkout (throttled, the cart gone, a server error), `report` resolves `'stayed'` and the status goes back to `idle`.

A driver can add `report: false` to a failed result for a failure the shopper fixes in the driver's own form, such as a card number the provider rejected. It is shown, but not reported to the server.

## Writing a driver component

This wraps the Acme Pay driver from the [ecommerce-storefront-inertia example](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/checkout/payment-drivers#writing-a-payment-driver) (`createAcmePayDriver()`). Acme Pay is made up: swap in your provider's SDK.

```tsx
// resources/js/acme-pay/AcmePayment.tsx
import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  usePaymentDriver,
  type PaymentDriverComponentProps,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { Button } from '@artisanpack-ui/react';
import { useState, type ReactElement } from 'react';

import { createAcmePayDriver, type AcmePayProps } from './driver';

export function AcmePayment(props: PaymentDriverComponentProps<AcmePayProps>): ReactElement {
  const [driver] = useState(createAcmePayDriver);
  const { elementRef, pay, status, error, errorId } = usePaymentDriver(driver, props);

  return (
    <div data-payment-driver="acme-pay">
      {/* React never renders inside this element, so the provider's iframe survives re-renders. */}
      <div ref={elementRef} />

      <p key={errorId} role="alert" aria-live="assertive">
        {error}
      </p>

      <Button color="primary" disabled={'idle' !== status} onClick={() => void pay()}>
        {'placing' === status ? __('Placing your order…') : __('Pay now')}
      </Button>
    </div>
  );
}
```

Register it under the key the server's registry entry names as the component:

```tsx
// resources/js/ecommerce-storefront-extensions.tsx
import { addAction } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactStorefrontRegistries } from '@artisanpack-ui/ecommerce-storefront-react';

import { AcmePayment } from './acme-pay/AcmePayment';

addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
  registries.paymentDrivers.register('acme-pay', AcmePayment);
});
```

To replace a core driver's UI, register your component under `redirect` or `stripe-payment-element`. A satellite that registers under one of these keys keeps its component: the core drivers only fill keys nothing has taken. See [Client Registries](client-registries.md).

> **Warning:** Card data must never reach the server, the page's props or an Inertia request. Send it straight to the provider (in the provider's iframe or SDK), and only report the provider's own session reference.

## `PaymentDriverHost`

Renders the payment driver for a payment session. The checkout's payment step renders it, and you only render it yourself in a payment step of your own. It must render inside the checkout, because it reads the checkout's URLs and failure state with `useCheckout()`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `setup` | `StorefrontPaymentSetup` | Required | The payment session and its driver: `gateway`, `label`, `reference`, `driver`, `component` and `props`. |
| `token` | `string \| null` | Required | The one-time token placing the order carries; `null` for a placed order's payment. |

```tsx
import type { StorefrontCheckoutPaymentStep } from '@artisanpack-ui/ecommerce-storefront-core';
import { PaymentDriverHost } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function PaymentArea({ payment }: { payment: StorefrontCheckoutPaymentStep }): ReactElement | null {
  return null === payment.setup ? null : (
    <PaymentDriverHost setup={payment.setup} token={payment.token} />
  );
}
```

## `RedirectPayment`

The core `redirect` driver, for gateways where the shopper pays on the provider's site. It wraps `createRedirectDriver()` from `-core`, which reports `{ status: 'redirect', url }` with the session's `redirectUrl`.

It draws a card with an external-link icon, "Pay with {gateway}", a line saying the shopper finishes paying on the gateway's site and comes back, and a full-width "Continue to {gateway}" button with a trailing arrow (mirrored in right-to-left layouts). The button is disabled while a payment is under way. Without an `http(s)` redirect URL it draws a warning: "This payment method isn't available."

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `PaymentDriverContext<RedirectPaymentDriverProps>` | Required | The driver context. `context.payment.props.redirectUrl` is the provider's page, or `null`. |
| `report` | `(result: PaymentDriverResult) => Promise<PaymentReportOutcome \| void>` | Required | From the checkout. |
| `failure` | `PaymentDriverFailure \| null` | Required | From the checkout. |

## `StripePayment`

The core `stripe-payment-element` driver: Stripe's Payment Element in the page.

It draws a card holding Stripe's form, the line "Your card details go straight to Stripe. This store never sees or stores them." with a shield icon, and a full-width "Pay now" button. While Stripe loads, field skeletons sit under a loading overlay ("Loading the payment form…"). A Stripe error shows under the form in an assertive live region. After Stripe confirms, the button stays disabled and says "Placing your order…" until the checkout moves on. Without a publishable key and client secret (`available` is `false`) it draws a warning: "This payment method isn't available."

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `PaymentDriverContext<StripePaymentElementDriverProps>` | Required | The driver context. The props are `available`, `publishableKey`, `clientSecret`, `locale`, `appearance` and `returnUrl`. |
| `report` | `(result: PaymentDriverResult) => Promise<PaymentReportOutcome \| void>` | Required | From the checkout. |
| `failure` | `PaymentDriverFailure \| null` | Required | From the checkout. |
| `loader` | `StripeLoader` | `loadStripe()` from `@stripe/stripe-js` | Loads Stripe.js: `(publishableKey, { locale }) => Promise<Stripe \| null>`. |

`@stripe/stripe-js` is an optional peer dependency. It is only imported when a Stripe form mounts, so a store without Stripe never needs it. Install it when you use the Stripe gateway:

```bash
npm install @stripe/stripe-js
```

### The Stripe driver

[`createStripePaymentElementDriver(callbacks, loader?)`](../reference/functions.md#createstripepaymentelementdriver) builds the driver `StripePayment` wraps. Use it to draw your own UI around Stripe's form. `callbacks` (`StripeDriverCallbacks`) has `onReady()`, called when Stripe's form can take a payment, and `onLoadError(message)`, called when Stripe.js or the form couldn't load.

The driver:

- mounts Stripe's Payment Element in the element, in the gateway's locale (`auto` by default),
- styles it from the design system's `--apui-*` tokens with [`stripeAppearance()`](../reference/functions.md#stripeappearance), with the gateway's `appearance` on top, and updates it when the color scheme, `class` or `data-theme` on `<html>` changes,
- checks `stillPayable()` before confirming, and fails with "Your order changed, so we're updating the payment form. Check the new total, then pay." when the total changed,
- confirms with `redirect: 'if_required'`, so 3-D Secure runs in the page and methods that must redirect come back through the return URL,
- marks Stripe's validation errors `report: false`, so they stay in the form.

```tsx
import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  createStripePaymentElementDriver,
  usePaymentDriver,
  type StripePaymentProps,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { Alert, Button } from '@artisanpack-ui/react';
import { useState, type ReactElement } from 'react';

export function MinimalStripe(props: StripePaymentProps): ReactElement {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [driver] = useState(() =>
    createStripePaymentElementDriver({
      onReady: () => setReady(true),
      onLoadError: (message) => setLoadError(message),
    }),
  );
  const { elementRef, pay, status, error } = usePaymentDriver(driver, props);
  const message = loadError ?? error;

  return (
    <div>
      <div ref={elementRef} />

      {null !== message ? <Alert color="error" role="alert" title={message} /> : null}

      <Button
        color="primary"
        disabled={!ready || null !== loadError || 'idle' !== status}
        onClick={() => void pay()}
      >
        {__('Pay now')}
      </Button>
    </div>
  );
}
```

## Related

- [Client Registries](client-registries.md)
- [Checkout components](../components/checkout.md)
- [TypeScript](../reference/typescript.md): `PaymentDriverComponentProps`, `PaymentDriverFailure`, `PaymentDriverStatus`, `PaymentReportOutcome`, `UsePaymentDriver`, `StripePaymentProps`, `StripeDriverCallbacks` and `StripeLoader`.
