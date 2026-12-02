import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → progress (node 305:4543): progress-line (state = empty / in progress / full).
 *
 * Built from `VProgressLinear` with the project defaults only (`plugins/vuetify/defaults.ts`: `height: 12`,
 * `rounded`, `roundedBar`, `color: primary`). There is no project wrapper component; the only places that
 * show a value use the Vuetify component directly (`TextEditorWysiwyg/index.vue` renders the percent INSIDE the bar through
 * the `#default` slot). No custom styles are added.
 *
 * Mapping of Figma states (`state=empty` / `in progress` / `full`) → `model-value` 0 / 50 / 100.
 *
 * Two renderings are shown:
 * - "as in the project": the percent is the `#default` slot of the bar (`text-sm`), as `TextEditorWysiwyg` does it
 * - "Figma layout": the bar and the percent next to it in a row (only a flex row with a `text-body-2` caption is added,
 *   `VProgressLinear` is untouched)
 *
 * Differences worth looking at when comparing with Figma: the project bar is 12px high (Figma: 8px) and its track is the
 * primary color at the Vuetify `bg-opacity` (Figma: the secondary tint).
 *
 * Not rendered: the optional top / bottom text of the Figma component (off by default there).
 */
const meta = {
  title: 'New UI kit style/progress (VProgressLinear)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const states = [
  { state: 'empty', value: 0 },
  { state: 'in progress', value: 50 },
  { state: 'full', value: 100 },
]

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  return { states }
}

const captionClass = 'text-caption text-medium-emphasis mb-1'

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-6">${title}</div>

    <div class="${captionClass}">as in the project (percent inside the bar, #default slot)</div>
    <div style="width: 335px" class="mb-8">
      <div v-for="item in states" :key="item.state" class="mb-4">
        <div class="${captionClass}">state={{ item.state }}</div>
        <v-progress-linear :model-value="item.value" :max="100">
          <template #default="{ value }">
            <span class="text-sm">{{ Math.ceil(value) }}%</span>
          </template>
        </v-progress-linear>
      </div>
    </div>

    <div class="${captionClass}">Figma layout (percent next to the bar)</div>
    <div style="width: 335px">
      <div v-for="item in states" :key="item.state" class="mb-4">
        <div class="${captionClass}">state={{ item.state }}</div>
        <div class="d-flex align-center" style="gap: 8px">
          <v-progress-linear :model-value="item.value" :max="100" />
          <span class="text-body-2" style="width: 40px">{{ item.value }}%</span>
        </div>
      </div>
    </div>
  </div>
`

export const Light: Story = {
  name: 'progress / light',
  render: () => ({
    setup: makeSetup('light'),
    template: template('progress / light'),
  }),
}

export const Dark: Story = {
  name: 'progress / dark',
  render: () => ({
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('progress / dark')}</div>`,
  }),
}
