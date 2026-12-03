---
title: Orders and Account
menu_order: 70
meta_description: The order confirmation, lookup and order pages, and the customer account shell and screens, with every prop.
---

# Orders and Account

These components draw a placed order (the confirmation, the guest lookup and the order page) and the customer account's screens. Each storefront page passes them its own props, so the props tables below match the page props from `-core`, described in the [Inertia storefront's TypeScript reference](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/reference/typescript#orders). What each page does on the server is in the Inertia storefront's [orders](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/usage/orders) and [customer account](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/usage/customer-account) guides.

The account screens take their page's props without `shell`. The page wraps them in [`AccountShell`](#accountshell) and passes `shell` there:

```tsx
import type { AccountDashboardPageProps } from '@artisanpack-ui/ecommerce-storefront-core';
import {
  AccountDashboard,
  AccountShell,
  storefrontLayout,
} from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export default function DashboardPage({ shell, ...rest }: AccountDashboardPageProps): ReactElement {
  return (
    <AccountShell shell={shell}>
      <AccountDashboard {...rest} greeting={shell.title} showTitle />
    </AccountShell>
  );
}

DashboardPage.layout = storefrontLayout;
```

## Orders

### `OrderConfirmation`

An order's confirmation (`.ec-confirmation`). A success check icon, "Thank you for your order" (the page's h1 with `showTitle`, else an h2) and the confirmation email line, then a meta strip with the order number, placed date and status badge. A guest then sees two Alerts: "Create an account to track orders" (when `registerUrl` is set) and "Look up this order later" (when `lookupUrl` is set). Then the [order details](#orderdetails), then "View in your account" and "Continue shopping".

| Prop | Type | Default | Description |
|---|---|---|---|
| `order` | `StorefrontOrderDetails` | Required | The placed order. |
| `owner` | `boolean` | Required | The signed-in shopper owns the order. Part of the page props. Like the Livewire view, the component decides on the guest hints from `registerUrl` and `lookupUrl`, which the server leaves `null` for the owner. |
| `accountUrl` | `string \| null` | Required | The order in the owner's account, for "View in your account". |
| `downloadsUrl` | `string \| null` | Required | The owner's downloads page, passed to the order details. |
| `registerUrl` | `string \| null` | Required | "Create an account", for a guest who isn't signed in. |
| `lookupUrl` | `string \| null` | Required | "Look up this order later", for a guest. |
| `catalogUrl` | `string \| null` | Required | "Continue shopping". |
| `showTitle` | `boolean` | `true` | Make the heading the page's h1. Otherwise it is an h2. |

### `OrderDetails`

A placed order's details (`.ec-order-details`), shared by the confirmation, the account order page and the guest order view. An Items card lists each line with a 64px thumbnail, the name, the options, the SKU with the quantity and unit price, and the line total. Any downloads follow. Then two cards side by side, stacking below 768px: Addresses and payment (the shipping and billing addresses, the payment method and email, and the shopper's note) and the Order summary with [`OrderTotals`](cart.md#ordertotals). Each card's heading is an `<h2>`, so the details keep their place in the page's outline.

| Prop | Type | Default | Description |
|---|---|---|---|
| `order` | `StorefrontOrderDetails` | Required | The order. |
| `downloadsUrl` | `string \| null` | `null` | Links the downloads to the shopper's account. Without it, guests are told the links are in their email. |

### `OrderStatusBadge`

An order's status as a design-system Badge with its icon, so the status doesn't rest on color alone (`data-order-status`).

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` | `StorefrontOrderStatus` | Required | The status's `key`, `label`, `color` and `icon`. |

```tsx
import type { StorefrontOrderStatus } from '@artisanpack-ui/ecommerce-storefront-core';
import { OrderStatusBadge } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function Status({ status }: { status: StorefrontOrderStatus }): ReactElement {
  return <OrderStatusBadge status={status} />;
}
```

### `OrderLookup`

The guest order lookup (`.ec-lookup`): a centered column with "Find your order" and where to find both details. A failure is an error Alert above the form in an assertive live region; when no order matched, the order number field is marked invalid. The form sits in a Card: the email and order number, then a full-width "Find my order". "Have an account? Sign in to see all your orders" sits under the Card when `loginUrl` is set.

The form posts `email` and `order_number` to `findUrl`. A match redirects to the order's signed page.

| Prop | Type | Default | Description |
|---|---|---|---|
| `findUrl` | `string` | Required | Where the form posts. |
| `loginUrl` | `string \| null` | Required | The host's sign-in page, for a guest. |
| `failure` | `{ message: string; notFound: boolean } \| null` | Required | Why the last lookup failed. With `notFound`, the order number is marked invalid. |
| `showTitle` | `boolean` | `true` | Draw "Find your order" as the page's h1. |

### `OrderLookupLink`

"Ordered as a guest? Find your order", for the host's sign-in screen, which the storefront doesn't own (`.ec-order-lookup-link`). It is muted small text with the design-system Link in its muted tone, and it does a full page load, because the lookup page uses the storefront layout rather than the host's.

| Prop | Type | Default | Description |
|---|---|---|---|
| `href` | `string \| null` | Required | The lookup page's URL. `null` draws nothing. |

```tsx
import { OrderLookupLink } from '@artisanpack-ui/ecommerce-storefront-react';
import type { ReactElement } from 'react';

export function LoginFooter({ lookupUrl }: { lookupUrl: string | null }): ReactElement {
  return <OrderLookupLink href={lookupUrl} />;
}
```

### `OrderShow`

One order (`.ec-order-show`): the account's order page, and the read-only guest order view a signed link opens. The header has "All orders" (the account) or an "Order lookup" breadcrumb (a guest), then "Order {number}" (the page's h1 with `showTitle`, else an h2) over "Placed {date} · {n} items · {total}", with the status badge and an outline "Buy again" at the end. Then a Shipment Card per shipment (the design-system Steps, and the carrier, tracking number and "Track package"), the store's messages as a Timeline in a Card, the [order details](#orderdetails), and any refunds.

The `EcommerceStorefront/Account/OrderShow` page wraps it in [`AccountShell`](#accountshell) when the page props carry `shell`, and draws it alone for the guest view.

| Prop | Type | Default | Description |
|---|---|---|---|
| `order` | `StorefrontOrderDetails & { shipments: StorefrontOrderShipment[]; refunds: StorefrontOrderRefund[]; notes: StorefrontOrderNote[] }` | Required | The order, with its shipments, refunds and the store's messages. |
| `readOnly` | `boolean` | Required | A guest viewing through a signed link: no "Buy again", and a link back to the lookup. |
| `canBuyAgain` | `boolean` | Required | Show "Buy again". |
| `buyAgainUrl` | `string \| null` | Required | Where "Buy again" posts to add the order's lines to the cart again. |
| `downloadsUrl` | `string \| null` | Required | Passed to the order details. |
| `ordersUrl` | `string \| null` | Required | "All orders". |
| `lookupUrl` | `string \| null` | Required | The lookup page, for a guest's breadcrumb. |
| `storeName` | `string` | Required | The store's name, for the store's messages. |
| `showTitle` | `boolean` | `true` | Make "Order {number}" the page's h1. Otherwise it is an h2. |

## Account

### `AccountShell`

The frame around every customer account page (`.ec-account`). From 1024px a sidebar holds the avatar, name and email, the account menu, a divider and a ghost "Sign out", beside the content. Below 1024px the sidebar hides, a bar says who is signed in with a small "Sign out", and the same entries show as a row of tabs. Both navigations are `<nav aria-label="Account">`, and only one shows at a time. The current page carries `aria-current="page"`. With a `title`, the content starts with a PageHeader holding the page's one h1. Without one, the content brings its own.

The entries are plain links (full page loads). "Sign out" is a real form post to the host's sign-out route with the root view's CSRF token, since the host's response is usually not an Inertia page.

| Prop | Type | Default | Description |
|---|---|---|---|
| `shell` | `StorefrontAccountShell` | Required | The `shell` prop every account page carries: the title, the shopper, the menu entries and the sign-out URL. |
| `title` | `string \| null` | `null` | The page's h1, drawn in a PageHeader. Leave it out when the content brings its own. |
| `children` | `ReactNode` | `undefined` | The page's content. |
| `className` | `string` | `undefined` | More classes on the root. |

The account menu's entries come from the server; see [Account menu](https://docs.artisanpackui.dev/ecommerce-storefront-inertia/extending/account-menu) in the Inertia storefront's docs.

### `AccountDashboard`

The account dashboard (`.ec-dashboard`): the greeting (the page's h1 with `showTitle`, else a lead paragraph), then the Recent orders Card (a list, or an empty state with "Start shopping"), then three Cards that stack below 768px (the default shipping and billing addresses, and the downloads), then the claim prompt and links to edit the profile and change the password.

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string \| null` | Required | The name to greet. |
| `greeting` | `string \| null` | `null` | The greeting. `null` uses "Welcome back, {name}.". The page passes `shell.title`. |
| `showTitle` | `boolean` | `true` | Draw the greeting as the page's h1. Otherwise it is a lead paragraph. |
| `orders` | `StorefrontOrderRow[]` | Required | The three latest orders. |
| `shippingAddress` | `StorefrontAddress \| null` | Required | The default shipping address. |
| `billingAddress` | `StorefrontAddress \| null` | Required | The default billing address. |
| `billingSame` | `boolean` | Required | The default billing address is the default shipping one. |
| `downloads` | `number` | Required | How many downloads are still usable. |
| `failed` | `boolean` | Required | Some details couldn't be loaded. |
| `claimable` | `number` | Required | Guest orders under the account's email it may claim. The claim prompt shows when above 0. |
| `claimUrl` | `string \| null` | Required | The claim page. |
| `ordersUrl` | `string \| null` | Required | The order history. |
| `addressesUrl` | `string \| null` | Required | The address book. |
| `downloadsUrl` | `string \| null` | Required | The downloads page. |
| `catalogUrl` | `string \| null` | Required | "Start shopping". |
| `profileUrl` | `string \| null` | Required | The host's profile screen. |
| `passwordUrl` | `string \| null` | Required | The host's password screen. |

### `AccountOrders`

The order history (`.ec-orders`): "Orders" (the page's h1 with `showTitle`) with the "Show" filter at the end. From 768px the orders are a Table (the order number linking to the order, placed date, status badge, item count, total and a "View" link) with the pagination in its footer. Below 768px the same orders are a list in a Card, with the pagination under it. No orders is an empty state with "Start shopping", or "Show all orders" when the filter matched nothing. A failure is a warning Alert with "Try again" above the heading. Filtering and paging visit the page again with `?status=` and `?page=`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `orders` | `StorefrontOrderRow[]` | Required | The page of orders. |
| `pagination` | `StorefrontPagination \| null` | Required | `null` without a customer record or when loading failed. |
| `status` | `string` | Required | The status group shown. `''` for every order. |
| `filters` | `StorefrontSelectOption[]` | Required | The "Show" filter's options. |
| `failed` | `boolean` | Required | Loading the orders failed. |
| `catalogUrl` | `string \| null` | Required | "Start shopping". |
| `showTitle` | `boolean` | `true` | Draw "Orders" as the page's h1. |

### `AccountAddresses`

The address book (`.ec-addresses`): "Saved addresses" (the page's h1 with `showTitle`) with "Add an address" at the end. The addresses are Cards, two across from 768px: the label with its "Default shipping" and "Default billing" badges, the address, then "Edit", "Use for shipping" and "Use for billing" (each only while it isn't already the default) and "Delete". No addresses is an empty state in a Card. Adding and editing open the address form in a Dialog; deleting asks first in an alert Dialog.

A new address posts to `storeUrl`, an edit PATCHes the address's `updateUrl`, "Delete" sends DELETE to its `deleteUrl`, and "Use for …" posts `{ type }` to its `defaultUrl`. Each redirects back with a toast. Errors come back keyed by field.

| Prop | Type | Default | Description |
|---|---|---|---|
| `addresses` | `StorefrontAccountAddress[]` | Required | The saved addresses, each with its form values and URLs. |
| `failed` | `boolean` | Required | Loading the addresses failed. |
| `blankForm` | `StorefrontAccountAddressForm` | Required | A new address's values, in the store's country. |
| `form` | `StorefrontAddressForm` | Required | The address form for the blank form's country. |
| `labelMax` | `number` | Required | The longest label allowed. |
| `storeUrl` | `string \| null` | Required | Where a new address posts. |
| `showTitle` | `boolean` | `true` | Draw "Saved addresses" as the page's h1. |

### `AccountDownloads`

Downloads and license keys (`.ec-downloads`): the lead line, then two Cards. Files lists each file with its icon, name, product, version, downloads left, expiry and order (or why it can't be downloaded), with "Download" or "Play" (opens in a new tab) at the end, or an "Expired" or "No downloads left" badge. License keys lists each key's product and tier with a state badge, then the key in the design-system Clipboard field, and the activations. No files and no keys is an empty state in a Card.

The file links are plain links to the signed download routes, never Inertia visits. "Download" posts to the file's `linkUrl` for a freshly signed link when clicked, so a page left open past the link's lifetime still works; its `href` is the fallback.

| Prop | Type | Default | Description |
|---|---|---|---|
| `downloads` | `StorefrontAccountList<StorefrontAccountDownload>` | Required | The files and their pagination. |
| `licenses` | `StorefrontAccountList<StorefrontAccountLicense>` | Required | The license keys and their pagination. |
| `failed` | `boolean` | Required | Loading failed. |
| `catalogUrl` | `string \| null` | Required | The empty state's link to the catalog. |

### `AccountProfile`

The profile and notification preferences (`.ec-profile`), in three Cards. Your details: first and last name, the optional phone, the news-and-offers consent, and "Save details". Email and password: the sign-in address and links to the host's screens. Notifications: a toggle per category for each channel (the always-sent one locked on, news and offers off until the shopper agrees above), and "Save notification preferences".

"Save details" PATCHes all four fields to `updateUrl`. The preferences PATCH `{ preferences }` to `preferencesUrl`. Both redirect back with a toast. The forms keep the shopper's input across a failed save; a save that worked keeps what was saved and takes the preferences the server sends back.

| Prop | Type | Default | Description |
|---|---|---|---|
| `profile` | `StorefrontAccountProfile` | Required | `first_name`, `last_name`, `phone` and `accepts_marketing`. |
| `preferences` | `Record<string, Record<string, boolean>>` | Required | Channel, then category, to whether it is on, for the categories a shopper can switch. |
| `email` | `string \| null` | Required | The email the shopper signs in with. |
| `consented` | `boolean` | Required | Whether the shopper agreed to marketing. Marketing can only be switched on with consent. |
| `channels` | `Record<string, string>` | Required | Channel key to label. |
| `categories` | `Record<string, StorefrontNotificationCategory>` | Required | Every category, including the locked transactional one. |
| `profileUrl` | `string \| null` | Required | The host's profile screen. |
| `passwordUrl` | `string \| null` | Required | The host's password screen. |
| `updateUrl` | `string \| null` | Required | Where the profile is PATCHed. |
| `preferencesUrl` | `string \| null` | Required | Where the preferences are PATCHed. |

### `AccountClaim`

Claiming guest orders (`.ec-claim`): the lead line, then a success Alert after a claim ("Order {number} is now in your account", or how many joined, with "View orders") in a polite live region, or an error Alert in an assertive one. The form sits in a Card: the order number and shipping postcode, then "Claim orders". The form posts `order_number` and `postal_code` to `claimUrl`, which redirects back with `claimed` or `failure`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `claimUrl` | `string \| null` | Required | Where the form posts. |
| `ordersUrl` | `string \| null` | Required | "View orders". |
| `claimed` | `{ count: number; number: string } \| null` | Required | The last claim's result. |
| `failure` | `string \| null` | Required | Why the last claim failed. |
