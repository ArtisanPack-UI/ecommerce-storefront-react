/**
 * Every storefront page renders on Inertia's SSR server (no DOM), with the
 * search-engine tags in the head.
 */
import { seoDocumentTitle, seoHeadTags } from '@artisanpack-ui/ecommerce-storefront-core';
import type { StorefrontSeo } from '@artisanpack-ui/ecommerce-storefront-core';
import type { Page } from '@inertiajs/core';
import { describe, expect, it } from 'vitest';

import { seo } from '../../fixtures';
import { PAGES } from '../../src';
import { INERTIA_MAJOR, headElement, inertiaPage, pageStories, serverRender } from './support';

const stories = pageStories();

/** The first story's page for a page name. */
function storyPage(component: string): Page {
  const found = stories.find(([, page]) => component === page.component);

  if (undefined === found) {
    throw new Error(`No story for ${component}`);
  }

  return found[1];
}

/** A page with some shared props replaced. */
function withShared(page: Page, shared: Record<string, unknown>): Page {
  return inertiaPage(page.component, {
    ...page.props,
    ecommerceStorefront: {
      ...(page.props.ecommerceStorefront as Record<string, unknown>),
      ...shared,
    },
  });
}

/** A page's first story with other search-engine tags. */
function withSeo(component: string, tags: StorefrontSeo): Page {
  return withShared(storyPage(component), { seo: tags });
}

describe('server rendering', () => {
  it('runs without a DOM', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
  });

  it('has a story for every page', () => {
    const covered = new Set(stories.map(([, page]) => page.component));

    for (const path of Object.keys(PAGES)) {
      expect(covered, path).toContain(`EcommerceStorefront/${path}`);
    }
  });

  it.each(stories)('renders %s', async (_story, page) => {
    const { head, body } = await serverRender(page);

    // Inertia 3 marks the element it rendered; Inertia 2 doesn't.
    expect(body).toContain(INERTIA_MAJOR >= 3 ? 'data-server-rendered="true"' : 'data-page=');
    expect(body).toContain('id="ecommerce-storefront-content"');
    expect(body).toContain('data-skip-link');
    expect(body).toContain('class="ec-brand"');
    expect(head).toContain(
      headElement(
        `<title data-inertia="">${seoDocumentTitle(
          (page.props.ecommerceStorefront as { seo: typeof seo }).seo,
        )}</title>`,
      ),
    );
  });
});

describe('search-engine tags', () => {
  const product: StorefrontSeo = {
    ...seo,
    title: 'Linen shirt',
    description: 'A shirt for "warm" days & <evenings>.',
    canonical: 'https://shop.test/shop/products/linen-shirt',
    image: 'https://shop.test/images/linen.jpg',
    type: 'product',
    schemas: [
      { '@context': 'https://schema.org', '@type': 'Product', name: 'Linen </script> shirt' },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [] },
    ],
  };

  it('prints the root view’s tags in its order, keyed so the head manager replaces them', async () => {
    const { head } = await serverRender(withSeo('EcommerceStorefront/Product/Show', product));
    const tags = head.filter((element) => !element.startsWith('<title'));

    expect(head).toContain(
      headElement('<title data-inertia="">Linen shirt · Northwind Goods</title>'),
    );
    expect(tags).toEqual([
      headElement(
        '<meta name="description" content="A shirt for &quot;warm&quot; days &amp; &lt;evenings&gt;." data-inertia="description">',
      ),
      headElement(
        '<link rel="canonical" href="https://shop.test/shop/products/linen-shirt" data-inertia="canonical">',
      ),
      headElement('<meta property="og:title" content="Linen shirt" data-inertia="og:title">'),
      headElement('<meta property="og:type" content="product" data-inertia="og:type">'),
      headElement(
        '<meta property="og:site_name" content="Northwind Goods" data-inertia="og:site_name">',
      ),
      headElement(
        '<meta property="og:description" content="A shirt for &quot;warm&quot; days &amp; &lt;evenings&gt;." data-inertia="og:description">',
      ),
      headElement(
        '<meta property="og:url" content="https://shop.test/shop/products/linen-shirt" data-inertia="og:url">',
      ),
      headElement(
        '<meta property="og:image" content="https://shop.test/images/linen.jpg" data-inertia="og:image">',
      ),
      headElement(
        '<meta name="twitter:card" content="summary_large_image" data-inertia="twitter:card">',
      ),
      headElement(
        `<script type="application/ld+json" data-inertia="schema-0">${seoHeadTags(product)[9]?.content}</script>`,
      ),
      headElement(
        `<script type="application/ld+json" data-inertia="schema-1">${seoHeadTags(product)[10]?.content}</script>`,
      ),
    ]);
    expect(tags.join('')).not.toContain('</script> shirt');
  });

  it('prints robots and no Open Graph tags on a private page', async () => {
    const privateSeo: StorefrontSeo = {
      ...seo,
      title: 'Your account',
      description: null,
      canonical: null,
      robots: 'noindex, nofollow',
      openGraph: false,
      schemas: [],
    };
    const { head } = await serverRender(
      withSeo('EcommerceStorefront/Account/Dashboard', privateSeo),
    );

    expect([...head].sort()).toEqual([
      headElement('<meta name="robots" content="noindex, nofollow" data-inertia="robots">'),
      headElement('<title data-inertia="">Your account · Northwind Goods</title>'),
    ]);
  });

  it('falls back to “Shop” for a page without a title', async () => {
    const { head } = await serverRender(
      withSeo('EcommerceStorefront/Checkout/Index', { ...seo, title: null, schemas: [] }),
    );

    expect(head).toContain(headElement('<title data-inertia="">Shop · Northwind Goods</title>'));
  });
});

describe('translations on the server', () => {
  it('renders each page in its own locale and forgets the last page’s strings', async () => {
    const page = storyPage('EcommerceStorefront/Cart/Index');
    const spanish = withShared(page, {
      locale: 'es',
      translations: { 'Skip to content': 'Saltar al contenido' },
    });

    expect((await serverRender(spanish)).body).toContain('Saltar al contenido');

    const english = (await serverRender(page)).body;

    expect(english).toContain('Skip to content');
    expect(english).not.toContain('Saltar al contenido');
  });
});
