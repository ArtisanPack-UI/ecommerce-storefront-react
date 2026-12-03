---
title: Shared
menu_order: 20
meta_description: The storefront's shared React components: prices, money, fields, addresses, swatches, the gallery, product cards and more.
---

# Shared

These are the building blocks the storefront pages share. Each mirrors an `<x-artisanpack-ec-*>` Blade component from ecommerce-storefront-livewire and draws the same `ec-*` element. Most take a value exactly as the server's presenters send it, already formatted and translated, so they do no formatting of their own.

Components that only draw data are controlled by their props. Form controls (`Field`, `Quantity`, `Swatches`, `ChoiceCards`, `RatingInput`, `PriceRange`, `AddressForm`) take the current value and report changes through a callback, so the parent keeps the state.

The toaster, `Toaster`, is covered in [Toasts](../usage/toasts.md).

## Address

`ec-address`: a postal address, on its own or in a titled card with an "Edit" link. The presenter sends the address already formatted into lines.

Without a `title` it draws `<address class="ec-address">` with one `ec-address__line` per line and the phone last. With no lines it draws "No address" (`ec-address--empty`). With a `title` it wraps the address in a design-system card (`ec-address-card`) whose actions hold the "Edit" link when `editHref` is set.

| Prop | Type | Default | Description |
|---|---|---|---|
| `lines` | `string[]` | | The formatted lines. None draws "No address". |
| `phone` | `string \| null` | `null` | The phone number. |
| `title` | `string \| null` | `null` | A card title, such as "Shipping address". Without one, no card. |
| `editHref` | `string \| null` | `null` | The card's "Edit" link. |
| `className` | `string` | | Extra classes. |

```tsx
import { Address } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function ShipTo({ lines }: { lines: string[] }): ReactElement {
  return <Address lines={lines} title="Shipping address" editHref="/account/addresses" />;
}
```

## AddressForm

`ec-address-form`: an address fieldset that follows the country's format. It draws the country select first, then the name and street fields the form lists, then the region (a select when the country has regions, else optional text), the postal code with the country's label and hint, and the phone last.

When the country changes and `formatUrl` is set, it fetches the new country's format (regions, region label, postal code rules) from the `address-format` JSON route. A new `form.format` from the server replaces the fetched one. Each field is a [Field](#field) whose id and name are `{name}.{field}`, such as `shipping.city`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | | The fields' name prefix, such as `shipping`. Ids and error keys are `shipping.city`. |
| `form` | `StorefrontAddressForm` | | The countries, the fields and the current country's format. |
| `values` | `StorefrontAddressValues` | | The address so far. |
| `onChange` | `(field: StorefrontAddressFieldName, value: string) => void` | | Called with a field and its new value. |
| `onBlur` | `(field: StorefrontAddressFieldName) => void` | | Called when a field loses focus, for forms that check as the shopper goes. |
| `errors` | `Record<string, string>` | `{}` | The page's errors, keyed `{name}.{field}`. |
| `legend` | `string \| null` | `null` | The fieldset's legend. |
| `section` | `string \| null` | `null` | An autocomplete section, such as `shipping`. Tokens become `shipping postal-code`. |
| `formatUrl` | `string \| null` | `null` | The `address-format` JSON route. Without it the format stays as given. |
| `className` | `string` | | Extra classes. |

```tsx
import type {
  StorefrontAddressFieldName,
  StorefrontAddressForm,
  StorefrontAddressValues,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { AddressForm, usePageErrors } from '@artisanpack-ui/ecommerce-storefront-react';
import { useState, type ReactElement } from 'react';

export function BillingAddress({
  form,
  initial,
  formatUrl,
}: {
  form: StorefrontAddressForm;
  initial: StorefrontAddressValues;
  formatUrl: string;
}): ReactElement {
  const [values, setValues] = useState(initial);
  const errors = usePageErrors();

  return (
    <AddressForm
      name="billing"
      section="billing"
      legend="Billing address"
      form={form}
      values={values}
      errors={errors}
      formatUrl={formatUrl}
      onChange={(field: StorefrontAddressFieldName, value: string) =>
        setValues((current) => ({ ...current, [field]: value }))
      }
    />
  );
}
```

## CategoryGrid

`ec-category-grid`: category tiles with images and product counts. It draws a `section.ec-category-grid` with an optional heading and a list of tiles laid out by `data-columns`. Each tile is a card (`ec-category-tile`) with the image (or a placeholder icon) when `showImages` is on, the name linking to the category, and the product count when `showCounts` is on. It draws nothing when there are no tiles.

| Prop | Type | Default | Description |
|---|---|---|---|
| `grid` | `StorefrontCategoryGrid` | | The grid, as the presenter sends it: `tiles`, `columns`, `showCounts`, `showImages` and `heading`. |
| `className` | `string` | | Extra classes. |

## ChoiceCards

`ec-choice-cards`: a fieldset of radio cards, used for shipping methods and bundle choices. Each card (`ec-choice-card`) has a label, a hint or a reason, an optional image, and a price or other note (`meta`). The options say which is selected, and the parent updates them through `onValueChange`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | | The radios' name. |
| `legend` | `string` | | The fieldset's legend. |
| `options` | `StorefrontChoiceCardOption[]` | | The cards, each with `value`, `label`, `hint`, `meta`, `image`, `selected`, `disabled` and `reason`. A `reason` is shown in place of the hint. |
| `idPrefix` | `string` | `ec-choice-{name}` | The inputs' id prefix. |
| `required` | `boolean` | `false` | Marks the group required. |
| `hint` | `string \| null` | `null` | A hint under the legend. |
| `error` | `string \| null` | `null` | The error under the cards. The fieldset becomes focusable when there is one. |
| `describedBy` | `string` | | Extra ids describing the fieldset. |
| `onValueChange` | `(value: string) => void` | | Called with the chosen option's value. |
| `className` | `string` | | Extra classes. |

## CurrencySwitcher

`ec-currency`: the currency switcher, mirroring ecommerce-storefront-livewire's `Currency/Switcher`. It draws a design-system dropdown menu of radio items, shown only when the store sells in more than one currency (`show`). Otherwise it draws only its wrapper.

Choosing a currency posts it to the switcher's `url` as `currency` with an Inertia visit. The redirect back reprices the page. A refused choice comes back as the page's `currency` error, shown under the menu with `role="alert"`.

The layout draws it in the footer, and the [CurrencyAction](layout.md#currencyaction) header action draws it in the header.

| Prop | Type | Default | Description |
|---|---|---|---|
| `switcher` | `StorefrontCurrencySwitcher` | the shared `ecommerceStorefront.currency` | The switcher. |
| `placement` | `string` | `'header'` | Where it sits, as `data-currency-placement`. |

## EmptyState

`ec-empty-state`: the design-system EmptyState with the storefront's defaults, optionally in a card and optionally announced as a live status. Any other attributes (such as `data-*`) go on the outer element, which is the card (`ec-empty-state-card`) when `card` is on.

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | | The heading. |
| `description` | `string \| null` | `null` | The text under the heading. |
| `icon` | `string` | `'inbox'` | The icon name. |
| `size` | `'md' \| 'sm'` | `'md'` | The size. |
| `headingLevel` | `number` | `2` | The heading's level. |
| `card` | `boolean` | `false` | Wraps it in a card. |
| `live` | `boolean` | `false` | Announces it (`role="status"`). |
| `children` | `ReactNode` | | Actions under the description, such as a "Continue shopping" button. |
| `className` | `string` | | Extra classes on the empty state. |

It also accepts the other attributes of a `div`.

```tsx
import { EmptyState } from '@artisanpack-ui/ecommerce-storefront-react';
import { Button } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

export function NoWishlist(): ReactElement {
  return (
    <EmptyState title="Your wishlist is empty" icon="heart" card data-wishlist-empty="">
      <Button href="/shop">Continue shopping</Button>
    </EmptyState>
  );
}
```

## Field

`ec-field`: one form control with its label, hint and error, wrapped in `div.ec-field` so a form can find it by field key (the checkout's error summary links focus it). The control is a design-system Input, Select, Textarea, Password or Checkbox. An optional field's label adds "(optional)", and a required checkbox gets the required star.

The wrapper carries `data-ec-field` (the id) and `data-field-key` (the `errorKey`, else the `name`).

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | | The control's id. |
| `control` | `'input' \| 'select' \| 'textarea' \| 'password' \| 'checkbox'` | `'input'` | Which control to draw. |
| `label` | `string \| null` | `null` | The label. |
| `hint` | `string \| null` | `null` | The hint (a checkbox's description). |
| `error` | `string \| null` | `null` | The error. |
| `options` | `StorefrontSelectOption[]` | `[]` | A select's options. |
| `placeholder` | `string \| null` | `null` | The placeholder. |
| `optional` | `boolean` | `false` | Adds "(optional)" to the label. Not used for checkboxes. |
| `maxLength` | `number \| null` | `null` | An input's or textarea's character limit. |
| `leadingIcon` | `string \| null` | `null` | An input's or password's leading icon. |
| `errorKey` | `string \| null` | | The field's key in the page's `errors`, for `data-field-key`. Defaults to `name`. |
| `name` | `string` | | The control's name. |
| `value` | `string` | | The value of an input, select, textarea or password. |
| `checked` | `boolean` | | A checkbox's state. |
| `required` | `boolean` | `false` | Marks the field required. |
| `disabled` | `boolean` | | Disables the control. |
| `type` | `string` | | An input's `type`. |
| `autoComplete` | `string` | | The autocomplete token. A password field uses `new-password` when given that, else `current-password`. |
| `inputMode` | `'text' \| 'numeric' \| 'decimal' \| 'tel' \| 'email' \| 'url' \| 'search' \| 'none'` | | An input's `inputMode`. |
| `onValueChange` | `(value: string) => void` | | Called with the new value of an input, select, textarea or password. |
| `onCheckedChange` | `(checked: boolean) => void` | | Called with a checkbox's new state. |
| `onBlur` | `(event: FocusEvent<HTMLElement>) => void` | | Called when the control loses focus. |
| `attributes` | `Record<string, unknown>` | `{}` | Any other attributes for the control, such as `data-*`. |

```tsx
import { Field } from '@artisanpack-ui/ecommerce-storefront-react';
import { useState, type ReactElement } from 'react';

export function GiftNote({ error }: { error: string | null }): ReactElement {
  const [note, setNote] = useState('');

  return (
    <Field
      id="gift_note"
      name="gift_note"
      control="textarea"
      label="Gift note"
      maxLength={200}
      optional
      error={error}
      value={note}
      onValueChange={setNote}
    />
  );
}
```

## Gallery

`ec-gallery`: a product's images, with thumbnails, a counter and a zoom lightbox. It draws a `role="region"` labeled ":name images" with the stage (`ec-gallery__stage`) showing one image, a counter badge, a "Zoom" button and, with more than one image, the thumbnails (`ec-gallery__thumbnails`). Choosing a thumbnail shows that image and a polite live region announces it. With no images it draws a placeholder (`ec-gallery--empty`).

The lightbox is the behavior engine's `useLightbox`, so its focus trap, keys and parts match the design system's ImageGallery. It renders at the end of the body with the gallery's text direction.

A variant change can bring up its image with a window event, as in Livewire: dispatch [`GALLERY_SHOW_EVENT`](../reference/functions.md#gallery_show_event) (`ecommerce-gallery-show`) with `{ url, scope }` in its `detail`. The gallery shows the image whose `url` or `full` matches. When the gallery has a `scope`, only events with that scope count.

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `StorefrontGalleryItem[]` | | The images. |
| `name` | `string` | | The product's name, for the region's label and the lightbox title. |
| `active` | `number` | `0` | The image shown first, 0-based. |
| `thumbnails` | `'bottom' \| 'start' \| 'end' \| 'none'` | `'bottom'` | Where the thumbnails go. |
| `zoom` | `boolean` | `true` | Offers the zoom lightbox. |
| `scope` | `string \| null` | `null` | Only `ecommerce-gallery-show` events with this scope change the image. |
| `id` | `string` | generated | The root id. The lightbox parts' ids start with it. |
| `className` | `string` | | Extra classes. |

```tsx
import type { StorefrontGalleryItem } from '@artisanpack-ui/ecommerce-storefront-core';
import { GALLERY_SHOW_EVENT, Gallery } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function ProductImages({ items }: { items: StorefrontGalleryItem[] }): ReactElement {
  return <Gallery items={items} name="Linen shirt" scope="product-7" />;
}

export function showImage(url: string): void {
  window.dispatchEvent(
    new CustomEvent(GALLERY_SHOW_EVENT, { detail: { url, scope: 'product-7' } }),
  );
}
```

## Money

`ec-money`: an amount the server already formatted, or a dash for none. The amount is set left to right (`<bdi dir="ltr">`) in any layout, a negative amount reads "Minus" to screen readers, and a converted amount shows its equivalent in the base currency (`ec-money__equivalent`). A `null` amount, or one with no `formatted` text, draws a dash read as "No amount".

| Prop | Type | Default | Description |
|---|---|---|---|
| `money` | `StorefrontMoney \| null` | | The amount, as the presenter sends it. `null` draws "No amount". |

It also accepts the other attributes of a `span`, including `className`.

```tsx
import type { StorefrontMoney } from '@artisanpack-ui/ecommerce-storefront-core';
import { Money } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function Subtotal({ amount }: { amount: StorefrontMoney | null }): ReactElement {
  return <Money money={amount} data-subtotal="" />;
}
```

## Price

`ec-price`: a product's price. It draws the regular amount, a sale (the sale amount in `<ins>`, the original in `<del>` and a "25% off" badge), a range ("$24.00 – $32.00" or "From $24.00"), "Free", or "Price unavailable" for a `null` price or one whose `kind` is `unavailable`. The tax note follows when the price has one. The root carries `data-size` and `data-on-sale`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `price` | `StorefrontPrice \| null` | | The price. `null` or `unavailable` draws "Price unavailable". |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | The size. |
| `saleBadge` | `boolean` | `true` | Shows the "25% off" badge on a sale price. |
| `from` | `boolean` | `false` | Draws a range as "From $24.00" instead of "$24.00 – $32.00". |
| `showTax` | `boolean` | `true` | Shows the tax note. |

It also accepts the other attributes of a `span`, including `className`.

```tsx
import type { StorefrontPrice } from '@artisanpack-ui/ecommerce-storefront-core';
import { Price } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function CardPrice({ price }: { price: StorefrontPrice }): ReactElement {
  return <Price price={price} size="sm" from saleBadge={false} />;
}
```

## PriceRange

`ec-price-range`: the catalog's price filter, a fieldset with a two-thumb slider and a lowest and highest amount input. Amounts are in minor units, and the inputs show major units. A thumb or input at its bound clears that end (`null`). Typing settles on blur or Enter and snaps to the step. Changes reach `onValueChange` after the debounce, as the Livewire filter refreshes. New bounds in `range` (after a reload or another filter) replace the local ones.

The catalog filters build the `range` from a price filter group with [`priceRangeFor()`](../reference/functions.md#pricerangefor).

| Prop | Type | Default | Description |
|---|---|---|---|
| `range` | `StorefrontPriceRange` | | The bounds, the step, the current `from` and `to`, and the currency details. |
| `label` | `string \| null` | `null` | The legend. `null` draws none. |
| `idPrefix` | `string` | `'ec-price-range'` | The parts' id prefix. |
| `onValueChange` | `(value: PriceRangeValue) => void` | | Called with the new bounds, `{ from, to }` in minor units (`null` leaves an end open), after the debounce. |
| `debounce` | `number` | `400` | The delay before `onValueChange`, in ms. |
| `className` | `string` | | Extra classes. |

## ProductCard

`ec-product-card`: a product in a grid. It draws an `article.apui-card.ec-product-card` with:

- the image, or a placeholder, with a "Sale" badge and the card's custom badges
- the card actions, from the `productCardActions` [client registry](../extending/client-registries.md), keyed by the card's `actions`. Each gets the card as `card`.
- the category, the name linking to the product, the price, and the rating and stock
- the call to action, set by the card's `cta`: "Add to cart" (quick add), "Choose options" (drawn, not a control: the name's link carries it), or a disabled "Sold out"

The name's heading level comes from the card's `headingLevel` (2 to 6). The stock badge shows only when the product isn't simply in stock. The server side of cards, badges and card actions is covered in [Catalog](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/catalog) in the -inertia docs.

| Prop | Type | Default | Description |
|---|---|---|---|
| `card` | `StorefrontProductCard` | | The card, as the presenter sends it. |
| `showPrice` | `boolean` | `true` | Shows the price. |
| `showRating` | `boolean` | `true` | Shows the rating. |
| `onQuickAdd` | `(card: StorefrontProductCard) => void` | | Quick add: called with the card when "Add to cart" is pressed. |
| `quickAddPending` | `boolean` | `false` | Disables "Add to cart" while the quick add is on its way. |

It also accepts the other attributes of an `article`, including `className`.

The catalog wires quick add with [`useQuickAdd()`](../reference/functions.md#usequickadd):

```tsx
import type { StorefrontProductCard } from '@artisanpack-ui/ecommerce-storefront-core';
import { ProductCard, useQuickAdd } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function Picks({
  cards,
  addToCartUrl,
}: {
  cards: StorefrontProductCard[];
  addToCartUrl: string | null;
}): ReactElement {
  const quickAdd = useQuickAdd(addToCartUrl);

  return (
    <ul role="list">
      {cards.map((card) => (
        <li key={card.id}>
          <ProductCard
            card={card}
            onQuickAdd={quickAdd.add}
            quickAddPending={quickAdd.pending === card.id}
          />
        </li>
      ))}
    </ul>
  );
}
```

## Quantity

`ec-quantity`: a number input with decrease and increase buttons. The buttons step the value within `min` and `max`. At a bound the button says so with `aria-disabled` and does nothing, so keyboard focus stays on it. Without a visible label the input is still named ("Quantity, Linen shirt"), and the buttons are named after the item too.

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | | The input's id. |
| `value` | `number \| null` | | The quantity, or `null` while the field is empty. |
| `onValueChange` | `(value: number \| null) => void` | | Called with the new quantity (`null` when the field is cleared). |
| `label` | `string \| null` | `null` | A visible label. Without one the label is screen-reader text. |
| `min` | `number` | `1` | The lowest quantity. |
| `max` | `number \| null` | `null` | The highest quantity. |
| `error` | `string \| null` | `null` | The error. |
| `itemName` | `string \| null` | `null` | Names the input and steppers ("Increase quantity, Oxbow mug"). |
| `size` | `'lg' \| 'md' \| 'sm' \| 'xs'` | `'md'` | The size. |
| `name` | `string` | | The input's name. |
| `disabled` | `boolean` | `false` | Disables the input and buttons. |
| `required` | `boolean` | `false` | Marks the input required. |
| `placeholder` | `string` | | The placeholder. |
| `className` | `string` | | Extra classes. |

```tsx
import { Quantity } from '@artisanpack-ui/ecommerce-storefront-react';
import { useState, type ReactElement } from 'react';

export function MugQuantity(): ReactElement {
  const [quantity, setQuantity] = useState<number | null>(1);

  return (
    <Quantity
      id="mug-quantity"
      itemName="Oxbow mug"
      max={10}
      value={quantity}
      onValueChange={setQuantity}
    />
  );
}
```

## RatingInput

`ec-rating-input`: five star radios for a review's rating, in a `role="radiogroup"` fieldset. The stars light up on hover, ":rating of 5" shows beside them, and the error shows under them.

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | | The fieldset's id. Also the radios' name and id prefix. |
| `value` | `number` | | The chosen rating, 1 to 5, or 0 for none. |
| `onValueChange` | `(value: number) => void` | | Called with the chosen rating. |
| `label` | `string \| null` | `null` | The legend. Defaults to "Rating". |
| `error` | `string \| null` | `null` | The error. |
| `required` | `boolean` | `false` | Marks the rating required. |
| `className` | `string` | | Extra classes. |

## RatingSummary

`ec-rating`: a product's average rating and review count. It draws five read-only stars, the average and the count text, or with `compact` one star, the average and "(12)". With a link it reads as one spoken label ("Rated 4.5 out of 5, 12 reviews"). Without one, that label is screen-reader text. With no reviews it draws "No reviews yet" (`ec-rating--empty`), or nothing with `hideEmpty`.

Only `http(s)://`, root-relative, `#` and `?` links are used. Anything else draws no link.

| Prop | Type | Default | Description |
|---|---|---|---|
| `rating` | `StorefrontRatingSummary` | | The rating, as the presenter sends it. |
| `hideEmpty` | `boolean` | `false` | Draws nothing instead of "No reviews yet" when there are none. |
| `compact` | `boolean` | `false` | One star, the average and "(12)", for product cards. |
| `href` | `string \| null` | the rating's `href` | Links to this URL instead. `null` for no link. |
| `className` | `string` | | Extra classes. |

## SearchBox

`ec-search-box`: the [header search](layout.md#headersearch) in its wrapper, mirroring ecommerce-storefront-livewire's `<x-artisanpack-ec-search-box>`. The layout draws it in the header.

| Prop | Type | Default | Description |
|---|---|---|---|
| `inputId` | `string` | `'ecommerce-header-search'` | The search input's id. |
| `className` | `string` | | Extra classes. |

## Skeleton

`ec-skeleton`: a loading placeholder with a polite "Loading…" status. It draws text lines, product card shapes (`ec-skeleton-card`) or one image, all `aria-hidden`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'text' \| 'card' \| 'image'` | `'text'` | What to draw. |
| `count` | `number` | `3` | How many lines or cards, 1 to 24. |
| `label` | `string` | "Loading…" | The status text. |

It also accepts the other attributes of a `div`, including `className`.

## StockStatus

`ec-stock`: a product's stock status badge. It draws a soft badge with the status icon and label in the status's color. With `compact` (on product cards) it draws a ghost badge with a dot instead, and nothing while the product is in stock.

| Prop | Type | Default | Description |
|---|---|---|---|
| `stock` | `StorefrontStockStatus` | | The stock status, with its label, icon and color. |
| `compact` | `boolean` | `false` | The product card's dot badge, hidden while in stock. |

It also accepts the other attributes of a `span`, including `className`.

## Swatches

`ec-swatches`: a fieldset of option chips (`ec-swatch`), with a color dot or an image where the option has one. They're radios, or checkboxes with `multiple`. The chosen label shows beside the legend, along with counts and price differences (`meta`) and a reason ("Sold out") for an option that can't be chosen. The options say which are selected, and the parent updates them through `onValueChange`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | | The input name. With `multiple` the inputs are named `{name}[]`. |
| `legend` | `string` | | The fieldset's legend. |
| `options` | `StorefrontSwatchOption[]` | | The options, each with `value`, `label`, `color`, `image`, `count`, `meta`, `selected`, `disabled`, `soldOut` and `reason`. |
| `multiple` | `boolean` | `false` | Checkboxes instead of radios. |
| `idPrefix` | `string` | `ec-swatch-{name}` | The inputs' id prefix. |
| `required` | `boolean` | `false` | Marks the group required. |
| `error` | `string \| null` | `null` | The error under the options. The fieldset becomes focusable when there is one. |
| `describedBy` | `string` | | Extra ids describing the fieldset. |
| `onValueChange` | `(value: string, checked: boolean) => void` | | Called when an option is chosen or, with `multiple`, checked or unchecked. |
| `className` | `string` | | Extra classes. |

```tsx
import type { StorefrontSwatchOption } from '@artisanpack-ui/ecommerce-storefront-core';
import { Swatches } from '@artisanpack-ui/ecommerce-storefront-react';
import { useState, type ReactElement } from 'react';

function swatch(value: string, label: string, color: string): StorefrontSwatchOption {
  return {
    value,
    label,
    color,
    image: null,
    count: null,
    meta: null,
    selected: false,
    disabled: false,
    soldOut: false,
    reason: null,
  };
}

const COLORS = [swatch('sand', 'Sand', '#d8c3a5'), swatch('navy', 'Navy', '#1f2a44')];

export function ColorChoice(): ReactElement {
  const [color, setColor] = useState('sand');

  return (
    <Swatches
      name="color"
      legend="Color"
      options={COLORS.map((option) => ({ ...option, selected: option.value === color }))}
      onValueChange={(value) => setColor(value)}
    />
  );
}
```

## Toaster

The storefront's toast region. The layout renders it once. See [Toasts](../usage/toasts.md).
