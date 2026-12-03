import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → counter (node 2097:74, part of section 266:1099).
 *
 * Built ONLY from default Vuetify components + project defaults. No custom styles —
 * this page exists to compare how far the out-of-the-box look is from the Figma design.
 *
 * Mapping of Figma variants:
 * - `style=solid` → `VBadge inline` with `content` (a filled number badge)
 * - `style=soft`  → `VChip variant="tonal" size="x-small"` (VBadge has no tonal variant)
 * - `type=neutral` → `secondary`
 */
const meta = {
  title: 'New UI kit style/counter (VBadge)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const types = [
  { type: 'primary', color: 'primary' },
  { type: 'neutral', color: 'secondary' },
  { type: 'error', color: 'error' },
]

export const Light: Story = {
  name: 'counter / light',
  render: () => ({
    setup: () => {
      useProjectLayout('light')

      return { types }
    },
    template: `
      <div>
        <div class="text-h5 mb-4">counter / light</div>
        <div class="d-flex flex-column">
          <div v-for="item in types" :key="item.type" class="d-flex align-center mb-3">
            <v-badge inline :color="item.color" content="1" class="me-6" />
            <v-chip :color="item.color" variant="tonal" size="x-small">1</v-chip>
          </div>
        </div>
      </div>
    `,
  }),
}
