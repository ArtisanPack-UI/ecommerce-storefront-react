---
title: Client Registries
menu_order: 10
meta_description: The React storefront's client registries, their built-in components, the props each registry's components get, and how to replace, wrap or remove a built-in.
---

# Client Registries

The server decides what a page shows and names a key for each part: the product type's purchase form, a payment driver, a header action, a section. The React storefront looks each key up in a client registry and draws the component registered under it. A satellite or host adds its own parts, or changes the built-in ones, by registering React components when the `ap.ecommerceStorefront.register` action fires.

The server side (where each key comes from, and the `ap.ecommerceStorefrontInertia.*` filters that add or remove entries) is covered in the [ecommerce-storefront-inertia client hooks docs](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/client-hooks). The registry methods (`register()`, `unregister()`, `has()`, `get()`, `all()`) and the `ClientRegistry` contract are documented there too, under [Registry methods](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/client-hooks#registry-methods).

## When registration happens

The registries are created once per page load, the first time anything looks them up: a storefront page, a commerce block or a call to `getRegistries()`:

1. The page wrapper adds every built-in registration (`registerBuiltIns()`), whatever page the shopper starts on.
2. The registries are created and the built-ins fill them.
3. `ap.ecommerceStorefront.register` fires with the registries (`ReactStorefrontRegistries`).
4. The page renders, looking components up as it goes.

Because the built-ins are already in place when the action fires, a callback can replace, wrap or remove any of them, and the change sticks. Pages load on demand, so the built-ins can't wait for the page that draws them: a shopper who lands on the catalog would otherwise get the product page's built-ins after the action fired, and a removed section would come back.

A commerce block drawn outside a storefront page adds the built-ins the same way before it looks anything up, so it can be what creates the registries and fires the action.

## Where to register

Add your callback before anything creates the registries: the first storefront page, the first commerce block (`StorefrontBlock`, `hydrateStorefrontBlocks()`) or a call to `getRegistries()`. A callback added later never runs, because the action fires only once per page load. Put it in a module and import that module at the top of every entry that renders storefront pages or blocks, the SSR entry too:

```tsx
// resources/js/ecommerce-storefront.tsx
import '@artisanpack-ui/css';
import '@artisanpack-ui/ecommerce-storefront-core/storefront.css';
import './ecommerce-storefront-extensions';
import { loadTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import { resolveEcommerceStorefrontPage } from '@artisanpack-ui/ecommerce-storefront-react';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

loadTranslations();

createInertiaApp({
  resolve: (name) => resolveEcommerceStorefrontPage(name),
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
```

The extensions module adds the callback with `addAction()` from `@artisanpack-ui/hooks-js`, and the hook name from `HOOKS` in `-core`:

```tsx
// resources/js/ecommerce-storefront-extensions.tsx
import { addAction } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactStorefrontRegistries } from '@artisanpack-ui/ecommerce-storefront-react';

import { SubscriptionForm } from './subscriptions/SubscriptionForm';
import { WishlistButton } from './wishlist/WishlistButton';

addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
  registries.productForms.register('subscription', SubscriptionForm);
  registries.headerActions.register('wishlist', WishlistButton);
});
```

`@artisanpack-ui/hooks-js` keeps one set of hooks per page, shared by every copy of the package, so a callback added from any module reaches the storefront.

## The registries and their built-ins

| Registry | Draws | Built-in keys (position) |
| --- | --- | --- |
| `productForms` | The product page's purchase form, by product type | `simple` (10), `variable` (20), `grouped` (30), `bundled` (40), `digital` (50), `options` (60) |
| `paymentDrivers` | The checkout's payment UI, by driver | `stripe-payment-element` (10), `redirect` (20) |
| `headerActions` | The header's action slots | `currency` (10), `account` (20), `cart` (30) |
| `productCardActions` | Buttons on a product card's image | None |
| `addToCartActions` | Buttons beside "Add to cart" | None |
| `productSections` | Product page sections and the sold-out notice | `reviews` (10), `related-products` (20), `recently-viewed` (30), `sold-out` (40) |
| `cartSections` | Sections below the cart | `related-products` (10) |
| `checkoutSteps` | Checkout steps a satellite adds | None |

The built-in components are exported, so you can reuse or wrap them: `SimpleForm`, `VariableForm`, `GroupedForm`, `BundledForm`, `DigitalForm` and `OptionsForm` ([Product components](../components/product.md)), `StripePayment` and `RedirectPayment` ([Payment Drivers](payment-drivers.md)), `CurrencyAction`, `AccountAction` and `CartHeaderButton` ([Layout components](../components/layout.md)), and `Reviews`, `RelatedProducts`, `RecentlyViewed` and `SoldOutNotice` ([Product components](../components/product.md)).

A key the server sends with no registered component draws nothing. A component registered for a key the server never sends never shows. Where an entry sits on the page comes from the server; the client `position` only orders `all()`.

## What each registry's components get

### `productForms`

The product page looks up `form.component` and renders the component with the form's own props spread in (`form.props`, one of the `StorefrontPurchaseFormProps` types from `-core`). Every form's props include the `StorefrontPurchaseFormBase` keys: `productId`, `addUrl`, `optionsUrl`, `showQuantity`, `quantity`, `maxQuantity`, `canAdd`, `blockedReason`, `unitPrice`, `actions` and `backInStock`. The component is keyed by the form and the product, so it remounts when either changes.

The rest of the page reaches the form through `usePurchaseFormContext()` (`PurchaseFormContextValue`):

| Key | Type | Description |
| --- | --- | --- |
| `productName` | `string \| null` | The product's name, for the steppers' labels. |
| `productUrl` | `string \| null` | The product page's URL, without a query string. |
| `variantId` | `number \| null` | The variant in the page's `?variant=`. |
| `announcement` | `string \| null` | "Added to your cart.", for the form's live region. |
| `notifySubscribed` | `boolean` | The "Notify me" signup just succeeded. |
| `buttonText` | `string \| null` (optional) | The Add-to-Cart block's button text in place of "Add to cart"; `null` for the default. |

Outside a product page (a block, a story) the context holds `null`s and `false`. The Add-to-Cart Button block draws forms from this registry too. End your form with `AddToCart` to get the quantity stepper, the button, the `addToCartActions` buttons and the "Notify me" signup. See [Product components](../components/product.md) and the server side in [ecommerce-storefront-inertia product forms](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/product-forms).

```tsx
import type { StorefrontPurchaseFormBase } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  AddToCart,
  PURCHASE_ERROR_BAG,
  useStorefrontPost,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { useState, type ReactElement } from 'react';

interface SubscriptionFormProps extends StorefrontPurchaseFormBase {
  interval: string;
}

export function SubscriptionForm(props: SubscriptionFormProps): ReactElement {
  const [quantity, setQuantity] = useState<number | null>(props.quantity);
  const { post, processing } = useStorefrontPost(PURCHASE_ERROR_BAG);

  return (
    <div className="ec-purchase-form" data-purchase-form="subscription">
      <AddToCart
        form={props}
        formId={`ec-product-${props.productId}`}
        quantity={quantity}
        onQuantityChange={setQuantity}
        onAdd={() => post(props.addUrl, { quantity, interval: props.interval })}
        processing={processing}
      />
    </div>
  );
}
```

### `paymentDrivers`

The checkout's payment step renders `PaymentDriverHost`, which looks up the payment session's `component` and renders it with `PaymentDriverComponentProps`: `context`, `report` and `failure`. See [Payment Drivers](payment-drivers.md#what-a-driver-component-gets).

### `headerActions`

The layout renders one component per entry of `ecommerceStorefront.headerActions`, in the server's order, looked up by the entry's `component`. Each gets `HeaderActionProps`:

| Prop | Type | Description |
| --- | --- | --- |
| `action` | `StorefrontHeaderAction` | The entry: `{ key, component }`. |

The built-ins (`CurrencyAction`, `AccountAction`, `CartHeaderButton`) read what they need from `useStorefront()` and ignore `action`.

### `productCardActions`

A product card renders one component per key in the card's `actions`, over the card's image, skipping keys with no registered component. Each gets:

| Prop | Type | Description |
| --- | --- | --- |
| `card` | `StorefrontProductCard` | The card, as the presenter sends it. |

### `addToCartActions`

`AddToCart` renders one component per key in the form's `actions`, beside the "Add to cart" button, skipping keys with no registered component. Each gets the form's props spread in (as a `productForms` component does), plus:

| Prop | Type | Description |
| --- | --- | --- |
| `formId` | `string` | The form's id prefix, `ec-product-{id}`. |

### `productSections`

The product page renders `StorefrontSections` with the page's `sections`. Each section is `{ key, component, props }`; its component is looked up by `component` and wrapped in a `div.ec-product__section` with `data-product-section` set to the key. It gets:

| Prop | Type | Description |
| --- | --- | --- |
| `...section.props` | `Record<string, unknown>` | The section's props from the server. |
| `sectionKey` | `string` | The section's key. |
| `productId` | `number` | The product's id. Added by the product page. |
| `reviewSubmitted` | `boolean` | The previous request submitted a review. Added by the product page. |

The section's own props win over `productId` and `reviewSubmitted` when both have the same name.

The sold-out notice comes from the same registry: when the page's `soldOut` is set, its `component` is looked up and rendered under the purchase form with only `productId` ([`SoldOutNoticeProps`](../reference/typescript.md)).

### `cartSections`

The cart renders one component per entry of its `sections`, looked up by `component` and wrapped in a `div` with `data-cart-section` set to the key. It gets:

| Prop | Type | Description |
| --- | --- | --- |
| `...section.props` | `Record<string, unknown>` | The section's props from the server. |
| `sectionKey` | `string` | The section's key. |
| `section` | `StorefrontCartSection` | The whole section: `{ key, component, props }`. |

### `checkoutSteps`

A checkout step whose `component` is not `null` is a satellite's step. The checkout looks it up and renders it as the open step's form with `CheckoutStepComponentProps`:

| Prop | Type | Description |
| --- | --- | --- |
| `step` | `StorefrontCheckoutStep` | The step, with its `completeUrl`. |
| `complete` | `(data?: Record<string, unknown>) => void` | Posts `data` to the step's `completeUrl`, moving the checkout on. |

```tsx
import { __ } from '@artisanpack-ui/ecommerce-storefront-core';
import type { CheckoutStepComponentProps } from '@artisanpack-ui/ecommerce-storefront-react';
import { Button } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

export function AgeCheck({ step, complete }: CheckoutStepComponentProps): ReactElement {
  return (
    <div>
      <p>{step.label}</p>
      <Button color="primary" onClick={() => complete({ confirmed: true })}>
        {__('I am over 18')}
      </Button>
    </div>
  );
}
```

Core steps (`contact`, `address`, `shipping`, `review`, `payment`) have a `null` component and are always drawn by the storefront. See [Checkout components](../components/checkout.md).

## Replacing a built-in

Register your component under the built-in's key. `register()` replaces the entry with the same key:

```tsx
import { addAction } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactStorefrontRegistries } from '@artisanpack-ui/ecommerce-storefront-react';

import { CompactReviews } from './reviews/CompactReviews';

addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
  registries.productSections.register('reviews', CompactReviews, { position: 10 });
});
```

Your component gets the same props the built-in got.

## Wrapping a built-in

Read the built-in with `get()` before you replace it, and render it inside your component:

```tsx
import { addAction } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import type {
  HeaderActionProps,
  ReactStorefrontRegistries,
} from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
  const builtIn = registries.headerActions.get('cart');

  if (undefined === builtIn) {
    return;
  }

  const CartButton = builtIn.component;

  function CartWithBadge(props: HeaderActionProps): ReactElement {
    return (
      <span className="my-cart-action">
        <CartButton {...props} />
      </span>
    );
  }

  registries.headerActions.register('cart', CartWithBadge, { position: builtIn.position });
});
```

## Removing a built-in

`unregister()` removes an entry, so the key draws nothing:

```tsx
import { addAction } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import type { ReactStorefrontRegistries } from '@artisanpack-ui/ecommerce-storefront-react';

addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
  registries.productSections.unregister('recently-viewed');
});
```

> **Tip:** To take a part off the page for good, remove it on the server with the matching `ap.ecommerceStorefrontInertia.*` filter, so its props aren't built or sent at all. Removing it on the client only stops it drawing.

## Filtering page props

The `ap.ecommerceStorefront.pageProps` filter (`HOOKS.pageProps`) runs on every storefront page's props before the page renders, with the page name. Return the props, changed or not, as a new object. A callback that returns anything other than a plain object is ignored.

```ts
import { addFilter } from '@artisanpack-ui/hooks-js';
import { HOOKS, type ProductShowProps } from '@artisanpack-ui/ecommerce-storefront-core';

addFilter(HOOKS.pageProps, (props: Record<string, unknown>, pageName: string) => {
  if ('EcommerceStorefront/Product/Show' !== pageName) {
    return props;
  }

  const { highlights } = props as unknown as ProductShowProps;

  return { ...props, highlights: highlights.slice(0, 2) };
});
```

Under server-side rendering the filter runs on the server too, so don't touch `window` or `document` in it. See [Hooks](../reference/hooks.md).

## Registry functions

Most hosts and satellites only need `HOOKS.register`. These functions are for tests and for drawing storefront parts outside a page. Their full entries are in [Functions](../reference/functions.md).

| Function | What it does |
| --- | --- |
| [`getRegistries()`](../reference/functions.md#getregistries) | Returns the registries. The first call creates them, adds the built-in registrations added so far, and fires `ap.ecommerceStorefront.register`. |
| [`resetRegistries()`](../reference/functions.md#resetregistries) | Forgets the registries, so the next `getRegistries()` builds them and fires the action again. For tests. |
| [`addBuiltInRegistration()`](../reference/functions.md#addbuiltinregistration) | Adds a built-in registration callback. Added before the registries exist, it runs when they are created, before the action. Added after, it runs at once but only fills keys nothing has taken, so it never replaces a satellite's component. |
| [`registerBuiltIns()`](../reference/functions.md#registerbuiltins) | Adds every built-in registration below, once each. The page wrapper and the block components call it. |
| [`registerHeaderActionBuiltIns()`](../reference/functions.md#registerheaderactionbuiltins) | Adds the header actions (`registerHeaderActions`) as a built-in registration, once. |
| [`registerHeaderActions()`](../reference/functions.md#registerheaderactions) | Registers `currency`, `account` and `cart` in the registries you pass. |
| [`registerProductBuiltIns()`](../reference/functions.md#registerproductbuiltins) | Adds the purchase forms and product sections as a built-in registration, once. |
| [`registerProductForms()`](../reference/functions.md#registerproductforms) | Registers the `CORE_PRODUCT_FORMS` in the registries you pass, at positions 10 to 60. |
| [`registerProductSections()`](../reference/functions.md#registerproductsections) | Registers `reviews`, `related-products`, `recently-viewed` and `sold-out` in the registries you pass. |
| [`registerCartBuiltIns()`](../reference/functions.md#registercartbuiltins) | Adds the cart's `related-products` section as a built-in registration, once. |
| [`registerPaymentDrivers()`](../reference/functions.md#registerpaymentdrivers) | Adds the `CORE_PAYMENT_DRIVERS` as a built-in registration, once. |

`CORE_PRODUCT_FORMS` and `CORE_PAYMENT_DRIVERS` map the built-in keys to their components.

The types are `ReactStorefrontRegistries` (`EcommerceStorefrontRegistries<RegisteredComponent>` from `-core`) and `RegisteredComponent` (any React component). See [TypeScript](../reference/typescript.md).

## Testing your registration module

Reset the registries, add your callback, then call `getRegistries()` to fire the action:

```tsx
import { removeAllActions } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  getRegistries,
  registerBuiltIns,
  resetRegistries,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { afterEach, expect, it } from 'vitest';

afterEach(() => {
  removeAllActions(HOOKS.register);
  resetRegistries();
});

it('removes the recently viewed section', async () => {
  await import('./ecommerce-storefront-extensions');

  registerBuiltIns();

  expect(getRegistries().productSections.has('recently-viewed')).toBe(false);
});
```

More on testing with the storefront is in [Testing](../advanced/testing.md).
