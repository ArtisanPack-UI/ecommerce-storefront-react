/**
 * The storefront layout: every storefront page renders inside it.
 *
 * Mirrors ecommerce-storefront-livewire's `layouts/app` and
 * `partials/global`: "Skip to content", the sticky header (the store's mark
 * and name, the store navigation, the header search and the header
 * actions; below 768px a menu button opens the navigation in a drawer),
 * the page, the footer (link columns, copyright, currency switcher and
 * theme toggle), then the toaster, the cart drawer and the cart merge
 * prompt. The page's title and search-engine tags go to `<Head>`.
 *
 * Pages use it as Inertia's persistent layout (`Page.layout =
 * storefrontLayout`), so the drawer and toaster outlive visits. The
 * checkout uses `checkoutLayout`: the slim secure header and no footer.
 *
 * Header actions come from the `headerActions` client registry, keyed by
 * the `component` of each `ecommerceStorefront.headerActions` entry; an
 * entry with no registered component draws nothing.
 *
 * @since 1.0.0
 */

import { __, seoDocumentTitle, seoHeadTags } from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Drawer, Icon, Link, Navbar, NavbarItem, ThemeToggle } from '@artisanpack-ui/react';
import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';

import { CartDrawer } from '../cart/CartDrawer';
import { CartDrawerProvider, useCartDrawer } from '../cart/cartDrawerState';
import { MergePrompt } from '../cart/MergePrompt';
import { CurrencySwitcher } from '../components/CurrencySwitcher';
import { SearchBox } from '../components/SearchBox';
import { Toaster } from '../components/Toaster';
import { registerStorefrontIcons } from '../icons';
import { getRegistries } from '../registries';
import { showStorefrontToast } from '../toasts';
import { useStorefront } from '../useStorefront';
import { registerHeaderActionBuiltIns } from './headerActions';
import { takeFreshSharedProps } from './sharedPropsArrival';

// Called, not a bare side-effect import: the package is `sideEffects: false`,
// so bundlers drop modules imported only for their side effects.
registerHeaderActionBuiltIns();
registerStorefrontIcons();

/**
 * The chrome around the page.
 *
 * @since 1.0.0
 */
export type StorefrontChrome = 'default' | 'checkout';

/**
 * Props for {@link StorefrontLayout}.
 *
 * @since 1.0.0
 */
export interface StorefrontLayoutProps {
  children?: ReactNode;
  /** `checkout` draws the slim secure header and no navigation or footer. */
  chrome?: StorefrontChrome;
}

/**
 * Acts on each fresh `ecommerceStorefront` prop once: shows its queued
 * toasts and, after an add to cart that asks for it (`cart.open`, sent
 * after every such add), opens the cart drawer. Props restored from history
 * do neither (see sharedPropsArrival.ts).
 */
function SharedPropsEffects(): null {
  const shared = useStorefront();
  const { setOpen } = useCartDrawer();

  useEffect(() => {
    if (!takeFreshSharedProps(shared)) {
      return;
    }

    if (Array.isArray(shared.toasts)) {
      shared.toasts.forEach((toast) => showStorefrontToast(toast));
    }

    if (true === shared.cart?.open) {
      setOpen(true);
    }
  }, [shared, setOpen]);

  return null;
}

/**
 * The store's mark and name, linking to the catalog.
 */
function Brand({ attributes = {} }: { attributes?: Record<string, string> }): ReactElement {
  const { store } = useStorefront();

  return (
    <a href={store.url} className="ec-brand" {...attributes}>
      <span className="ec-brand__mark" aria-hidden="true">
        {store.mark}
      </span>
      <span className="ec-brand__name">{store.name}</span>
    </a>
  );
}

/**
 * The page's `<title>` and search-engine tags.
 */
function StorefrontHead(): ReactElement {
  const { seo } = useStorefront();

  return (
    <Head title={seoDocumentTitle(seo)}>
      {seoHeadTags(seo).map((tag) =>
        'script' === tag.tag ? (
          <script
            key={tag.key}
            head-key={tag.key}
            {...tag.attributes}
            dangerouslySetInnerHTML={{ __html: tag.content ?? '' }}
          />
        ) : 'link' === tag.tag ? (
          <link key={tag.key} head-key={tag.key} {...tag.attributes} />
        ) : (
          <meta key={tag.key} head-key={tag.key} {...tag.attributes} />
        ),
      )}
    </Head>
  );
}

/**
 * The header actions, from the `headerActions` registry.
 */
function HeaderActions(): ReactElement {
  const { headerActions } = useStorefront();
  const registry = getRegistries().headerActions;

  return (
    <>
      {headerActions.map((action) => {
        const Action = registry.get(action.component)?.component;

        return undefined === Action ? null : <Action key={action.key} action={action} />;
      })}
    </>
  );
}

/**
 * The store header with its navigation drawer.
 */
function StoreHeader(): ReactElement {
  const { navigation, search, store } = useStorefront();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const hasNavigation = navigation.length > 0;

  return (
    <>
      <Navbar
        sticky
        label={__('Store')}
        className="ec-header"
        data-storefront-header=""
        brand={
          <>
            {hasNavigation ? (
              <span className="ec-header__menu">
                <Button
                  ref={menuButton}
                  variant="ghost"
                  color="neutral"
                  size="sm"
                  iconOnly
                  leadingIcon="menu"
                  aria-label={__('Menu')}
                  aria-haspopup="dialog"
                  aria-controls="ecommerce-storefront-menu-content"
                  onClick={() => setMenuOpen(true)}
                  data-storefront-menu-open=""
                />
              </span>
            ) : null}
            <Brand attributes={{ 'data-storefront-brand': '' }} />
          </>
        }
        search={null !== search.url ? <SearchBox className="ec-header-search" /> : undefined}
        actions={
          <>
            {null !== search.url ? (
              <Button
                variant="ghost"
                color="neutral"
                size="sm"
                iconOnly
                leadingIcon="search"
                href={search.url}
                className="ec-header-search-link"
                aria-label={__('Search')}
                data-header-search-link=""
              />
            ) : null}
            <HeaderActions />
          </>
        }
      >
        {navigation.map((link) => (
          <NavbarItem
            key={link.url}
            href={link.url}
            current={link.current}
            data-storefront-nav-link=""
          >
            {link.label}
          </NavbarItem>
        ))}
      </Navbar>

      {hasNavigation ? (
        <Drawer
          side="start"
          id="ecommerce-storefront-menu-content"
          size="sm"
          title={store.name}
          closeLabel={__('Close menu')}
          open={menuOpen}
          onOpenChange={(open) => {
            setMenuOpen(open);

            if (!open) {
              menuButton.current?.focus();
            }
          }}
          data-storefront-menu=""
        >
          <nav aria-label={__('Store')}>
            <ul role="list" className="ec-menu-list">
              {navigation.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    className="ec-menu-list__link"
                    aria-current={link.current ? 'page' : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Drawer>
      ) : null}
    </>
  );
}

/**
 * The checkout's slim secure header.
 */
function CheckoutHeader(): ReactElement {
  const { cart } = useStorefront();

  return (
    <header className="ec-checkout-header" data-checkout-header="">
      <div className="ec-checkout-header__inner">
        <Brand />
        <span className="ec-checkout-header__secure">
          <Icon name="lock" aria-hidden="true" />
          <span>{__('Secure checkout')}</span>
        </span>
        {null !== cart.url ? (
          <Link
            href={cart.url}
            tone="muted"
            standalone
            leadingIcon="arrow-left"
            className="ec-checkout-header__back"
            data-checkout-back-to-cart=""
          >
            {__('Back to cart')}
          </Link>
        ) : null}
      </div>
    </header>
  );
}

/**
 * The footer.
 */
function Footer(): ReactElement {
  const { store, footer } = useStorefront();

  return (
    <footer className="ec-footer" data-storefront-footer="">
      <div className="ec-footer__inner">
        <div className="ec-footer__top">
          <div className="ec-footer__about">
            <Brand />
            {null !== store.tagline && '' !== store.tagline.trim() ? (
              <p className="ec-footer__tagline" data-storefront-tagline="">
                {store.tagline}
              </p>
            ) : null}
          </div>

          {footer.length > 0 ? (
            <nav className="ec-footer__nav" aria-label={__('Footer')}>
              {footer.map((column) => (
                <div key={column.key} className="ec-footer__column" data-footer-column={column.key}>
                  <h2 id={`ec-footer-${column.key}`} className="ec-footer__title">
                    {column.title}
                  </h2>
                  <ul
                    role="list"
                    className="ec-footer__links"
                    aria-labelledby={`ec-footer-${column.key}`}
                  >
                    {column.links.map((link) => (
                      <li key={`${link.url}-${link.label}`}>
                        <a href={link.url} className="ec-footer__link">
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          ) : null}
        </div>

        <div className="ec-footer__bottom">
          <p className="ec-footer__copyright" suppressHydrationWarning>
            &copy; {new Date().getFullYear()} {store.name}
          </p>
          <div className="ec-footer__settings">
            <CurrencySwitcher placement="footer" />
            <ThemeToggle variant="icon" />
          </div>
        </div>
      </div>
    </footer>
  );
}

/**
 * The storefront layout.
 *
 * @since 1.0.0
 *
 * @param props - The page and the chrome.
 * @returns The layout.
 */
export function StorefrontLayout({
  children,
  chrome = 'default',
}: StorefrontLayoutProps): ReactElement {
  const checkout = 'checkout' === chrome;

  const skipLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    document.body.classList.add('ec-storefront');

    // In Livewire the header, content and footer are children of
    // body.ec-storefront, the flex column that keeps the footer at the
    // bottom. Here Inertia's root element sits between them, so take it out
    // of the box tree.
    const root = skipLink.current?.parentElement;

    if (null !== root && undefined !== root && document.body !== root) {
      root.style.display = 'contents';
    }

    if (checkout) {
      document.body.setAttribute('data-storefront-chrome', 'checkout');
    } else {
      document.body.removeAttribute('data-storefront-chrome');
    }
  }, [checkout]);

  return (
    <CartDrawerProvider>
      <SharedPropsEffects />
      <StorefrontHead />
      <a
        ref={skipLink}
        href="#ecommerce-storefront-content"
        className="apui-button ec-skip-link"
        data-variant="solid"
        data-color="primary"
        data-size="sm"
        data-skip-link=""
      >
        {__('Skip to content')}
      </a>

      {checkout ? <CheckoutHeader /> : <StoreHeader />}

      <main className="ec-main">
        <div id="ecommerce-storefront-content" tabIndex={-1} className="ec-main__content">
          {children}
        </div>
      </main>

      {checkout ? null : <Footer />}

      <div data-ecommerce-storefront-global="">
        <Toaster />
        <CartDrawer />
        <MergePrompt />
      </div>
    </CartDrawerProvider>
  );
}

/**
 * The persistent layout pages assign: `Page.layout = storefrontLayout`.
 *
 * An arrow function on purpose: Inertia 3 treats a layout with a
 * `prototype` (any `function` declaration) as a layout component and
 * passes it the page props, while a one-argument arrow function is called
 * with the page element, as Inertia 2 always does.
 *
 * @since 1.0.0
 *
 * @param page - The page element.
 * @returns The page in the storefront layout.
 */
export const storefrontLayout = (page: ReactNode): ReactElement => (
  <StorefrontLayout>{page}</StorefrontLayout>
);

/**
 * The checkout's persistent layout: the slim secure header, no footer. An
 * arrow function for the reason given on {@link storefrontLayout}.
 *
 * @since 1.0.0
 *
 * @param page - The page element.
 * @returns The page in the checkout layout.
 */
export const checkoutLayout = (page: ReactNode): ReactElement => (
  <StorefrontLayout chrome="checkout">{page}</StorefrontLayout>
);
