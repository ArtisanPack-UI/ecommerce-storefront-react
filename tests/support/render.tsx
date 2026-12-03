/**
 * Renders a component inside the Inertia stand-in's page context
 * (`.storybook/inertia.tsx`, aliased for `@inertiajs/react` in Vitest).
 */
import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';

import { StoryPageContext } from '../../.storybook/inertia';
import { pageProps } from '../../fixtures';

export interface TestPage {
  /** The page's props; `ecommerceStorefront` and `errors` default to the demo store's. */
  props?: Record<string, unknown>;
  url?: string;
  component?: string;
}

/**
 * Renders `ui` as part of an Inertia page.
 *
 * @param ui - The element.
 * @param page - The page's props, URL and name.
 * @returns Testing Library's result, plus `rerenderWithPage()`.
 */
export function renderWithPage(
  ui: ReactElement,
  page: TestPage = {},
): RenderResult & { rerenderWithPage: (next: ReactElement, nextPage?: TestPage) => void } {
  const wrap = (element: ReactElement, current: TestPage): ReactElement => (
    <StoryPageContext.Provider
      value={{
        component: current.component ?? 'EcommerceStorefront/Test',
        props: { ...pageProps(), ...(current.props ?? {}) },
        url: current.url ?? '/shop',
      }}
    >
      {element}
    </StoryPageContext.Provider>
  );
  const result = render(wrap(ui, page));

  return {
    ...result,
    rerenderWithPage: (next, nextPage = page) => result.rerender(wrap(next, nextPage)),
  };
}
