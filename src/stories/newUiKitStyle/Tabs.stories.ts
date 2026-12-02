import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { IconsList } from '../../@model/enums/icons'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → tabs (node 268:2012): `tab-item` (state = default / hover / selected / disabled / error) and
 * `tab-slot` (a row of tab items with a divider), light and dark.
 *
 * Built from `VTabs` / `VTab` with the project defaults only (`plugins/vuetify/defaults.ts`: `VTabs { color: 'primary',
 * density: 'comfortable' }`, `VTab { class: 'text-high-emphasis' }`) and the project styles that target tabs:
 * `assets/styles/components/v-tabs.scss` (no bottom border of the horizontal tabs), `assets/styles/components/v-btn.scss`
 * (`.v-tabs .v-btn { font-weight: 600 }`) and `@core/scss/template/_components.scss` (3px slider, `.v-btn` color, `:hover`
 * turns the label primary). There is no project wrapper component: pages use `VTabs` + `VTab` + `VWindow` directly
 * (`pages/demo/_components/DemoForm.vue`, `components/UploadImage/ModalFileUpload.vue`). No custom styles are added.
 *
 * Mapping of Figma states:
 * - `state=default`  → a `VTab` that is not the `v-model` value
 * - `state=selected` → the `VTab` whose `value` equals the `v-model` (primary label + the slider)
 * - `state=disabled` → `VTab disabled` (DemoForm does this for the Seo / Localization tabs without permission)
 * - `state=error`    → `VTab color="error"`; the project has no dedicated error tab: when a form field fails, `setTabError`
 *   only switches to the tab that holds the field, nothing colors the tab
 * - icon (16px info-circle) → `prepend-icon` (`IconsList.InfoCircleIcon`); counter → `VChip variant="tonal" color="secondary"
 *   size="x-small"` (the same mapping as the Counter story, the project has no tab counter)
 * - `tab-slot` → `VTabs`; the third block repeats the DemoForm structure: `VTabs` (class `mb-6`) + `VWindow` / `VWindowItem`
 *
 * Not rendered: `state=hover` (needs a real hover — hover over any tab to see the project's primary label color).
 *
 * Differences worth looking at when comparing with Figma: the project has NO divider under the tabs (`v-tabs.scss` removes the
 * Vuetify / @core border), the slider is 3px (Figma 2px), the inactive label is high emphasis and 600 weight (Figma: muted,
 * medium) and a hovered tab becomes primary but has no 24% underline.
 */
const meta = {
  title: 'New UI kit style/tabs (VTabs, VTab)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const states = [
  { state: 'default', selected: false, disabled: false, color: undefined },
  { state: 'selected', selected: true, disabled: false, color: undefined },
  { state: 'disabled', selected: false, disabled: true, color: undefined },
  { state: 'error', selected: false, disabled: false, color: 'error' },
]

const slotTabs = [
  { value: 'default', title: 'title', disabled: false, color: undefined },
  { value: 'selected', title: 'title', disabled: false, color: undefined },
  { value: 'another', title: 'title', disabled: false, color: undefined },
  { value: 'disabled', title: 'title', disabled: true, color: undefined },
  { value: 'error', title: 'title', disabled: false, color: 'error' },
]

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  return {
    states,
    slotTabs,
    icon: IconsList.InfoCircleIcon,
    slotTab: ref('selected'),
    demoTab: ref('main'),
  }
}

const captionClass = 'text-caption text-medium-emphasis mb-2'

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-6">${title}</div>

    <div class="${captionClass}">tab-item (state=default / selected / disabled / error; hover is not pinned)</div>
    <div class="d-flex mb-8" style="gap: 24px">
      <div v-for="item in states" :key="item.state">
        <div class="${captionClass}">state={{ item.state }}</div>
        <v-tabs :model-value="item.selected ? 'tab' : undefined">
          <v-tab value="tab" :disabled="item.disabled" :color="item.color" :prepend-icon="icon">
            title
            <v-chip variant="tonal" color="secondary" size="x-small" class="ms-2">1</v-chip>
          </v-tab>
        </v-tabs>
      </div>
    </div>

    <div class="${captionClass}">tab-slot (VTabs with v-model, click a tab to switch)</div>
    <div class="mb-8" style="width: 654px">
      <v-tabs v-model="slotTab">
        <v-tab v-for="tab in slotTabs" :key="tab.value" :value="tab.value" :disabled="tab.disabled" :color="tab.color" :prepend-icon="icon">
          {{ tab.title }}
          <v-chip variant="tonal" color="secondary" size="x-small" class="ms-2">1</v-chip>
        </v-tab>
      </v-tabs>
    </div>

    <div class="${captionClass}">as in DemoForm (VTabs + VWindow, the last tab is disabled)</div>
    <div style="width: 654px">
      <v-tabs v-model="demoTab" class="mb-6">
        <v-tab value="main">{{ $t('page.demo.fields') }}</v-tab>
        <v-tab value="seo">{{ $t('title.seo') }}</v-tab>
        <v-tab value="localization" disabled>{{ $t('common.localization') }}</v-tab>
      </v-tabs>
      <v-window v-model="demoTab">
        <v-window-item value="main">
          <v-card>
            <v-card-title>{{ $t('page.demo.input') }}</v-card-title>
            <v-card-text>Content of the "{{ $t('page.demo.fields') }}" tab</v-card-text>
          </v-card>
        </v-window-item>
        <v-window-item value="seo">
          <v-card>
            <v-card-title>{{ $t('title.seo') }}</v-card-title>
            <v-card-text>Content of the "{{ $t('title.seo') }}" tab</v-card-text>
          </v-card>
        </v-window-item>
      </v-window>
    </div>
  </div>
`

export const Light: Story = {
  name: 'tabs / light',
  render: () => ({
    setup: makeSetup('light'),
    template: template('tabs / light'),
  }),
}

export const Dark: Story = {
  name: 'tabs / dark',
  render: () => ({
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('tabs / dark')}</div>`,
  }),
}
