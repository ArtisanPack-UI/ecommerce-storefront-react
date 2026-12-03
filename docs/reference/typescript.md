---
title: TypeScript
menu_order: 20
meta_description: Every type exported by @artisanpack-ui/ecommerce-storefront-react, with its shape, and the props type of every component.
---

# TypeScript

Every type the package exports, with its shape. Import them with `import type` from the package root:

```ts
import type {
  CheckoutContextValue,
  ReactStorefrontRegistries,
} from '@artisanpack-ui/ecommerce-storefront-react';
```

The page props types (`CartIndexProps`, `CheckoutIndexProps`, `AccountDashboardProps` and the rest), money, address and order types come from `@artisanpack-ui/ecommerce-storefront-core` and are documented in the [Inertia storefront's TypeScript reference](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript). Every type below is **Since:** 1.0.0.

## Pages and resolver

### `EcommerceStorefrontResolverOptions`

Options for [`createEcommerceStorefrontResolver()`](functions.md#createecommercestorefrontresolver).

```ts
interface EcommerceStorefrontResolverOptions {
  /** Draws a storefront page name this package has no page for, instead of rejecting. */
  fallback?: (name: string) => StorefrontPageComponent | Promise<StorefrontPageComponent>;
}
```

### `StorefrontPageComponent`

A page component with Inertia's optional persistent `layout`, a function that wraps the page element (`storefrontLayout`, `checkoutLayout`). Typed so a resolver returning these pages is accepted by `createInertiaApp({ resolve })` in Inertia 2 and 3.

```ts
type StorefrontPageComponent<TProps = any> = ComponentType<TProps> & {
  layout?: (page: ReactNode) => ReactNode;
};
```

### `StorefrontPageSnapshot`

The parts of an Inertia page the storefront components read, returned by [`useStorefrontPage()`](functions.md#usestorefrontpage).

```ts
interface StorefrontPageSnapshot {
  /** The page component's name. */
  component: string;
  /** The page's props. */
  props: Record<string, unknown>;
  /** The page's URL. */
  url: string;
}
```

### `StorefrontChrome`

The chrome around the page: the full storefront header and footer, or the checkout's slim secure header with no footer.

```ts
type StorefrontChrome = 'default' | 'checkout';
```

## Registries

### `RegisteredComponent`

Any React component a registry holds. Each registry documents the props its components receive; see [Client registries](../extending/client-registries.md).

```ts
type RegisteredComponent = ComponentType<any>;
```

### `ReactStorefrontRegistries`

The client registries with React components, returned by [`getRegistries()`](functions.md#getregistries). `EcommerceStorefrontRegistries` comes from `-core`.

```ts
type ReactStorefrontRegistries = EcommerceStorefrontRegistries<RegisteredComponent>;
```

## Toasts

### `StorefrontToaster`

The design-system toaster the storefront shows its toasts on, returned by [`getStorefrontToaster()`](functions.md#getstorefronttoaster). It is the return type of `@artisanpack-ui/react`'s `createToaster()`.

```ts
type StorefrontToaster = ReturnType<typeof createToaster>;
```

## Cart

### `CartDrawerState`

The cart drawer's state, returned by [`useCartDrawer()`](functions.md#usecartdrawer). The layout keeps it so it survives Inertia visits.

```ts
interface CartDrawerState {
  /** Whether the drawer is open. */
  open: boolean;
  /** Opens or closes the drawer. */
  setOpen: (open: boolean) => void;
  /** Whether a drawer is on the page to open. */
  available: boolean;
  /** Marks a drawer as on the page, or gone. */
  setAvailable: (available: boolean) => void;
  /** The element that opened the drawer, for focus to go back to. */
  opener: RefObject<HTMLElement | null>;
  /** Opens the drawer, remembering the element that opened it. */
  openFrom: (opener: HTMLElement | null) => void;
}
```

### `JsonAnswer`

A JSON answer from [`postJson()`](functions.md#postjson): its status and body. The body is `null` when it wasn't JSON or the request failed; the status is `0` when the request failed.

```ts
interface JsonAnswer<TBody> {
  status: number;
  body: TBody | null;
}
```

## Catalog

### `ListingQuery`

A listing's state (`StorefrontListingState` from `-core`) plus the page, for [`buildQuery()`](functions.md#buildquery) and [`listingUrl()`](functions.md#listingurl).

```ts
type ListingQuery = StorefrontListingState & {
  page?: number;
};
```

### `PriceRangeValue`

The bounds chosen in the price range, in minor units. `null` leaves that end open.

```ts
interface PriceRangeValue {
  from: number | null;
  to: number | null;
}
```

### `QuickAdd`

The quick add state, returned by [`useQuickAdd()`](functions.md#usequickadd).

```ts
interface QuickAdd {
  /** The id of the product being added, or null. */
  pending: number | null;
  /** Adds a card's product to the cart. */
  add: (card: StorefrontProductCard) => void;
}
```

## Product

### `PurchaseFormContextValue`

What a purchase form needs from the page around it, read with [`usePurchaseFormContext()`](functions.md#usepurchaseformcontext). Outside a product page the defaults apply.

```ts
interface PurchaseFormContextValue {
  /** The product's name, for the steppers' labels. */
  productName: string | null;
  /** The product page's URL, without a query string. */
  productUrl: string | null;
  /** The variant in the page's `?variant=`. */
  variantId: number | null;
  /** "Added to your cart.", for the form's live region. */
  announcement: string | null;
  /** The "Notify me" signup just succeeded. */
  notifySubscribed: boolean;
  /** The Add-to-Cart block's button text, replacing "Add to cart"; null for the default. */
  buttonText?: string | null;
}
```

## Checkout

### `CheckoutContextValue`

What the checkout context holds, returned by [`useCheckout()`](functions.md#usecheckout).

```ts
interface CheckoutContextValue {
  props: CheckoutProps;
  /** The page's errors and the open step's setup problems, keyed alike. */
  errors: Record<string, string>;
  /** Posts to a checkout route; ignored when the route is null. */
  post: (
    url: string | null,
    data: Record<string, unknown>,
    mode?: CheckoutPostMode,
    callbacks?: CheckoutPostCallbacks,
  ) => void;
  /** Opens a step (`?step=`), as "Edit" and "Change address" do. */
  goTo: (step: string) => void;
  /** The URL being posted to, while a request runs. */
  processing: string | null;
  /** Bumped by every failed submit, so the error summary is announced again. */
  errorRound: number;
  /** The last payment failure, kept so it survives the driver remounting. */
  paymentFailure: PaymentDriverFailure | null;
  /** Records a payment failure: the driver's own, or the server's refusal. */
  reportPaymentFailure: (message: string, source: 'driver' | 'server') => void;
  /** Forgets the last payment failure. */
  clearPaymentFailure: () => void;
}
```

### `CheckoutPostMode`

How a checkout request keeps the page. `step` is a submit that moves on: a fresh page when it works, the input kept when it fails. `keep` is a choice applied straight away (a shipping rate, a gateway): the page keeps its state, so focus stays on the control.

```ts
type CheckoutPostMode = 'step' | 'keep';
```

### `CheckoutPostCallbacks`

Called when a checkout request finishes.

```ts
interface CheckoutPostCallbacks {
  onSuccess?: () => void;
  onError?: (errors: Record<string, string>) => void;
  onFinish?: () => void;
}
```

### `CheckoutStepComponentProps`

The props a satellite's checkout step component gets from the `checkoutSteps` registry. See [Checkout](../components/checkout.md#checkout).

```ts
interface CheckoutStepComponentProps {
  /** The step, with its `completeUrl`. */
  step: StorefrontCheckoutStep;
  /** Posts to the step's `completeUrl`, moving the checkout on. */
  complete: (data?: Record<string, unknown>) => void;
}
```

```tsx
import type { CheckoutStepComponentProps } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function GiftMessageStep({ step, complete }: CheckoutStepComponentProps): ReactElement {
  return (
    <button type="button" onClick={() => complete({ message: 'Happy birthday' })}>
      Continue past {step.label}
    </button>
  );
}
```

## Payment drivers

These types are used when writing a payment driver; see [Payment drivers](../extending/payment-drivers.md).

### `PaymentDriverComponentProps`

What the checkout gives the component registered for a payment driver.

```ts
interface PaymentDriverComponentProps<TProps extends object = Record<string, unknown>> {
  /** The session to pay, the driver's props, the return URL and the payable check. */
  context: PaymentDriverContext<TProps>;
  /** Hands the driver's result to the checkout; resolves with where the shopper ended up. */
  report: (result: PaymentDriverResult) => Promise<PaymentReportOutcome | void>;
  /** The latest failure the checkout knows of, or null. */
  failure: PaymentDriverFailure | null;
}
```

`PaymentDriverContext` and `PaymentDriverResult` come from `-core`.

### `PaymentDriverFailure`

A payment failure the checkout knows of. The id changes with every failure, so the same message is shown again.

```ts
interface PaymentDriverFailure {
  id: number;
  message: string;
  /** `server`: the server refused a confirmed payment (the default). `driver`: the driver's own failure. */
  source?: 'driver' | 'server';
}
```

### `PaymentDriverStatus`

Where a driver is: ready, taking the payment, or done (the checkout is placing the order, or the browser is leaving for the provider).

```ts
type PaymentDriverStatus = 'idle' | 'paying' | 'placing';
```

### `PaymentReportOutcome`

Where a reported result left the shopper: on their way elsewhere (`left`), or still on the checkout (`stayed`), when the driver should give "Pay" back.

```ts
type PaymentReportOutcome = 'left' | 'stayed';
```

### `UsePaymentDriver`

What [`usePaymentDriver()`](functions.md#usepaymentdriver) returns.

```ts
interface UsePaymentDriver {
  /** The element the driver mounts its UI in. */
  elementRef: RefObject<HTMLDivElement | null>;
  /** Takes the payment. Ignored while a payment is under way. */
  pay: () => Promise<void>;
  status: PaymentDriverStatus;
  /** The failure to show, as plain text, or null. */
  error: string | null;
  /** Bumped with every error, so a live region can announce the same message again. */
  errorId: number;
}
```

### `StripeDriverCallbacks`

What the Stripe driver from [`createStripePaymentElementDriver()`](functions.md#createstripepaymentelementdriver) tells its component.

```ts
interface StripeDriverCallbacks {
  /** Stripe's form is ready to take a payment. */
  onReady: () => void;
  /** Stripe.js or the form couldn't load. */
  onLoadError: (message: string) => void;
}
```

### `StripeLoader`

Loads Stripe.js. `@stripe/stripe-js` is an optional peer, imported only when a Stripe payment form mounts, so a store without Stripe never needs it. `StripeElementLocale` and `Stripe` are `@stripe/stripe-js` types.

```ts
type StripeLoader = (
  publishableKey: string,
  options: { locale: StripeElementLocale },
) => Promise<Stripe | null>;
```

## Visual-editor blocks

See [Visual-editor blocks](../extending/visual-editor-blocks.md).

### `StorefrontBlockComponentProps`

What a commerce block's component gets: the block's props (the `-core` props type for its name) and its clamped attributes.

```ts
interface StorefrontBlockComponentProps<TProps = unknown> {
  /** The block's props, as its presentation carries them. */
  props: TProps;
  /** The block's attributes, clamped to its schema. */
  attributes: Record<string, unknown>;
}
```

### `StorefrontBlockComponent`

A commerce block's component, as [`registerStorefrontBlock()`](functions.md#registerstorefrontblock) takes it.

```ts
type StorefrontBlockComponent = ComponentType<StorefrontBlockComponentProps<any>>;
```

### `StorefrontBlockSettings`

Settings for commerce blocks drawn outside the storefront's pages, for [`configureStorefrontBlocks()`](functions.md#configurestorefrontblocks).

```ts
interface StorefrontBlockSettings {
  /** The storefront's home URL (`/shop` by default), which the blocks build the storefront's routes from. */
  storefrontUrl?: string | null;
  /** The `blocks.props` route's URL, when it isn't `{storefrontUrl}/blocks/props`. */
  propsUrl?: string | null;
  /** The locale, when the document's `lang` isn't it (`pt_BR`). */
  locale?: string;
}
```

### `BlockPresentationState`

A block's presentation as it loads, returned by [`useBlockPresentation()`](functions.md#useblockpresentation).

```ts
type BlockPresentationState =
  | { status: 'loading' }
  | { status: 'ready'; presentation: StorefrontBlockPresentation | null }
  | { status: 'error' };
```

### `HydrateStorefrontBlocksOptions`

Options for [`hydrateStorefrontBlocks()`](functions.md#hydratestorefrontblocks).

```ts
interface HydrateStorefrontBlocksOptions {
  /** The Inertia page the islands sit on; leave it out on a page Inertia didn't render. */
  page?: StorefrontPageSnapshot | null;
  /** Hydrate only the islands marked `data-ec-block-interactive`. */
  interactiveOnly?: boolean;
}
```

### `StorefrontBlockIsland`

What an island's markup is trusted to say, returned by [`readBlockIsland()`](functions.md#readblockisland). Its props are never read from the markup.

```ts
interface StorefrontBlockIsland {
  /** The block's name, one this package draws. */
  name: StorefrontBlockName;
  /** The block's attributes, which the `blocks.props` route clamps again. */
  attributes: Record<string, unknown>;
  /** Marked `data-ec-block-interactive`. */
  interactive: boolean;
}
```

### `StorefrontTemplateRenderer`

Draws a template's block tree, usually visual-editor's renderer. Set it with [`setStorefrontTemplateRenderer()`](functions.md#setstorefronttemplaterenderer).

```ts
type StorefrontTemplateRenderer = (
  tree: StorefrontTemplateBlock[],
  template: StorefrontTemplate,
) => ReactNode;
```

## Component props

Each component's props type. The props tables are on the component's page.

| Type | Component | Documented in |
|---|---|---|
| `StorefrontLayoutProps` | `StorefrontLayout` | [Layout](../components/layout.md) |
| `HeaderActionProps` | Every component in the `headerActions` registry (`{ action: StorefrontHeaderAction }`) | [Layout](../components/layout.md) |
| `HeaderSearchProps` | `HeaderSearch` | [Layout](../components/layout.md) |
| `StorefrontBreadcrumbsProps` | `StorefrontBreadcrumbs` | [Layout](../components/layout.md) |
| `AddressProps` | `Address` | [Shared components](../components/shared.md) |
| `AddressFormProps` | `AddressForm` | [Shared components](../components/shared.md) |
| `CategoryGridProps` | `CategoryGrid` | [Shared components](../components/shared.md) |
| `ChoiceCardsProps` | `ChoiceCards` | [Shared components](../components/shared.md) |
| `CurrencySwitcherProps` | `CurrencySwitcher` | [Shared components](../components/shared.md) |
| `EmptyStateProps` | `EmptyState` | [Shared components](../components/shared.md) |
| `FieldProps` | `Field` | [Shared components](../components/shared.md) |
| `GalleryProps` | `Gallery` | [Shared components](../components/shared.md) |
| `MoneyProps` | `Money` | [Shared components](../components/shared.md) |
| `PriceProps` | `Price` | [Shared components](../components/shared.md) |
| `PriceRangeProps` | `PriceRange` | [Shared components](../components/shared.md) |
| `ProductCardProps` | `ProductCard` | [Shared components](../components/shared.md) |
| `QuantityProps` | `Quantity` | [Shared components](../components/shared.md) |
| `RatingInputProps` | `RatingInput` | [Shared components](../components/shared.md) |
| `RatingSummaryProps` | `RatingSummary` | [Shared components](../components/shared.md) |
| `SearchBoxProps` | `SearchBox` | [Shared components](../components/shared.md) |
| `SkeletonProps` | `Skeleton` | [Shared components](../components/shared.md) |
| `StockStatusProps` | `StockStatus` | [Shared components](../components/shared.md) |
| `SwatchesProps` | `Swatches` | [Shared components](../components/shared.md) |
| `CatalogFiltersProps` | `CatalogFilters` | [Catalog](../components/catalog.md) |
| `CatalogListingProps` | `CatalogListing` | [Catalog](../components/catalog.md) |
| `ProductGridProps` | `ProductGrid` | [Catalog](../components/catalog.md) |
| `AddToCartProps` | `AddToCart` | [Product](../components/product.md) |
| `StorefrontSectionsProps` | `StorefrontSections` | [Product](../components/product.md) |
| `ReviewsProps` | `Reviews` | [Product](../components/product.md) |
| `RelatedProductsProps` | `RelatedProducts` | [Product](../components/product.md) |
| `SoldOutNoticeProps` | `SoldOutNotice` and any sold-out notice registered in `productSections` | [Product](../components/product.md#soldoutnotice) |
| `RelatedProductsRowProps` | `RelatedProductsRow` | [Product](../components/product.md) |
| `RelatedProductsPlaceholderProps` | `RelatedProductsPlaceholder` | [Product](../components/product.md) |
| `RecentlyViewedProps` | `RecentlyViewed` | [Product](../components/product.md) |
| `RecentlyViewedPlaceholderProps` | `RecentlyViewedPlaceholder` | [Product](../components/product.md) |
| `CartProps` | `Cart` (`CartIndexProps` from `-core`) | [Cart](../components/cart.md#cart) |
| `LineControlsProps` | `LineControls` | [Cart](../components/cart.md#linecontrols) |
| `OrderTotalsProps` | `OrderTotals` | [Cart](../components/cart.md#ordertotals) |
| `ShippingEstimateProps` | `ShippingEstimate` | [Cart](../components/cart.md#shippingestimate) |
| `CheckoutProps` | `Checkout` (`CheckoutIndexProps` without `ecommerceStorefront` and `errors`, plus `showTitle?: boolean`) | [Checkout](../components/checkout.md#checkout) |
| `CheckoutOrderSummaryProps` | `CheckoutOrderSummary` | [Checkout](../components/checkout.md#checkoutordersummary) |
| `CheckoutStepSummaryProps` | `CheckoutStepSummary` | [Checkout](../components/checkout.md#checkoutstepsummary) |
| `PlacementProps` | `Placement` | [Checkout](../components/checkout.md#placement) |
| `PaymentDriverHostProps` | `PaymentDriverHost` | [Payment drivers](../extending/payment-drivers.md) |
| `StripePaymentProps` | `StripePayment` (`PaymentDriverComponentProps` plus `loader?: StripeLoader`) | [Payment drivers](../extending/payment-drivers.md) |
| `OrderConfirmationViewProps` | `OrderConfirmation` (`OrderConfirmationProps` plus `showTitle?: boolean`) | [Orders and account](../components/orders-and-account.md#orderconfirmation) |
| `OrderDetailsProps` | `OrderDetails` | [Orders and account](../components/orders-and-account.md#orderdetails) |
| `OrderLookupViewProps` | `OrderLookup` (`OrderLookupProps` plus `showTitle?: boolean`) | [Orders and account](../components/orders-and-account.md#orderlookup) |
| `OrderLookupLinkProps` | `OrderLookupLink` | [Orders and account](../components/orders-and-account.md#orderlookuplink) |
| `OrderShowProps` | `OrderShow` (`AccountOrderShowProps` plus `showTitle?: boolean`) | [Orders and account](../components/orders-and-account.md#ordershow) |
| `AccountShellProps` | `AccountShell` | [Orders and account](../components/orders-and-account.md#accountshell) |
| `AccountDashboardViewProps` | `AccountDashboard` (`AccountDashboardProps` without `shell`, plus `greeting` and `showTitle`) | [Orders and account](../components/orders-and-account.md#accountdashboard) |
| `AccountOrdersViewProps` | `AccountOrders` (`AccountOrdersProps` without `shell`, plus `showTitle`) | [Orders and account](../components/orders-and-account.md#accountorders) |
| `AccountAddressesViewProps` | `AccountAddresses` (`AccountAddressesProps` without `shell`, plus `showTitle`) | [Orders and account](../components/orders-and-account.md#accountaddresses) |
| `AccountDownloadsViewProps` | `AccountDownloads` (`AccountDownloadsProps` without `shell`) | [Orders and account](../components/orders-and-account.md#accountdownloads) |
| `AccountProfileViewProps` | `AccountProfile` (`AccountProfileProps` without `shell`) | [Orders and account](../components/orders-and-account.md#accountprofile) |
| `AccountClaimViewProps` | `AccountClaim` (`AccountClaimProps` without `shell`) | [Orders and account](../components/orders-and-account.md#accountclaim) |
| `StorefrontBlockProps` | `StorefrontBlock` | [Visual-editor blocks](../extending/visual-editor-blocks.md) |
| `BlockPageProps` | `BlockPage` | [Visual-editor blocks](../extending/visual-editor-blocks.md) |
| `StorefrontBlockRootProps` | `StorefrontBlockRoot` | [Visual-editor blocks](../extending/visual-editor-blocks.md) |
| `StorefrontBlockRendererProps` | `StorefrontBlockRenderer` | [Visual-editor blocks](../extending/visual-editor-blocks.md) |
| `StorefrontTemplateContentProps` | `StorefrontTemplateContent` | [Visual-editor blocks](../extending/visual-editor-blocks.md) |
| `CartPreviewProps` | `CartPreview` | [Visual-editor blocks](../extending/visual-editor-blocks.md) |
| `CheckoutPreviewProps` | `CheckoutPreview` | [Visual-editor blocks](../extending/visual-editor-blocks.md) |
