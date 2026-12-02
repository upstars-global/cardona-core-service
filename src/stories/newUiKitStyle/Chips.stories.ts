import type { Meta, StoryObj } from '@storybook/vue3-vite'

/**
 * Figma: Design System B2B → chips (node 201:2200).
 *
 * Built ONLY from default Vuetify `VChip` + project defaults (`src/plugins/vuetify/defaults.ts`).
 * No custom styles are added on purpose — this page exists to compare how far the
 * out-of-the-box look is from the Figma design.
 *
 * Mapping of Figma variants (chip = label + trailing close icon):
 * - `type=primary-soft`  → `color="primary" variant="tonal"`
 * - `type=primary-solid` → `color="primary" variant="flat"`
 * - `type=neutral`       → `color="secondary" variant="tonal"`
 * - `type=danger`        → `color="error" variant="tonal"`
 * - `label` gives the 4px radius of the Figma chip (the default chip is a pill)
 * - `closable` + `close-icon="tabler-x"` gives the trailing close icon
 *
 * Not rendered: `state=hover` — it cannot be pinned without custom CSS. A chip needs to be
 * clickable to react to hover, so `link` is set; hover the chips below to see the Vuetify behaviour.
 */
const meta = {
  title: 'New UI kit style/chips (VChip)',
  tags: ['autodocs'],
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
        size="small"
        label
        link
        closable
        close-icon="tabler-x"
      >
        Label
      </v-chip>
    </div>
  </div>
`

export const Light: Story = {
  name: 'chips / light',
  render: () => ({
    setup: () => ({ types }),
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
    setup: () => ({ types }),
    template: `
      <v-theme-provider theme="dark" with-background class="pa-6">
        <div class="text-h5 mb-4">chips / dark</div>
        ${chipsTemplate}
      </v-theme-provider>
    `,
  }),
}
