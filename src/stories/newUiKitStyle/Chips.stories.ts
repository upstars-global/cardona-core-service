import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → chips (node 201:2200).
 *
 * Built from `VChip` the way the project uses it (BadgeToggleGroup, CountriesSelect, BadgesField): `label`,
 * `color`, `closable`; size and the close icon come from the project defaults
 * (`defaults.ts` → `VChip.size = small`, `icons.ts` → `close = tabler-x`). No custom styles are added.
 *
 * Mapping of Figma variants (chip = label + trailing close icon):
 * - `type=primary-soft`  → `color="primary" variant="tonal"`
 * - `type=primary-solid` → `color="primary" variant="flat"`
 * - `type=neutral`       → `color="secondary" variant="tonal"`
 * - `type=danger`        → `color="error" variant="tonal"`
 * - `label` gives the 4px radius of the Figma chip (the default chip is a pill)
 * - `closable` gives the trailing close icon (project alias `close` / `delete` → `tabler-x`)
 *
 * Not rendered: `state=hover` — it cannot be pinned without custom CSS. A chip needs to be
 * clickable to react to hover, so `link` is set; hover the chips below to see the Vuetify behaviour.
 */
const meta = {
  title: 'New UI kit style/chips (VChip)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const types = [
  { type: 'primary-soft', color: 'primary', variant: 'tonal' },
  { type: 'primary-solid', color: 'primary', variant: 'flat' },
  { type: 'neutral', color: 'secondary', variant: 'tonal' },
  { type: 'danger', color: 'error', variant: 'tonal' },
]

const chipsTemplate = `
  <div class="d-flex flex-column">
    <div v-for="item in types" :key="item.type" class="mb-4">
      <div class="text-caption text-medium-emphasis mb-1">type={{ item.type }}, state=default</div>
      <v-chip
        :color="item.color"
        :variant="item.variant"
        label
        link
        closable
      >
        Label
      </v-chip>
    </div>
  </div>
`

export const Light: Story = {
  name: 'chips / light',
  render: () => ({
    setup: () => {
      useProjectLayout('light')

      return { types }
    },
    template: `
      <div>
        <div class="text-h5 mb-4">chips / light</div>
        ${chipsTemplate}
      </div>
    `,
  }),
}

export const Dark: Story = {
  name: 'chips / dark',
  render: () => ({
    setup: () => {
      useProjectLayout('dark')

      return { types }
    },
    template: `
      <div class="pa-6">
        <div class="text-h5 mb-4">chips / dark</div>
        ${chipsTemplate}
      </div>
    `,
  }),
}
