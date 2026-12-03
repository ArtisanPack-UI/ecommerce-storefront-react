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

export {
  usePageErrors,
  useStorefront,
  useStorefrontCart,
  useStorefrontTemplate,
} from './useStorefront';

export {
  getStorefrontToaster,
  resetStorefrontToaster,
  runToastAction,
  showResponseToasts,
  showStorefrontToast,
} from './toasts';
export type { StorefrontToaster } from './toasts';

export { STOREFRONT_ICONS, registerStorefrontIcons } from './icons';

// Layout
export { StorefrontLayout, checkoutLayout, storefrontLayout } from './layout/StorefrontLayout';
export type { StorefrontChrome, StorefrontLayoutProps } from './layout/StorefrontLayout';
export {
  AccountAction,
  CurrencyAction,
  registerHeaderActionBuiltIns,
  registerHeaderActions,
} from './layout/headerActions';
export { registerBuiltIns } from './builtIns';
export { registerCartBuiltIns } from './cart/builtIns';
export type { HeaderActionProps } from './layout/headerActions';

// Cart drawer state and the pieces #5 completes
export { CartDrawerProvider, useCartDrawer, useRegisterCartDrawer } from './cart/cartDrawerState';
export type { CartDrawerState } from './cart/cartDrawerState';
export { CartDrawer } from './cart/CartDrawer';
export { CartHeaderButton } from './cart/CartHeaderButton';
export { MergePrompt } from './cart/MergePrompt';

// Search
export { HeaderSearch } from './search/HeaderSearch';
export type { HeaderSearchProps } from './search/HeaderSearch';

// Shared components
export { Address } from './components/Address';
export type { AddressProps } from './components/Address';
export { AddressForm } from './components/AddressForm';
export type { AddressFormProps } from './components/AddressForm';
export { CategoryGrid } from './components/CategoryGrid';
export type { CategoryGridProps } from './components/CategoryGrid';
export { ChoiceCards } from './components/ChoiceCards';
export type { ChoiceCardsProps } from './components/ChoiceCards';
export { CurrencySwitcher } from './components/CurrencySwitcher';
export type { CurrencySwitcherProps } from './components/CurrencySwitcher';
export { EmptyState } from './components/EmptyState';
export type { EmptyStateProps } from './components/EmptyState';
export { Field } from './components/Field';
export type { FieldProps } from './components/Field';
export { GALLERY_SHOW_EVENT, Gallery } from './components/Gallery';
export type { GalleryProps } from './components/Gallery';
export { Money } from './components/Money';
export type { MoneyProps } from './components/Money';
export { Price } from './components/Price';
export type { PriceProps } from './components/Price';
export { PriceRange } from './components/PriceRange';
export type { PriceRangeProps, PriceRangeValue } from './components/PriceRange';
export { ProductCard } from './components/ProductCard';
export type { ProductCardProps } from './components/ProductCard';
export { Quantity } from './components/Quantity';
export type { QuantityProps } from './components/Quantity';
export { RatingInput } from './components/RatingInput';
export type { RatingInputProps } from './components/RatingInput';
export { RatingSummary } from './components/RatingSummary';
export type { RatingSummaryProps } from './components/RatingSummary';
export { SearchBox } from './components/SearchBox';
export type { SearchBoxProps } from './components/SearchBox';
export { Skeleton } from './components/Skeleton';
export type { SkeletonProps } from './components/Skeleton';
export { StockStatus } from './components/StockStatus';
export type { StockStatusProps } from './components/StockStatus';
export { Swatches } from './components/Swatches';
export type { SwatchesProps } from './components/Swatches';
export { Toaster } from './components/Toaster';

// Catalog and search (#3)
export { CatalogFilters, priceRangeFor } from './catalog/CatalogFilters';
export type { CatalogFiltersProps } from './catalog/CatalogFilters';
export { CatalogListing } from './catalog/CatalogListing';
export type { CatalogListingProps } from './catalog/CatalogListing';
export { ProductGrid } from './catalog/ProductGrid';
export type { ProductGridProps } from './catalog/ProductGrid';
export { StorefrontBreadcrumbs } from './catalog/StorefrontBreadcrumbs';
export type { StorefrontBreadcrumbsProps } from './catalog/StorefrontBreadcrumbs';
export {
  buildQuery,
  choiceValue,
  listingUrl,
  optionValues,
  toggleValue,
  withChoice,
  withOption,
  withPrice,
  withToggle,
} from './catalog/listingState';
export type { ListingQuery } from './catalog/listingState';
export { useQuickAdd } from './catalog/useQuickAdd';
export type { QuickAdd } from './catalog/useQuickAdd';
export { suggestionsUrl } from './search/HeaderSearch';
// Product page (#4)
export { AddToCart } from './product/AddToCart';
export type { AddToCartProps } from './product/AddToCart';
export { PurchaseFormContext, usePurchaseFormContext } from './product/PurchaseFormContext';
export type { PurchaseFormContextValue } from './product/PurchaseFormContext';
export {
  PURCHASE_ERROR_BAG,
  PURCHASE_RELOAD,
  PURCHASE_SUCCESS_RELOAD,
  REVIEW_ERROR_BAG,
  linePrice,
  requestJson,
  useErrorBag,
  useStorefrontPost,
  visitWithQuery,
} from './product/support';
export { registerProductBuiltIns } from './product/builtIns';
export { StorefrontSections } from './product/StorefrontSections';
export type { StorefrontSectionsProps } from './product/StorefrontSections';
export { CORE_PRODUCT_FORMS, registerProductForms } from './product/forms/registerProductForms';
export { SimpleForm } from './product/forms/SimpleForm';
export { VARIANT_RELOAD, VariableForm } from './product/forms/VariableForm';
export { GroupedForm, groupedSummary } from './product/forms/GroupedForm';
export { BundledForm } from './product/forms/BundledForm';
export { DigitalForm } from './product/forms/DigitalForm';
export { OptionsForm, optionValue, withOptionValue } from './product/forms/OptionsForm';
export { REVIEW_RATING_QUERY, Reviews } from './product/sections/Reviews';
export type { ReviewsProps } from './product/sections/Reviews';
export {
  RelatedProducts,
  RelatedProductsPlaceholder,
  RelatedProductsRow,
  relatedHeading,
} from './product/sections/RelatedProducts';
export type {
  RelatedProductsPlaceholderProps,
  RelatedProductsProps,
  RelatedProductsRowProps,
} from './product/sections/RelatedProducts';
export { RecentlyViewed, RecentlyViewedPlaceholder } from './product/sections/RecentlyViewed';
export type {
  RecentlyViewedPlaceholderProps,
  RecentlyViewedProps,
} from './product/sections/RecentlyViewed';
export { SoldOutNotice } from './product/sections/SoldOutNotice';
export type { SoldOutNoticeProps } from './product/sections/SoldOutNotice';
export { registerProductSections } from './product/sections/registerProductSections';
// The cart page, drawer and merge prompt (#5)
export { Cart } from './cart/Cart';
export type { CartProps } from './cart/Cart';
export { CART_DRAWER_CONTENT_ID } from './cart/CartDrawer';
export { CART_DRAWER_ONLY, cartActionUrl, postJson } from './cart/cartRoutes';
export type { JsonAnswer } from './cart/cartRoutes';
export { LineControls, QUANTITY_COMMIT_DELAY } from './cart/LineControls';
export type { LineControlsProps } from './cart/LineControls';
export { MERGE_PRIMARY_ID } from './cart/MergePrompt';
export { OrderTotals } from './cart/OrderTotals';
export type { OrderTotalsProps } from './cart/OrderTotals';
export { ShippingEstimate } from './cart/ShippingEstimate';
export type { ShippingEstimateProps } from './cart/ShippingEstimate';
export { useFocusAfterChange } from './cart/useFocusAfterChange';
// Checkout (#6)
export { Checkout } from './checkout/Checkout';
export type { CheckoutProps, CheckoutStepComponentProps } from './checkout/Checkout';
export { CheckoutErrorSummary } from './checkout/CheckoutErrorSummary';
export { CheckoutOrderSummary } from './checkout/CheckoutOrderSummary';
export type { CheckoutOrderSummaryProps } from './checkout/CheckoutOrderSummary';
export { CheckoutStepSummary } from './checkout/CheckoutStepSummary';
export type { CheckoutStepSummaryProps } from './checkout/CheckoutStepSummary';
export { Placement } from './checkout/Placement';
export type { PlacementProps } from './checkout/Placement';
export { addressLines, shipToLine } from './checkout/addressLines';
export { requestStepFocus, stepUrl, useCheckout } from './checkout/checkoutState';
export type {
  CheckoutContextValue,
  CheckoutPostCallbacks,
  CheckoutPostMode,
} from './checkout/checkoutState';
export { AddressStep } from './checkout/steps/AddressStep';
export { ContactStep } from './checkout/steps/ContactStep';
export { PaymentStep } from './checkout/steps/PaymentStep';
export { ReviewStep } from './checkout/steps/ReviewStep';
export { ShippingStep } from './checkout/steps/ShippingStep';
export { PaymentDriverHost } from './checkout/payment/PaymentDriverHost';
export type { PaymentDriverHostProps } from './checkout/payment/PaymentDriverHost';
export { RedirectPayment } from './checkout/payment/RedirectPayment';
export { StripePayment } from './checkout/payment/StripePayment';
export type { StripePaymentProps } from './checkout/payment/StripePayment';
export {
  CORE_PAYMENT_DRIVERS,
  registerPaymentDrivers,
} from './checkout/payment/registerPaymentDrivers';
export {
  createStripePaymentElementDriver,
  stripeAppearance,
} from './checkout/payment/stripeDriver';
export type { StripeDriverCallbacks, StripeLoader } from './checkout/payment/stripeDriver';
export { usePaymentDriver } from './checkout/payment/usePaymentDriver';
export type {
  PaymentDriverComponentProps,
  PaymentDriverFailure,
  PaymentDriverStatus,
  PaymentReportOutcome,
  UsePaymentDriver,
} from './checkout/payment/usePaymentDriver';
// Orders and account (#7, #8)
export { OrderConfirmation } from './order/OrderConfirmation';
export type { OrderConfirmationViewProps } from './order/OrderConfirmation';
export { OrderDetails, OrderStatusBadge } from './order/OrderDetails';
export type { OrderDetailsProps } from './order/OrderDetails';
export { OrderLookup } from './order/OrderLookup';
export type { OrderLookupViewProps } from './order/OrderLookup';
export { OrderLookupLink } from './order/OrderLookupLink';
export type { OrderLookupLinkProps } from './order/OrderLookupLink';
export { OrderShow } from './order/OrderShow';
export type { OrderShowProps } from './order/OrderShow';
export { AccountShell } from './account/AccountShell';
export type { AccountShellProps } from './account/AccountShell';
export { AccountDashboard } from './account/AccountDashboard';
export type { AccountDashboardViewProps } from './account/AccountDashboard';
export { AccountOrders } from './account/AccountOrders';
export type { AccountOrdersViewProps } from './account/AccountOrders';
export { AccountAddresses } from './account/AccountAddresses';
export type { AccountAddressesViewProps } from './account/AccountAddresses';
export { AccountDownloads } from './account/AccountDownloads';
export type { AccountDownloadsViewProps } from './account/AccountDownloads';
export { AccountProfile } from './account/AccountProfile';
export type { AccountProfileViewProps } from './account/AccountProfile';
export { AccountClaim } from './account/AccountClaim';
export type { AccountClaimViewProps } from './account/AccountClaim';
// Visual-editor blocks (#9)
export { useStorefrontPage } from './useStorefront';
export type { StorefrontPageSnapshot } from './useStorefront';
export {
  BlockSampleNotice,
  STOREFRONT_BLOCK_PREFIX,
  STOREFRONT_BLOCKS,
  StorefrontBlock,
  StorefrontBlockBody,
  getStorefrontBlock,
  registerStorefrontBlock,
  resetStorefrontBlocks,
  storefrontBlockNames,
  storefrontBlockSlug,
} from './blocks/StorefrontBlock';
export type { StorefrontBlockProps } from './blocks/StorefrontBlock';
export type { StorefrontBlockComponent, StorefrontBlockComponentProps } from './blocks/types';
export { BlockPage } from './blocks/BlockPage';
export type { BlockPageProps } from './blocks/BlockPage';
export {
  StorefrontBlockRoot,
  configureStorefrontBlocks,
  fallbackSharedProps,
  resetStorefrontBlockSettings,
  storefrontBlockSettings,
} from './blocks/blockRoot';
export type { StorefrontBlockRootProps, StorefrontBlockSettings } from './blocks/blockRoot';
export { CategoryGridBlock, ProductCatalogBlock, ProductGridBlock } from './blocks/catalogBlocks';
export {
  AddToCartBlock,
  ProductGalleryBlock,
  ProductPriceBlock,
  ProductReviewsBlock,
  RecentlyViewedBlock,
  RelatedProductsBlock,
  SingleProductBlock,
} from './blocks/productBlocks';
export {
  CHECKOUT_PAGE,
  CartContentsBlock,
  CartPreview,
  CheckoutPreview,
  CheckoutStepsBlock,
} from './blocks/cartBlocks';
export type { CartPreviewProps, CheckoutPreviewProps } from './blocks/cartBlocks';
export {
  BLOCK_ATTRIBUTES_MAX_BYTES,
  StorefrontBlockRenderer,
  blockPropsEndpoint,
  blockPropsUrl,
  fetchBlockPresentation,
  publicBlockAttributes,
  registerStorefrontBlockRenderers,
  useBlockPresentation,
} from './blocks/renderers';
export type { BlockPresentationState, StorefrontBlockRendererProps } from './blocks/renderers';
export {
  BLOCK_ISLAND_HYDRATED,
  BLOCK_ISLAND_NAME,
  BLOCK_ISLAND_SELECTOR,
  hydrateStorefrontBlocks,
  readBlockIsland,
} from './blocks/islands';
export type { HydrateStorefrontBlocksOptions, StorefrontBlockIsland } from './blocks/islands';
export {
  BLOCK_CLIENT_ID_ATTRIBUTE,
  StorefrontTemplateContent,
  getStorefrontTemplateRenderer,
  setStorefrontTemplateRenderer,
  storefrontTemplateTree,
} from './blocks/templates';
export type {
  StorefrontTemplateContentProps,
  StorefrontTemplateRenderer,
} from './blocks/templates';
