import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → button-group (node 137:37, section 2044:678).
 *
 * Built from `VBtnToggle` + `VBtn` with the project's own styling only (defaults, global SCSS and the
 * `v-btn--rectangle` icon-button convention). No custom styles are added on purpose — this page exists
 * to compare how far the project look is from the Figma design.
 *
 * Mapping of Figma variants:
 * - group → `VBtnToggle variant="outlined" color="primary" divided` (the last button is selected, as in Figma)
 * - `type=only-icon` → `VBtn.v-btn--rectangle` with a `VIcon`; `type=default` → `VBtn` with text
 * - `size=m` / `size=s` → default size (36px) / `size="small"` (28px); Figma is 40px / 32px
 */
const meta = {
  title: 'New UI kit style/button-group (VBtnToggle)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const groups = [
  { label: 'type=only-icon, size=m', iconOnly: true, size: 'default' },
  { label: 'type=default, size=m', iconOnly: false, size: 'default' },
  { label: 'type=only-icon, size=s', iconOnly: true, size: 'small' },
  { label: 'type=default, size=s', iconOnly: false, size: 'small' },
]

const groupsTemplate = `
  <div v-for="group in groups" :key="group.label" class="mb-6">
    <div class="text-caption text-medium-emphasis mb-2">{{ group.label }}</div>
    <v-btn-toggle v-model="selected" variant="outlined" color="primary" divided>
      <template v-for="n in 5" :key="n">
        <v-btn v-if="group.iconOnly" class="v-btn--rectangle" :value="n" :size="group.size">
          <v-icon icon="tabler-trash" />
        </v-btn>
        <v-btn v-else :value="n" :size="group.size">Text</v-btn>
      </template>
    </v-btn-toggle>
  </div>
`

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  return { groups, selected: ref(5) }
}

export const Light: Story = {
  name: 'button-group / light',
  render: () => ({
    setup: makeSetup('light'),
    template: `
      <div>
        <div class="text-h5 mb-4">button-group / light</div>
        ${groupsTemplate}
      </div>
    `,
  }),
}

export const Dark: Story = {
  name: 'button-group / dark',
  render: () => ({
    setup: makeSetup('dark'),
    template: `
      <div class="pa-6">
        <div class="text-h5 mb-4">button-group / dark</div>
        ${groupsTemplate}
      </div>
    `,
  }),
}
