import { addFilter, removeAllFilters } from '@artisanpack-ui/hooks-js';
import { HOOKS } from '@artisanpack-ui/ecommerce-storefront-core';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { cartDrawer, sharedProps, toasts } from '../../fixtures';
import { checkoutLayout, getRegistries, storefrontLayout } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => removeAllFilters(HOOKS.toast));

describe('storefrontLayout and checkoutLayout', () => {
  // Inertia 3 calls a one-argument function without a prototype with the
  // page element, and treats anything else as a layout component that gets
  // the page props as its argument.
  it.each([
    ['storefrontLayout', storefrontLayout],
    ['checkoutLayout', checkoutLayout],
  ])('%s is a render function Inertia 2 and 3 call with the page', (_name, layout) => {
    expect(layout).toHaveLength(1);
    expect(layout.prototype).toBeUndefined();
  });
});

describe('StorefrontLayout', () => {
  it("takes Inertia's root element out of the box tree, as in Livewire's body", () => {
    const { container } = renderWithPage(storefrontLayout(<p>Page</p>));

    expect(container).toHaveStyle({ display: 'contents' });
  });

  it('starts with "Skip to content", aimed at the content', () => {
    renderWithPage(storefrontLayout(<p>Page</p>));
    const skip = screen.getByRole('link', { name: 'Skip to content' });

    expect(skip).toHaveAttribute('href', '#ecommerce-storefront-content');
    expect(document.getElementById('ecommerce-storefront-content')).toHaveTextContent('Page');
    expect(document.getElementById('ecommerce-storefront-content')).toHaveAttribute(
      'tabindex',
      '-1',
    );
    expect(screen.getByRole('main')).toHaveClass('ec-main');
  });

  it('draws the store header with its navigation, search and actions', () => {
    renderWithPage(storefrontLayout(<p>Page</p>));
    const header = screen.getByRole('banner');

    expect(header).toHaveClass('apui-navbar', 'ec-header');
    expect(within(header).getByRole('link', { name: 'Northwind Goods' })).toHaveAttribute(
      'href',
      'https://shop.test/shop',
    );
    const nav = within(header).getByRole('navigation', { name: 'Store' });
    expect(within(nav).getByRole('link', { name: 'Shop all' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(header).getByRole('search')).toBeInTheDocument();
    expect(within(header).getByRole('link', { name: 'Search' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/search',
    );
    expect(within(header).getByRole('button', { name: 'Currency USD' })).toBeInTheDocument();
    expect(within(header).getByRole('link', { name: 'Account' })).toHaveAttribute(
      'href',
      'https://shop.test/account',
    );
    expect(within(header).getByRole('link', { name: 'Cart, 0 items' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/cart',
    );
  });

  it('draws header actions in the server order, from the registry', () => {
    const Wishlist = () => <a href="/wishlist">Wishlist</a>;
    getRegistries().headerActions.register('wishlist', Wishlist);
    renderWithPage(storefrontLayout(<p>Page</p>), {
      props: {
        ecommerceStorefront: sharedProps({
          headerActions: [
            { key: 'wishlist', component: 'wishlist' },
            { key: 'cart', component: 'cart' },
            { key: 'nothing', component: 'unregistered' },
          ],
        }),
      },
    });
    const actions = screen.getByRole('banner').querySelector('[data-part="actions"]')!;

    expect(
      within(actions as HTMLElement)
        .getAllByRole('link')
        .map((link) => link.textContent || link.getAttribute('aria-label')),
    ).toEqual(['Search', 'Wishlist', 'Cart, 0 items']);
  });

  it('opens the navigation drawer from the menu button and returns focus', async () => {
    renderWithPage(storefrontLayout(<p>Page</p>));
    const button = screen.getByRole('button', { name: 'Menu' });

    expect(button).toHaveAttribute('aria-haspopup', 'dialog');

    await userEvent.click(button);
    const drawer = await screen.findByRole('dialog', { name: 'Northwind Goods' });

    expect(within(drawer).getByRole('link', { name: 'Shop all' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await userEvent.click(within(drawer).getByRole('button', { name: 'Close menu' }));

    await waitFor(() => expect(button).toHaveFocus());
  });

  it('draws no menu button without navigation, and no search without its page', () => {
    renderWithPage(storefrontLayout(<p>Page</p>), {
      props: {
        ecommerceStorefront: sharedProps({
          navigation: [],
          search: { url: null, shortcut: false },
        }),
      },
    });

    expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull();
    expect(screen.queryByRole('search')).toBeNull();
  });

  it('draws the footer columns, copyright and settings', () => {
    renderWithPage(storefrontLayout(<p>Page</p>));
    const footer = screen.getByRole('contentinfo');
    const nav = within(footer).getByRole('navigation', { name: 'Footer' });

    expect(within(nav).getByRole('list', { name: 'Help' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Find an order' })).toBeInTheDocument();
    expect(footer).toHaveTextContent('Goods for slow mornings.');
    expect(footer).toHaveTextContent(`© ${new Date().getFullYear()} Northwind Goods`);
    expect(footer.querySelector('[data-currency-placement="footer"]')).not.toBeNull();
    expect(footer.querySelector('.apui-theme-toggle')).not.toBeNull();
  });

  it('draws the slim secure header for the checkout', () => {
    renderWithPage(checkoutLayout(<p>Checkout</p>));

    expect(screen.queryByRole('contentinfo')).toBeNull();
    expect(screen.queryByRole('navigation', { name: 'Store' })).toBeNull();
    expect(screen.getByRole('banner')).toHaveTextContent('Secure checkout');
    expect(screen.getByRole('link', { name: 'Back to cart' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/cart',
    );
    expect(document.body).toHaveAttribute('data-storefront-chrome', 'checkout');
  });

  it('puts the title and search-engine tags in the head', () => {
    const { container } = renderWithPage(storefrontLayout(<p>Page</p>));
    const head = container.querySelector('[data-inertia-head]')!;

    expect(head).toHaveAttribute('data-title', 'Shop · Northwind Goods');
    // React 19 hoists <meta> and <link> into document.head; React 18 leaves them in place.
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      'content',
      'Browse every product at Northwind Goods.',
    );
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://shop.test/shop',
    );
    expect(document.querySelector('script[type="application/ld+json"]')?.innerHTML).toContain(
      '"@type":"WebSite"',
    );
  });

  it('shows the queued toasts once, through the toast filter', async () => {
    addFilter(HOOKS.toast, (toast: { title: string }) =>
      'Slow down' === toast.title ? null : { ...toast, title: `${toast.title}!` },
    );
    const page = {
      props: { ecommerceStorefront: sharedProps({ toasts: [toasts.success, toasts.warning] }) },
    };
    const { rerenderWithPage } = renderWithPage(storefrontLayout(<p>Page</p>), page);

    expect(await screen.findByText('Address saved!')).toBeInTheDocument();
    expect(screen.queryByText('Slow down')).toBeNull();

    rerenderWithPage(storefrontLayout(<p>Page again</p>), page);

    expect(screen.getAllByText('Address saved!')).toHaveLength(1);
  });

  // The server sends `cart.open: true` after every add that opens the drawer,
  // so each new shared prop opens it, not only the first.
  it('opens the cart drawer after every add that asks for it', async () => {
    const added = () => ({
      props: {
        ecommerceStorefront: sharedProps({ cart: { url: '/shop/cart', count: 1, open: true } }),
        ecommerceStorefrontCart: cartDrawer(),
      },
    });
    const { rerenderWithPage } = renderWithPage(storefrontLayout(<p>Page</p>), added());

    expect(await screen.findByRole('dialog', { name: 'Your cart' })).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Your cart' })).toBeNull());

    rerenderWithPage(storefrontLayout(<p>Page</p>), added());

    expect(await screen.findByRole('dialog', { name: 'Your cart' })).toBeInTheDocument();
  });

  // Inertia restores a page's props from history on Back and Forward: their
  // toasts were already shown, and the drawer already opened.
  it('shows no toasts and opens no drawer for props restored from history', async () => {
    const page = (title: string) => ({
      props: {
        ecommerceStorefront: sharedProps({
          cart: { url: '/shop/cart', count: 1, open: true },
          toasts: [{ ...toasts.success, title }],
        }),
        ecommerceStorefrontCart: cartDrawer(),
      },
    });
    const { rerenderWithPage } = renderWithPage(storefrontLayout(<p>Page</p>), {
      props: { ecommerceStorefront: sharedProps() },
    });

    window.dispatchEvent(new PopStateEvent('popstate', { state: { page: {} } }));
    rerenderWithPage(storefrontLayout(<p>Back</p>), page('Restored toast'));

    await screen.findByText('Back');
    expect(screen.queryByText('Restored toast')).toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Your cart' })).toBeNull();

    document.dispatchEvent(new Event('inertia:start'));
    rerenderWithPage(storefrontLayout(<p>Visit</p>), page('Fresh toast'));

    expect(await screen.findByText('Fresh toast')).toBeInTheDocument();
  });
});
