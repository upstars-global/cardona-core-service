import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite'
import type { StorybookConfig } from '@storybook/vue3-vite'

const r = (rel: string) => fileURLToPath(new URL(rel, import.meta.url))

const config: StorybookConfig = {
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
  addons: [
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
    '@storybook/addon-onboarding',
  ],
  framework: '@storybook/vue3-vite',

  viteFinal(config, { configType }) {
    return mergeConfig(config, {
      plugins: [
        {
          // The real `layouts/default.vue` imports its menu from `@/navigation/vertical/apps-and-pages`. Only that menu DATA is
          // replaced (headings, groups, nested items, enough items to scroll): the layout and every style stay the project's.
          // A plugin instead of an alias because the `@` alias is applied first and would turn the import into a path.
          name: 'storybook-nav-data',
          enforce: 'pre' as const,
          resolveId(source: string) {
            if (/navigation\/vertical\/apps-and-pages(\/index(\.ts)?)?$/.test(source))
              return r('../src/stories/newUiKitStyle/_navigation.ts')

            return null
          },
        },
      ],
      // When building for production (npm run build-storybook → public/storybook/),
      // assets must be referenced relative to the /storybook/ sub-path.
      // In dev mode (storybook dev -p 6006) the base stays at '/' so the dev
      // server works normally on its own port.
      base: configType === 'PRODUCTION' ? '/storybook/' : '/',
      resolve: {
        alias: {
          '@': r('../src'),
          '@themeConfig': r('../themeConfig.ts'),
          '@core': r('../src/@core'),
          '@layouts': r('../src/@layouts'),
          '@images': r('../src/assets/images/'),
          '@styles': r('../src/assets/styles/'),
          '@configured-variables': r('../src/assets/styles/variables/_template.scss'),
          '@productConfig': r('../src/configs/productConfig.ts'),
          '@filterConfig': r('../src/@model/filterConfig.ts'),
          '@permissions': r('../src/configs/permissions.ts'),
        },
      },
      css: {
        preprocessorOptions: {
          scss: {
            // Vite's CSS plugin sets includePaths: ["node_modules"] by default but the
            // user-provided options are spread AFTER it, replacing that default.
            // We must include node_modules explicitly so Sass can still resolve
            // "vuetify/lib/styles/tools/functions" and similar package imports,
            // while also resolving bare "@core/..." and "@layouts/..." paths from src/.
            includePaths: [r('../src'), 'node_modules'],
          },
        },
      },
    })
  },
}

export default config
