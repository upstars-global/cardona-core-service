import type { Meta, StoryObj } from '@storybook/vue3-vite'

/**
 * Figma: Design System B2B → badge + counter (node 266:1099).
 *
 * Built ONLY from default Vuetify components + project defaults
 * (`src/plugins/vuetify/defaults.ts`). No custom styles are added on purpose —
 * this page exists to compare how far the out-of-the-box look is from the Figma design.
 *
 * Mapping of Figma variants:
 * - badge `style=soft`  → `VChip variant="tonal"`
 * - badge `style=solid` → `VChip variant="flat"`
 * - badge `style=text`  → `VBadge dot inline` + plain text (no chip background)
 * - badge `size=m` / `size=s` → `VChip size="small"` (24px) / `size="x-small"` (20px)
 * - `label` gives the 4px radius the Figma badge uses (the default chip is a pill)
 * - `type=neutral` → `secondary`; primary / error / warning / success / info map 1:1
 */
const meta = {
  title: 'New UI kit style/badge (VChip)',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const types = [
  { type: 'primary', color: 'primary' },
  { type: 'neutral', color: 'secondary' },
  { type: 'error', color: 'error' },
  { type: 'warning', color: 'warning' },
  { type: 'success', color: 'success' },
  { type: 'info', color: 'info' },
]

const blockTitleClass = 'text-caption text-medium-emphasis mt-6 mb-2'

export const Light: Story = {
  name: 'badge / light',
  render: () => ({
    setup: () => ({ types, blockTitleClass }),
    template: `
      <div>
        <div class="text-h5 mb-4">badge / light</div>

        <div :class="blockTitleClass">style=soft</div>
        <div class="d-flex flex-column">
          <div v-for="item in types" :key="item.type" class="d-flex align-center mb-3">
            <v-chip :color="item.color" variant="tonal" size="small" label class="me-8">Badge</v-chip>
            <v-chip :color="item.color" variant="tonal" size="x-small" label>Badge</v-chip>
          </div>
        </div>

        <div :class="blockTitleClass">style=solid</div>
        <div class="d-flex flex-column">
          <div v-for="item in types" :key="item.type" class="d-flex align-center mb-3">
            <v-chip :color="item.color" variant="flat" size="small" label class="me-8">Badge</v-chip>
            <v-chip :color="item.color" variant="flat" size="x-small" label>Badge</v-chip>
          </div>
        </div>

        <div :class="blockTitleClass">style=text (size=s)</div>
        <div class="d-flex flex-column">
          <div v-for="item in types" :key="item.type" class="d-flex align-center mb-3">
            <v-badge dot inline :color="item.color" class="me-2" />
            <span class="text-caption">Badge</span>
          </div>
        </div>
      </div>
    `,
  }),
}
