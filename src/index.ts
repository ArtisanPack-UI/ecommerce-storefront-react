/**
 * @artisanpack-ui/ecommerce-storefront-react
 *
 * The React pages of the ArtisanPack UI ecommerce storefront on Inertia.
 * Hand {@link resolveEcommerceStorefrontPage} to `createInertiaApp()`; the
 * shared types, translations and stylesheet come from
 * `@artisanpack-ui/ecommerce-storefront-core`.
 *
 * @since 1.0.0
 */

export { createEcommerceStorefrontResolver, resolveEcommerceStorefrontPage } from './resolver';
export type { EcommerceStorefrontResolverOptions } from './resolver';

export { PAGES } from './pages';

export { filterPageProps, withStorefrontPage } from './page';
export type { StorefrontPageComponent } from './page';

export { addBuiltInRegistration, getRegistries, resetRegistries } from './registries';
export type { ReactStorefrontRegistries, RegisteredComponent } from './registries';
