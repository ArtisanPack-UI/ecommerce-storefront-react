/**
 * The React fixture host for the storefront's quality gates (`apui-gates`).
 *
 * The gate runner bundles this entry into the fixture page and renders each
 * component listed in apui-gates.config.json by the React name its manifest
 * (gates/manifests) gives. The Livewire half of each comparison is the HTML
 * ecommerce-storefront-livewire renders for the same fixtures into
 * build/livewire-fixtures.
 */
// @ts-expect-error -- the host entry ships without type declarations.
import { registerReactHost } from '@artisanpack-ui/testing/react-host';

import * as storefront from '../src';

registerReactHost(storefront);
