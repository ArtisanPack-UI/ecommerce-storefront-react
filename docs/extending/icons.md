---
title: Icons
menu_order: 20
meta_description: The icons the React storefront adds to the design system's icon registry, and how to replace one with your own.
---

# Icons

The storefront's components name their icons as strings (`shopping-bag`, `truck`), which the design system resolves through the icon registry in `@artisanpack-ui/behavior/icons`. The registry ships a Lucide subset. The storefront adds the Lucide icons it uses that the subset doesn't have, as the Livewire storefront registers them.

## The storefront's icons

`STOREFRONT_ICONS` maps each icon name to the inner markup of a 24x24 SVG drawn with `currentColor`:

`circle-x`, `clock`, `credit-card`, `folder`, `funnel`, `gift`, `map-pin`, `menu`, `package`, `shield`, `shopping-bag`, `sliders-horizontal`, `tag`, `truck` and `zoom-in`.

[`registerStorefrontIcons()`](../reference/functions.md#registerstorefronticons) adds them to the registry. It skips every name that is already registered, so an icon you registered first keeps yours. It is safe to call more than once, and the storefront calls it itself when the layout module loads and when the client registries are created, so you never need to call it for the storefront to work.

Call it yourself only when you draw storefront components without the layout or a page, for example in a story or a test:

```ts
import { registerStorefrontIcons } from '@artisanpack-ui/ecommerce-storefront-react';

registerStorefrontIcons();
```

## Replacing an icon

Register your own markup under the same name with `registerIcons()` from `@artisanpack-ui/behavior/icons`. `registerIcons()` replaces a name that is already registered, and `registerStorefrontIcons()` never replaces one, so your icon wins whether you register it before or after the storefront does. Register it in the module your entry imports before the storefront renders:

```ts
// resources/js/ecommerce-storefront-extensions.ts
import { registerIcons } from '@artisanpack-ui/behavior/icons';

registerIcons({
  'shopping-bag':
    '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
});
```

An icon body may only hold static SVG shapes (`path`, `circle`, `rect`, `line`, `polyline`, `polygon`, `ellipse` and `g`). `registerIcons()` throws for anything else, including event handlers, links, inline styles and `javascript:`, `vbscript:` or `data:` URLs. Never register user or CMS input as an icon.

The same call replaces any icon the design system ships, such as `search` or `user`, across the storefront and the rest of your app.

## Adding icons for your own components

A satellite's components can use any registered name. Register new names the same way, and they resolve wherever the design system's `Icon` takes a name:

```tsx
import { registerIcons } from '@artisanpack-ui/behavior/icons';
import { Icon } from '@artisanpack-ui/react';
import type { ReactElement } from 'react';

registerIcons({
  heart:
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
});

export function WishlistIcon(): ReactElement {
  return <Icon name="heart" />;
}
```
