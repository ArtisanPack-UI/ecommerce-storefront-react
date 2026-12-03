import '@artisanpack-ui/css';
import '@artisanpack-ui/ecommerce-storefront-core/storefront.css';

import type { Preview } from '@storybook/react-vite';

import { registerStorefrontIcons } from '../src/icons';
import { StoryPageContext } from './inertia';

registerStorefrontIcons();

// The design-system themes, applied as `data-theme` on <html> the way the
// storefront's root view and ThemeScript do.
const THEMES = ['light', 'dark', 'high-contrast'];

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Design-system theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: THEMES.map((theme) => ({ value: theme, title: theme })),
        dynamicTitle: true,
      },
    },
    dir: {
      description: 'Text direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'Left to right' },
          { value: 'rtl', title: 'Right to left' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    dir: 'ltr',
  },
  decorators: [
    (Story, context) => {
      document.documentElement.setAttribute('data-theme', context.globals.theme || 'light');
      document.documentElement.setAttribute('dir', context.globals.dir || 'ltr');
      document.body.classList.add('ec-storefront');

      const page = context.parameters.inertiaPage ?? {};

      return (
        <StoryPageContext.Provider
          value={{
            component: page.component ?? 'EcommerceStorefront/Story',
            props: { errors: {}, ...(page.props ?? {}) },
            url: page.url ?? '/',
          }}
        >
          <Story />
        </StoryPageContext.Provider>
      );
    },
  ],
  parameters: {
    a11y: { test: 'error' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
