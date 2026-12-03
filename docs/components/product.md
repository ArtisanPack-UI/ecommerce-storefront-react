---
title: Product
menu_order: 40
meta_description: The product page components: the add-to-cart row, the six purchase forms, the section renderer and the built-in sections.
---

# Product

The product page draws its purchase form and its sections from client registries. The server names a form by its `productForms` key and each section by its `productSections` key, and the page draws whatever component is registered there. The built-ins below register under those keys before `ap.ecommerceStorefront.register` fires, so a satellite can replace, wrap or remove them. See [Client Registries](../extending/client-registries.md).

The server side of product forms and sections is covered in [Product Forms](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/product-forms) and [Product Page](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/product-page) in the -inertia docs.

The page also uses shared components for its top half: the [Gallery](shared.md#gallery), [RatingSummary](shared.md#ratingsummary), [Price](shared.md#price) and [StockStatus](shared.md#stockstatus).

## Purchase forms

The page draws the form named by its `form` prop (`{ component, props }`), looked up in the `productForms` registry, and passes it `form.props` and nothing else, as it would a third-party form. The built-in forms register under the product type keys the server's `ProductFormRegistry` uses:

| Key | Component | Position |
|---|---|---|
| `simple` | `SimpleForm` | 10 |
| `variable` | `VariableForm` | 20 |
| `grouped` | `GroupedForm` | 30 |
| `bundled` | `BundledForm` | 40 |
| `digital` | `DigitalForm` | 50 |
| `options` | `OptionsForm` | 60 |

The same map is exported as `CORE_PRODUCT_FORMS`, and `registerProductForms()` registers it. See [Functions](../reference/functions.md#core_product_forms).

Every form draws a `div.ec-purchase-form` with `data-purchase-form` set to its key, and ends with the [AddToCart](#addtocart) row. Each form's element ids start with `ec-product-{productId}`. Every form receives the props of `StorefrontPurchaseFormBase`:

| Prop | Type | Description |
|---|---|---|
| `productId` | `number` | The product's id. |
| `addUrl` | `string` | Where the form posts its fields (`quantity`, plus the form's own). |
| `optionsUrl` | `string` | Where the form posts its state to redraw (the options form's `options`, the variable form's `selected` and the `changed` group). It answers a `StorefrontPurchaseFormRedraw`. |
| `showQuantity` | `boolean` | Whether the form has a shared quantity. False for the grouped form, which has one per row. |
| `quantity` | `number` | The starting quantity. |
| `maxQuantity` | `number` | The most one line may hold. |
| `canAdd` | `boolean` | Whether the product can be added now. |
| `blockedReason` | `string \| null` | Why the button is disabled, shown beside it. |
| `unitPrice` | `StorefrontMoney \| null` | One unit's price. The button shows it times the quantity. `null` hides the line price. |
| `actions` | `string[]` | Keys from the `addToCartActions` registry, drawn beside the button. |
| `backInStock` | `StorefrontBackInStock \| null` | The "Notify me" signup that replaces the quantity and button, or `null`. |

Each form posts with Inertia in the `purchase` error bag ([`PURCHASE_ERROR_BAG`](../reference/functions.md#purchase_error_bag)) through [`useStorefrontPost()`](../reference/functions.md#usestorefrontpost), reloading only the props a write changes. The form-specific props below are typed in [TypeScript](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript) in the -inertia docs.

### SimpleForm

The `simple` form: a quantity and "Add to cart". It posts `quantity` to `addUrl`. It takes `StorefrontSimpleFormProps`, which is `StorefrontPurchaseFormBase` with nothing added.

### VariableForm

The `variable` form: a [Swatches](shared.md#swatches) group, or a select past the server's `product.variation_select_after` values, per attribute. A choice posts `selected` and the `changed` group to `optionsUrl`, which answers the redrawn form: availability, a cleared choice and its notice (`selectionNotice`), and the matching variant. A new variant then reloads the page's price, stock and gallery with `?variant=` (the props in [`VARIANT_RELOAD`](../reference/functions.md#variant_reload)), as the Livewire page follows the choice. "Add to cart" posts `quantity`, `selected` and `variant_id`, and "Notify me" also posts `selected`.

It reads the product's URL and the page's variant from the [purchase form context](#purchaseformcontext). It takes `StorefrontVariableFormProps`: the base props plus `groups`, `selected`, `variantId`, `matrix`, `soldOutSelectable`, `missingChoice` and `selectionNotice`.

### GroupedForm

The `grouped` form: a table (`ec-grouped-table`) of the group's products with a quantity box per buyable row, the running item count and total (`ec-grouped-summary`), and "Add selected to cart". It posts `quantities` (row id to quantity). With no rows it says none of the products are available. The count and total come from [`groupedSummary()`](../reference/functions.md#groupedsummary).

It takes `StorefrontGroupedFormProps`: the base props plus `rows`.

### BundledForm

The `bundled` form: the set's contents as checked, disabled checkboxes ("In this set", `ec-bundle-items`), the set's total times the quantity, and the saving badge (`ec-bundle-total`). The button reads "Add set to cart" and carries no line price. It posts `quantity`.

It takes `StorefrontBundledFormProps`: the base props plus `items`, `total` and `saving` (for one set).

### DigitalForm

The `digital` form: the license choice as radio cards (when the product has license types), the download notes (`ec-digital-notes`), then the row. It posts `quantity`, plus `license_type` when there are license types.

It takes `StorefrontDigitalFormProps`: the base props plus `notes`, `licenseTypes` and `licenseType`.

### OptionsForm

The `options` form: a product type's storefront options. It draws one field (`ec-option-field`) per visible option: text, textarea, number, quantity, select, radio or [choice cards](shared.md#choicecards), [swatches](shared.md#swatches), checkbox, or an info row. A limited text field shows a character count, and the engine's quote ("$42.00 including options", `ec-option-price`) shows when the form has one. A reactive form posts its options to `optionsUrl` on each change and redraws from the answer: which fields show, what's disabled, the quote. "Add to cart" posts `quantity` and `options`.

Field values are read and written by dot-notation name with [`optionValue()`](../reference/functions.md#optionvalue) and [`withOptionValue()`](../reference/functions.md#withoptionvalue). When `separately` is on, each quantity field adds its own line and the row has no shared quantity.

It takes `StorefrontOptionsFormProps`: the base props plus `fields`, `values`, `separately`, `reactive`, `showsQuote` and `quotedPrice`.

### Writing your own form

A form for a new product type is any component that takes its own props and ends with `AddToCart`. Register it in `productForms` under the key the server's form class uses:

```tsx
import {
  HOOKS,
  type StorefrontPurchaseFormBase,
} from '@artisanpack-ui/ecommerce-storefront-core';
import {
  AddToCart,
  PURCHASE_ERROR_BAG,
  useStorefrontPost,
  type ReactStorefrontRegistries,
} from '@artisanpack-ui/ecommerce-storefront-react';
import { addAction } from '@artisanpack-ui/hooks-js';
import { useState, type ReactElement } from 'react';

interface GiftCardFormProps extends StorefrontPurchaseFormBase {
  amounts: number[];
}

function GiftCardForm(props: GiftCardFormProps): ReactElement {
  const formId = `ec-product-${props.productId}`;
  const [quantity, setQuantity] = useState<number | null>(props.quantity);
  const { post, processing } = useStorefrontPost(PURCHASE_ERROR_BAG);

  return (
    <div className="ec-purchase-form" data-purchase-form="gift-card">
      <AddToCart
        form={props}
        formId={formId}
        quantity={quantity}
        onQuantityChange={setQuantity}
        onAdd={() => post(props.addUrl, { quantity })}
        processing={processing}
      />
    </div>
  );
}

addAction(HOOKS.register, (registries: ReactStorefrontRegistries) => {
  registries.productForms.register('gift-card', GiftCardForm);
});
```

## AddToCart

`ec-add-to-cart`: the row every purchase form ends with. It draws the [quantity stepper](shared.md#quantity) and the "Add to cart" button with the line price (`ec-add-to-cart__row`), the buttons satellites add beside it, why the button is disabled (`ec-add-to-cart__blocked`), and the live regions that say what the last add did ("Added to your cart." or "Not added to your cart: …").

On a sold-out product whose form offers it (`form.backInStock`), the "Notify me" signup (`ec-notify-me`) replaces the quantity and button. It posts `email` and `variant_id`, plus `notifyData`, to the signup's `url`, and says "We'll email you when it's back." once the signup succeeds.

The buttons beside "Add to cart" come from the `addToCartActions` [client registry](../extending/client-registries.md), keyed by `form.actions`. Each gets the form's props spread in, plus `formId`.

The row reads the add's errors from the page's `purchase` error bag, and the announcement, the finished signup and the button text from the [purchase form context](#purchaseformcontext). The line price is [`linePrice()`](../reference/functions.md#lineprice) of the unit price and the quantity.

| Prop | Type | Default | Description |
|---|---|---|---|
| `form` | `StorefrontPurchaseFormBase` | | The form's props. |
| `formId` | `string` | | The form's id prefix, `ec-product-{id}`. |
| `quantity` | `number \| null` | | The chosen quantity. |
| `onQuantityChange` | `(quantity: number \| null) => void` | | Called with a new quantity. |
| `onAdd` | `() => void` | | Adds to the cart. |
| `processing` | `boolean` | | An add is running. Disables the button. |
| `showQuantity` | `boolean` | `true` | Shows the quantity stepper. `form.showQuantity` must allow it too. |
| `buttonLabel` | `string` | "Add to cart" | The button's text. |
| `priceOnButton` | `boolean` | `true` | Adds the line price to the button. |
| `blockedReason` | `string \| null` | `form.blockedReason` | Replaces `form.blockedReason`. |
| `notifyData` | `Record<string, unknown>` | `{}` | Extra fields the "Notify me" signup posts (the variable form's `selected`). |

## PurchaseFormContext

A React context with what a purchase form needs from the page around it. Registered forms receive only their own props, so the product page provides the rest here: the previous request's feedback and the product's URL and variant. Outside a product page (a block or a story) the defaults apply. Read it with [`usePurchaseFormContext()`](../reference/functions.md#usepurchaseformcontext).

Its value, `PurchaseFormContextValue`:

| Field | Type | Default | Description |
|---|---|---|---|
| `productName` | `string \| null` | `null` | The product's name, for the steppers' labels. |
| `productUrl` | `string \| null` | `null` | The product page's URL, without a query string. |
| `variantId` | `number \| null` | `null` | The variant in the page's `?variant=`. |
| `announcement` | `string \| null` | `null` | "Added to your cart.", for the form's live region. |
| `notifySubscribed` | `boolean` | `false` | The "Notify me" signup just succeeded. |
| `buttonText` | `string \| null` | | The Add to Cart block's button text, replacing "Add to cart" (and the grouped and bundled forms' own labels). `null` or unset for the default. |

To draw a form outside the product page, provide the context yourself:

```tsx
import type { StorefrontSimpleFormProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { PurchaseFormContext, SimpleForm } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function QuickBuy({ form }: { form: StorefrontSimpleFormProps }): ReactElement {
  return (
    <PurchaseFormContext.Provider
      value={{
        productName: 'Linen shirt',
        productUrl: '/shop/products/linen-shirt',
        variantId: null,
        announcement: null,
        notifySubscribed: false,
        buttonText: 'Buy now',
      }}
    >
      <SimpleForm {...form} />
    </PurchaseFormContext.Provider>
  );
}
```

## StorefrontSections

Draws a page's sections from a client registry: the product page's sections (`productSections`) and the cart's (`cartSections`). Each section is `{ key, component, props }`. The component registered under `component` gets the section's props, `sectionKey` and any `extra` props, inside a wrapper `div` with the section's key in `keyAttribute`. A section whose component isn't registered draws nothing.

The product page passes `extra={{ productId, reviewSubmitted }}`, so every product section also receives the product's id and the review feedback.

| Prop | Type | Default | Description |
|---|---|---|---|
| `sections` | `StorefrontProductSection[]` | | The sections, in order. |
| `registry` | `'productSections' \| 'cartSections'` | | Which registry draws them. |
| `className` | `string` | `'ec-product__section'` | Each wrapper's class. |
| `keyAttribute` | `string` | `'data-product-section'` | The data attribute naming each wrapper's key. |
| `extra` | `Record<string, unknown>` | `{}` | Props every section gets as well. The section's own props win. |

```tsx
import type { StorefrontProductSection } from '@artisanpack-ui/ecommerce-storefront-core';
import { StorefrontSections } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function ProductExtras({
  productId,
  sections,
}: {
  productId: number;
  sections: StorefrontProductSection[];
}): ReactElement {
  return (
    <StorefrontSections
      sections={sections}
      registry="productSections"
      extra={{ productId, reviewSubmitted: null }}
    />
  );
}
```

## Product sections

The built-in sections register in `productSections`:

| Key | Component | Position |
|---|---|---|
| `reviews` | `Reviews` | 10 |
| `related-products` | `RelatedProducts` | 20 |
| `recently-viewed` | `RecentlyViewed` | 30 |
| `sold-out` | `SoldOutNotice` | 40 |

`registerProductSections()` registers them, and `registerProductBuiltIns()` adds the forms and sections together. See [Functions](../reference/functions.md#registerproductsections). The cart's cross-sells register `RelatedProducts` in `cartSections` as well; see [Cart](cart.md).

### Reviews

The `reviews` section (`section#reviews.ec-reviews`): the "Customer reviews" heading, the average and a rating breakdown that filters the list, the "Write a review" button or why the shopper can't review, the review form, the thank-you notice that takes focus after a submit, and the paged list of reviews (`ec-review`).

The review form (`ec-review-form`) has the [rating input](shared.md#ratinginput), the title and body, the guest's name and email, and the empty honeypot field, with an error summary over it. It posts to `submitUrl` in the `review` error bag ([`REVIEW_ERROR_BAG`](../reference/functions.md#review_error_bag)).

Filtering and paging reload the page's `sections` prop with `?review-rating=` ([`REVIEW_RATING_QUERY`](../reference/functions.md#review_rating_query)) and the pagination's page name, through [`visitWithQuery()`](../reference/functions.md#visitwithquery).

`ReviewsProps` is `StorefrontProductReviews` (`histogram`, `total`, `average`, `summary`, `ratingFilter`, `reviews`, `pagination`, `canReview`, `reason`, `loginUrl`, `guest`, `honeypotName` and `submitUrl`, as the server sends them) plus:

| Prop | Type | Default | Description |
|---|---|---|---|
| `productId` | `number` | `0` | The product's id, for the element ids. |
| `reviewSubmitted` | `{ published: boolean } \| null` | `null` | A review was just submitted (the page's `feedback.reviewSubmitted`). |
| `allowForm` | `boolean` | `true` | Whether the section offers the review form (the Reviews block's `showForm`). Off, it drops the button, the thank-you notice and the eligibility line. |

### RelatedProducts

The `related-products` section: upsells and related products on the product page, and the cart's cross-sells below the cart. It mirrors ecommerce-storefront-livewire's `livewire/product/related-products`.

The suggestions arrive in the page's deferred `relatedProducts` prop (group `related`), keyed by the section's key. Until Inertia has fetched them, it draws [RelatedProductsPlaceholder](#relatedproductsplaceholder). Then it draws [RelatedProductsRow](#relatedproductsrow), or an empty `div[data-related-products]` when there are none for its key. Inside a Single Product block whose props already carry the suggestions, it draws them straight away.

Before the suggestions load, the heading follows the type: "You may also like" for `upsell`, "Frequently bought together" for `cross_sell` (or "Complete your order" on the cart page), and "Related products" otherwise. See [`relatedHeading()`](../reference/functions.md#relatedheading).

| Prop | Type | Default | Description |
|---|---|---|---|
| `sectionKey` | `string` | | The section's key. Its suggestions are `relatedProducts[sectionKey]`. |
| `type` | `string` | | `related`, `upsell` or `cross_sell`. |
| `heading` | `string \| null` | `null` | A heading in place of the type's, for the placeholder. |
| `limit` | `number \| null` | `null` | Placeholder cards while loading (1 to 4). Defaults to 4. |
| `columns` | `number \| null` | | Columns from the section's params. The server applies them to the suggestions (`related.columns`), which the row reads, so the section itself doesn't need them. |
| `addToCartUrl` | `string \| null` | the storefront's `cart/add` | Where a card's "Add to cart" posts. |

### RelatedProductsRow

A loaded row of suggestions (`section.ec-related`), also used by the Related Products block. It draws the heading, previous and next buttons that scroll the row when there is more than one product (respecting right-to-left layouts and reduced motion), and a scrolling list of [product cards](shared.md#productcard) laid out by `data-columns`. It's wrapped in `div[data-related-products]` set to the type, which draws empty when there are no products.

A card's quick add posts `product_id` and `quantity: 1` in the `quickAdd` error bag. On the cart page it also reloads the cart's props.

| Prop | Type | Default | Description |
|---|---|---|---|
| `related` | `StorefrontRelatedProducts` | | The suggestions: `type`, `title`, `columns` and `products`. |
| `addToCartUrl` | `string \| null` | the storefront's `cart/add` | Where a card's "Add to cart" posts. `null` with no storefront base URL turns quick add off. |

### RelatedProductsPlaceholder

The skeleton row (`section.ec-suggestions` in `div[data-related-placeholder]`) shown while the suggestions load: the heading, a "Loading…" status and skeleton cards.

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | | The section's heading. |
| `count` | `number` | `4` | Skeleton cards, 1 to 4. |

### RecentlyViewed

The recently viewed row (`section.ec-recent` in `div[data-recently-viewed]`): small cards with a thumbnail, the name and the price for the products the shopper looked at last. It mirrors ecommerce-storefront-livewire's `livewire/product/recently-viewed`. The recently-viewed satellite fills it through the JSON `recently-viewed` route.

Give it the row (`data`, as the Recently Viewed block's props carry it), or let it load the row from the route. It passes `product`, `limit`, `columns` and `heading` to the route as query parameters. [RecentlyViewedPlaceholder](#recentlyviewedplaceholder) shows while it loads, and the root draws empty when there are no products.

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | `StorefrontRecentlyViewed \| null` | `null` | The row, already loaded. |
| `url` | `string \| null` | the storefront's `recently-viewed` | The route to load from. |
| `productId` | `number \| null` | `null` | The product being viewed, left out of the row. |
| `limit` | `number \| null` | `null` | How many products (and placeholder cards, 4 when unset). |
| `columns` | `number \| null` | `null` | Columns (4 for the placeholder when unset). |
| `heading` | `string \| null` | `null` | A heading in place of "Recently viewed". |
| `refresh` | `boolean` | `false` | With `data`, loads the row again from the route and shows it in place of `data`. The Recently Viewed block uses it, because a page restored from history would otherwise show a stale row. |

```tsx
import { RecentlyViewed } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function LastSeen({ productId }: { productId: number }): ReactElement {
  return <RecentlyViewed productId={productId} limit={6} columns={6} />;
}
```

### RecentlyViewedPlaceholder

The skeleton row (`section.ec-recent` in `div[data-recently-viewed-placeholder]`) shown while the products load.

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | | The section's heading. |
| `count` | `number` | `4` | Skeleton cards, 1 to 12. |
| `columns` | `number` | `4` | Columns, 1 to 6. |

### SoldOutNotice

The `sold-out` notice a sold-out product shows under its purchase form: a neutral alert (`ec-product__sold-out`) titled "This item is sold out" that says it may be restocked. The product page draws it from the page's `soldOut` prop, looked up in `productSections`, rather than with the other sections.

Every component the page draws as the sold-out notice gets `SoldOutNoticeProps`:

| Prop | Type | Default | Description |
|---|---|---|---|
| `productId` | `number` | | The sold-out product's id. The built-in notice doesn't need it; a notice of your own, such as a pre-order prompt, can use it. |

To change the notice, register your own component under `sold-out`, or return your own key from the server's `product.soldOut` filter:

```tsx
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import type { SoldOutNoticeProps } from '@artisanpack-ui/ecommerce-storefront-react';
import { addAction } from '@artisanpack-ui/hooks-js';

addAction(HOOKS.register, (registries) => {
  registries.productSections.register('preorder-notice', ({ productId }: SoldOutNoticeProps) => (
    <a href={`/preorders/${productId}`}>Pre-order this item</a>
  ));
});
```

The server side is covered in [Product Page](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/product-page#sold-out-notice) in the -inertia docs.
