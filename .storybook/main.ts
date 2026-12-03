import type { StorybookConfig } from '@storybook/react-vite';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const here = dirname(fileURLToPath(import.meta.url));

function getAbsolutePath(value: string): string {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: [getAbsolutePath('@storybook/addon-docs'), getAbsolutePath('@storybook/addon-a11y')],
  framework: getAbsolutePath('@storybook/react-vite'),
  viteFinal: async (config) => ({
    ...config,
    resolve: {
      ...config.resolve,
      // Stories render without an Inertia app: links, visits and deferred
      // props go through a stand-in (.storybook/inertia.tsx).
      alias: [
        ...(Array.isArray(config.resolve?.alias) ? config.resolve.alias : []),
        { find: /^@inertiajs\/react$/, replacement: resolve(here, 'inertia.tsx') },
      ],
      dedupe: [...(config.resolve?.dedupe ?? []), 'react', 'react-dom'],
    },
  }),
};

export default config;
