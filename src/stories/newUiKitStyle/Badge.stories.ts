import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StatusField from '../../components/templates/BaseList/_components/fields/StatusField.vue'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → badge + counter (node 266:1099).
 *
 * Built the way the project renders badges: size `m` uses the real BaseList field
 * `BaseList/_components/fields/StatusField.vue` (a `VChip` with `label`, `variant` and a `VColors` color).
 * No custom styles are added on purpose — this page exists to compare how far the project look is from
 * the Figma design.
 *
 * Mapping of Figma variants:
 * - badge `style=soft`  → `StatusField` (default `variant="tonal"`)
 * - badge `style=solid` → `StatusField variant="flat"`
 * - badge `style=text`  → `VBadge dot inline` + plain text (no chip background)
 * - badge `size=m` → `StatusField` (project default chip size, `small`)
 * - badge `size=s` → plain `VChip size="x-small" label` — StatusField has no size prop
 * - `label` (set by StatusField) gives the 4px radius the Figma badge uses
 * - `type=neutral` → `secondary`; primary / error / warning / success / info map 1:1
 */
const meta = {
  title: 'New UI kit style/badge (VChip)',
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

// StatusField takes `{ status, variant }` where `variant` is a VColors color.
const statusValue = (color: string) => ({ status: 'Badge', variant: color })

export const Light: Story = {
  name: 'badge / light',
  render: () => ({
    components: { StatusField },
    setup: () => {
      useProjectLayout('light')

      return { types, blockTitleClass, statusValue }
    },
    template: `
      <div>
        <div class="text-h5 mb-4">badge / light</div>

        <div :class="blockTitleClass">style=soft</div>
        <div class="d-flex flex-column">
          <div v-for="item in types" :key="item.type" class="d-flex align-center mb-3">
            <StatusField :value="statusValue(item.color)" class="me-8" />
            <v-chip :color="item.color" variant="tonal" size="x-small" label>Badge</v-chip>
          </div>
        </div>

        <div :class="blockTitleClass">style=solid</div>
        <div class="d-flex flex-column">
          <div v-for="item in types" :key="item.type" class="d-flex align-center mb-3">
            <StatusField :value="statusValue(item.color)" variant="flat" class="me-8" />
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
