---
title: Checkout
menu_order: 60
meta_description: The checkout, its five core steps, the order summary, the error summary and the placement view, with every prop.
---

# Checkout

The checkout page is one component, [`Checkout`](#checkout), that draws the steps the server sends beside a sticky order summary. Every part of it shares a checkout context, read with [`useCheckout()`](../reference/functions.md#usecheckout), so the step components and the summaries only work inside a `Checkout`. Each step posts to its route and is redirected back to the checkout on the step to show next (`?step=`). How the server builds the steps, layouts and payment is described in the [Inertia storefront's checkout guide](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/checkout).

The payment driver components (`PaymentDriverHost`, `StripePayment`, `RedirectPayment`) are covered in [Payment drivers](../extending/payment-drivers.md).

## `Checkout`

The checkout's root is `.ec-checkout` (`data-ecommerce-checkout`), with `data-checkout-layout` set to the layout. A polite live region announces `status.announcement`.

It shows one of these, in order:

- **A placed order with no confirmation page:** "Thank you for your order" with the order number, and focus moves to the heading.
- **An unavailable checkout:** the reason in an empty-state Card, with "Go to your cart".
- **Sign-in required:** "Sign in to check out" with "Sign in" and "Create an account".
- **A placed order whose payment isn't finished:** the [`Placement`](#placement) view.
- **The steps.**

The steps sit beside the [order summary](#checkoutordersummary), with the "Checkout" title first when `showTitle` isn't `false`. In the `multi_step` layout, the design-system Steps show progress from 768px; below that a line reads "Step 2 of 5 · Address". Every step is a card (`.ec-checkout-step`, with `data-state` set to `current`, `complete` or `upcoming`). A finished step collapses to what it chose ([`CheckoutStepSummary`](#checkoutstepsummary)) with "Edit". The open step shows its form. In the `single_page` layout, a step after an unfinished one says which step to complete first.

Above the steps come the cart adjustments (a warning Alert, "We've updated your cart"), a stranded-payment warning, and the [error summary](#checkouterrorsummary).

The open step draws a core step component by its key (`contact`, `address`, `shipping`, `review`, `payment`). A satellite's step (one whose `component` is set) draws the component registered under that key in the `checkoutSteps` registry, with [`CheckoutStepComponentProps`](../reference/typescript.md#checkoutstepcomponentprops). See [Client registries](../extending/client-registries.md).

Loading `Checkout` also adds the core payment drivers to the `paymentDrivers` registry ([`registerPaymentDrivers()`](../reference/functions.md#registerpaymentdrivers)).

### Props

`CheckoutProps` is the checkout page's props (`CheckoutIndexProps` from `-core`) without `ecommerceStorefront` and `errors`, plus `showTitle`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `layout` | `StorefrontCheckoutLayout` | Required | `multi_step` or `single_page`. |
| `step` | `string` | Required | The open step (multi-step) or the one to focus (single page). |
| `progress` | `number` | Required | The open step's number, for the progress bar. |
| `steps` | `StorefrontCheckoutStep[]` | Required | Every step, with its key, label, number, state, `component` and `completeUrl`. |
| `status` | `StorefrontCheckoutStatus` | Required | The announcement, cart adjustments, a placed order, why checkout is unavailable, and whether sign-in is required. |
| `forms` | `StorefrontCheckoutForms \| null` | Required | The steps' form values. `null` when the steps aren't shown. |
| `address` | `StorefrontCheckoutAddressStep` | Required | The address step: whether the cart ships, the address forms, saved addresses and whether a new one can be saved. |
| `shipping` | `StorefrontCheckoutShippingStep` | Required | The shipping step: the quoted rates and the chosen one. |
| `review` | `StorefrontCheckoutReviewStep` | Required | The review step: the note, terms and account options, and what was settled. |
| `payment` | `StorefrontCheckoutPaymentStep` | Required | The payment step: the gateways, the payment setup, the token and any problem. |
| `placement` | `StorefrontCheckoutPlacement \| null` | Required | A placed order still to pay, or `null`. |
| `summary` | `StorefrontCartSummary \| null` | Required | The order summary. `null` for a placed order. |
| `problems` | `Record<string, string>` | Required | Problems setting the open step up, keyed like `errors`. |
| `errorLabels` | `Record<string, string>` | Required | Readable names of the error keys, for the error summary. |
| `urls` | `StorefrontCheckoutUrls` | Required | Where each step posts, and the cart, sign-in and register pages. |
| `showTitle` | `boolean` | `true` | Print the "Checkout" title as the page's h1. The Checkout Steps block may leave it out. |

The `-core` types are in the [Inertia storefront's TypeScript reference](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript#checkout).

### Example

```tsx
import type { CheckoutIndexProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Checkout, checkoutLayout } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export default function CheckoutPage(props: CheckoutIndexProps): ReactElement {
  return <Checkout {...props} />;
}

CheckoutPage.layout = checkoutLayout;
```

## Steps

The five core steps take no props. Each reads the checkout context, so it must render inside [`Checkout`](#checkout); outside one, [`useCheckout()`](../reference/functions.md#usecheckout) throws. Each step's form keeps the shopper's input when a post fails, and starts again from the new `forms` prop when it works.

### `ContactStep`

A form (`.ec-checkout-form`). For a guest it starts with the sign-in prompt ("Have an account? Sign in for faster checkout." and "Sign in"), or, when the store needs an account to pay, an info Alert with "Sign in" and "Create an account". Then the email (with a hint saying what it's used for), "Email me news and offers" and "Continue". It posts `{ email, marketing_consent }` to `urls.contact`.

### `AddressStep`

A form (`.ec-checkout-form .ec-checkout-form--loose`). "Ship to" and the address form, then "Billing address is the same as shipping" (checked); unchecked, "Bill to" and a second form. A cart that doesn't ship asks for the billing address only, and says why. A signed-in shopper with saved addresses picks one from radio cards, or "Use a new address" to open the form, and can save a new one to their address book. Then "Continue".

It posts `shipping`, `billing`, `billing_same_as_shipping`, `saved_shipping`, `saved_billing` and `save_to_address_book` to `urls.address`.

### `ShippingStep`

A form (`.ec-checkout-form`). "Shipping to" the cart's address on one line ([`shipToLine()`](../reference/functions.md#shiptoline)), with "Change address" back to the address step. Then the rates quoted for the address as radio cards, one per row: the name and its delivery estimate, with the price (or "Free") at the end. Choosing a rate applies it straight away (POST `urls.shippingRate`), so the order summary's totals follow it. Then "Continue" (POST `urls.shipping`). With no rates for the address, a warning Alert offers "Change address" instead.

### `ReviewStep`

A form (`.ec-checkout-form .ec-checkout-form--loose`) for what's left before payment: the optional order note with a character count, "Create an account with this email" for guests when the store offers it (with the password under it once checked), the terms checkbox with its link when a terms page is set, and "Continue to payment". It posts `{ note, accept_terms, create_account, password }` to `urls.review`. The password is never sent back.

### `PaymentStep`

The last step (`.ec-checkout-form`, `data-checkout-payment`). "Payment method" lists the gateways as radio cards (`.ec-payment-methods`, each `.ec-payment-method`) with the name, an optional description and an icon. Choosing one posts `{ gateway }` to `urls.gateway`, and the chosen card opens to hold the gateway's payment driver ([`PaymentDriverHost`](../extending/payment-drivers.md)). Confirming the payment places the order. With one gateway it is chosen for the shopper and its card has no radio.

The cards follow the design-system RadioGroup's markup (`fieldset.apui-radio-group[data-variant="cards"]`) rather than using the component, because a card holds the driver's own form.

While a payment is stranded, no payment method is offered. A free order is placed with "Place order", and an order whose payment is already confirmed with "Place order · {total}" (POST `urls.place` with the token). A guest who needs an account is asked to sign in or register. With no gateway, a warning says to contact the store.

## `CheckoutErrorSummary`

Every problem on the open step in the design system's ValidationSummary (`.ec-error-summary`, id `ec-checkout-errors`), titled "There are 2 problems to fix:". Each message is prefixed with its field's label from `errorLabels` and links to the field. A link to a field the design system can't find by id or name focuses the control inside the field's `data-field-key` or `data-field` wrapper. The summary is re-created after each failed submit, so it is announced and focused again. It draws nothing without errors.

### Props

`CheckoutErrorSummary` takes no props. It reads the errors from the checkout context, so it must render inside [`Checkout`](#checkout).

## `CheckoutOrderSummary`

The order summary beside the steps: a Card (`.ec-checkout-summary`) with the lines (a thumbnail carrying the quantity, the name, the options or "Free gift", and the line total) and the [totals](cart.md#ordertotals), which follow the shipping rate and tax as the shopper chooses them. "Edit cart" links to the cart. It is sticky beside the steps from 1024px. Below that, a "Show order summary" bar with the total opens it.

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `summary` | `StorefrontCartSummary \| null` | Required | The cart's lines and totals. |
| `cartUrl` | `string \| null` | Required | Where "Edit cart" links. `null` hides it. |

`CheckoutOrderSummary` doesn't read the checkout context, so you can use it on its own:

```tsx
import type { StorefrontCartSummary } from '@artisanpack-ui/ecommerce-storefront-core';
import { CheckoutOrderSummary } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function Summary({ cart }: { cart: StorefrontCartSummary }): ReactElement {
  return <CheckoutOrderSummary summary={cart} cartUrl="/shop/cart" />;
}
```

## `CheckoutStepSummary`

What a finished step chose, under its title:

- `contact`: the email.
- `address`: the ship-to and bill-to addresses side by side from 640px (`.ec-step-summary__addresses`), or "Same as shipping". The addresses come from the form values, through [`addressLines()`](../reference/functions.md#addresslines).
- `shipping`: the shipping option and what is charged for it, or "Free".
- `review`: what was settled ("Terms accepted", "Account will be created", "Note added"), or "Done".
- `payment`: the gateway's label, "Payment confirmed" or "No payment needed".
- Any other step: "Done".

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `step` | `string` | Required | The step's key. |

It reads the checkout context, so it must render inside [`Checkout`](#checkout).

## `Placement`

An order that is placed but not paid yet (`.ec-placement`). One centered Card: a warning clock icon, "Finish paying for order {number}" (the page's h1 when the checkout shows its title, else an h2), a line saying the order is saved, an error Alert with the payment problem, the order's item count, shipping and total, then the payment driver for the order's own payment. Confirming the payment finishes the order. Without a payment setup, a warning says to contact the store. The [error summary](#checkouterrorsummary) comes first.

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `placement` | `StorefrontCheckoutPlacement` | Required | The placed order's number and details (`order`, which may be `null`). |

It reads the checkout context, so it must render inside [`Checkout`](#checkout). `Checkout` draws it when the `placement` prop is set.
