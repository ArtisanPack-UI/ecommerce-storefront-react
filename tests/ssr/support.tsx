/**
 * Server rendering through the real `@inertiajs/react`, the way the
 * -inertia docs' SSR entry does it, plus every page story's Inertia page as
 * a ready-made fixture.
 */
import { loadPageTranslations } from '@artisanpack-ui/ecommerce-storefront-core';
import { createInertiaApp } from '@inertiajs/react';
import type { Page } from '@inertiajs/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';

import { resolveEcommerceStorefrontPage } from '../../src';

/**
 * The installed `@inertiajs/react` major. CI runs the suite on Inertia 3
 * (React 19) and Inertia 2 (React 18), whose server output differs.
 */
export const INERTIA_MAJOR = Number.parseInt(
  (
    JSON.parse(
      readFileSync(join(process.cwd(), 'node_modules/@inertiajs/react/package.json'), 'utf8'),
    ) as { version: string }
  ).version,
  10,
);

/**
 * An expected head element, written with Inertia 3's `data-inertia` key,
 * in the installed Inertia's form: Inertia 2 keys head elements with a
 * bare `inertia` attribute instead (`<title inertia>`, `inertia="robots"`).
 * Both are what the root view prints, so the head manager replaces either.
 */
export function headElement(element: string): string {
  if (INERTIA_MAJOR >= 3) {
    return element;
  }

  return element.replace(/ data-inertia="([^"]*)"/g, (_match, key: string) =>
    '' === key ? ' inertia' : ` inertia="${key}"`,
  );
}

/** What the SSR server sends back for a page. */
export interface ServerRender {
  head: string[];
  body: string;
}

/** An Inertia page for a storefront page name and its props. */
export function inertiaPage(
  component: string,
  props: Record<string, unknown>,
  url = '/shop',
): Page {
  return {
    component,
    props: { errors: {}, ...props },
    url,
    version: null,
    clearHistory: false,
    encryptHistory: false,
    rescuedProps: [],
    flash: {},
  } as unknown as Page;
}

/**
 * Renders a page as `resources/js/ecommerce-storefront-ssr.tsx` in the
 * -inertia docs does.
 */
export async function serverRender(page: Page): Promise<ServerRender> {
  const result = await createInertiaApp({
    page,
    render: (app) => {
      loadPageTranslations(page);

      return renderToString(app);
    },
    resolve: (name: string) => resolveEcommerceStorefrontPage(name),
    setup: ({ App, props }) => <App {...props} />,
  });

  return result as unknown as ServerRender;
}

interface StoryLike {
  args?: Record<string, unknown>;
  parameters?: { inertiaPage?: { props?: Record<string, unknown>; url?: string } };
}

/**
 * Every page story as an Inertia page: `[story id, page]`. The page name
 * comes from the story file's path, the props from the story's (or the
 * file's) `inertiaPage` parameter, else its args.
 */
export function pageStories(): Array<[string, Page]> {
  const modules = (
    import.meta as ImportMeta & {
      glob: <T>(pattern: string, options: { eager: true }) => Record<string, T>;
    }
  ).glob<Record<string, unknown>>('../../src/pages/**/*.stories.tsx', { eager: true });
  const stories: Array<[string, Page]> = [];

  for (const [path, module] of Object.entries(modules)) {
    const file = path.replace('../../src/pages/', '').replace('.stories.tsx', '');
    const meta = (module.default ?? {}) as StoryLike;

    for (const [name, exported] of Object.entries(module)) {
      if ('default' === name || null === exported || 'object' !== typeof exported) {
        continue;
      }

      const story = exported as StoryLike;
      const given = story.parameters?.inertiaPage ?? meta.parameters?.inertiaPage;
      const props = given?.props ?? story.args ?? meta.args;

      if (undefined !== props) {
        stories.push([
          `${file} ${name}`,
          inertiaPage(`EcommerceStorefront/${file}`, props, given?.url),
        ]);
      }
    }
  }

  return stories;
}
