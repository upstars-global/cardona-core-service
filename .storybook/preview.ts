// First, as in the app: `plugins/3.toast.ts` imports it before the global stylesheets below.
import '../src/assets/styles/components/toastification.scss'
import type { Preview } from '@storybook/vue3-vite'
import { setup } from '@storybook/vue3-vite'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createI18n } from 'vue-i18n'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import { VBtn } from 'vuetify/components/VBtn'
import * as directives from 'vuetify/directives'

// Vuetify component overrides the app loads in src/plugins/vuetify/index.ts (base/libs/vuetify/_overrides.scss +
// template/libs/vuetify/overrides.scss). Same order as in the app: before 'vuetify/styles'.
import '../src/@core/scss/template/libs/vuetify/index.scss'
// Vuetify base styles (must come before project overrides)
import 'vuetify/styles'
// Layout styles the panels (cardona, marbella, compostela, alaro) load in their entry file
// (`import 'cardona-core-service/src/@layouts/styles/index.scss'`): `_global`, `_classes` and the stylesheet of
// `vue3-perfect-scrollbar` (`.ps` overflow, rails, thumbs). The core dev app does not load it, the real products do.
import '../src/@layouts/styles/index.scss'
// Iconify icon definitions — all .tabler-* and .custom-* mask-image classes.
// This is the bundled output of `npm run build:icons` and must be loaded
// before any component renders a <v-icon>, otherwise icons appear as empty boxes.
import '../src/plugins/iconify/icons.css'
// Full @core template styles — mirrors what main.ts loads via @core/scss/template/index.scss
import '../src/@core/scss/template/index.scss'
// Project-level component overrides
import '../src/assets/styles/styles.scss'

import { themes } from '../src/plugins/vuetify/theme'
import defaults from '../src/plugins/vuetify/defaults'
import { icons } from '../src/plugins/vuetify/icons'
// All custom directives the app registers in main.ts: v-day-date, v-full-date,
// v-full-date-with-seconds, v-currency, v-number.
import { initDirectives } from '../src/directives'
// vue-toastification plugin (components call useToast()).
import registerToast from '../src/plugins/3.toast'
// Registers `VueSelect` globally and applies the shared `Deselect` icon override,
// the same way the app does it in src/plugins/select.ts.
import registerVueSelect from '../src/plugins/select'
import '../src/extensions/array'
import '../src/extensions/string'
import enMessages from '../src/plugins/i18n/locales/en.json'
// The app registers it as a plugin (src/plugins/webfontloader.ts, `Public Sans` from Google Fonts); the body font of the
// whole project, so Storybook has to load it too or every component is measured in the fallback font.
import loadWebFonts from '../src/plugins/webfontloader'

loadWebFonts()

const vuetify = createVuetify({
  components,
  directives,
  // Same alias as in src/plugins/vuetify/index.ts.
  aliases: { IconBtn: VBtn },
  theme: { themes },
  defaults,
  icons,
})

const pinia = createPinia()
setActivePinia(pinia)

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/', name: 'StorybookHome', component: { template: '<div/>' } }],
})

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages: { en: enMessages },
})

export const mockModal = {
  showModal: () => {},
  hideModal: () => {},
  registerModal: () => {},
  unregisterModal: () => {},
  modals: {},
}

setup((app) => {
  app.use(vuetify)
  app.use(pinia)
  app.use(router)
  app.use(i18n)
  registerVueSelect(app)
  registerToast(app)
  initDirectives(app)
  app.provide('modal', mockModal)
})

const preview: Preview = {
  decorators: [
    () => ({
      template: '<v-app style="background: transparent; min-height: unset;"><story /></v-app>',
    }),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}

export default preview
