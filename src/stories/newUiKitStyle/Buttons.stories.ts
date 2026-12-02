import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → buttons (node 137:37).
 *
 * Built from `VBtn` with the project's own styling only: `src/plugins/vuetify/defaults.ts`, the global
 * SCSS (`@core/scss/template/_components.scss`, `assets/styles/components/v-btn.scss`) and the project
 * convention `class="v-btn--rectangle"` for icon-only buttons (see FiltersBlock, EditFieldWrapper).
 * No custom styles are added on purpose — this page exists to compare how far the project look is
 * from the Figma design.
 *
 * Mapping of Figma variants:
 * - `color=main / neutral / destructive` → `primary` / `secondary` / `error`
 * - `style=primary`   → `variant="flat"`
 * - `style=secondary` → `variant="outlined"`
 * - `style=tertiary`  → `variant="tonal"`
 * - `style=ghost`     → `variant="text"`
 * - `size=m` / `size=s` → default size (36px) / `size="small"` (28px); Figma is 40px / 32px
 * - `type=only icon`  → `<VBtn class="v-btn--rectangle"><VIcon /></VBtn>` (project way to get a square icon button)
 * - `state=disabled` → `disabled`, `state=loading` → `loading`
 *
 * Not rendered: `state=hover` and `state=pressed` — they cannot be pinned without custom CSS.
 * Hover / press the buttons below to see the Vuetify behaviour.
 *
 * The set of rows mirrors the Figma matrix (not every combination exists there, e.g. there is
 * no neutral/tertiary and no neutral text-ghost button).
 */
const meta = {
  title: 'New UI kit style/buttons (VBtn)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

interface Row {
  label: string
  color: string
  variant: string
  iconOnly: boolean
  spinnerClass: string
}

const colors = { main: 'primary', neutral: 'secondary', destructive: 'error' }
const variants = { primary: 'flat', secondary: 'outlined', tertiary: 'tonal', ghost: 'text' }

// [type, color, style] — same order as the Figma matrix.
const matrix: Array<['default' | 'only icon', keyof typeof colors, keyof typeof variants]> = [
  ['default', 'main', 'primary'],
  ['only icon', 'main', 'primary'],
  ['default', 'main', 'secondary'],
  ['only icon', 'main', 'secondary'],
  ['default', 'main', 'tertiary'],
  ['default', 'main', 'ghost'],
  ['only icon', 'main', 'ghost'],
  ['default', 'neutral', 'secondary'],
  ['only icon', 'neutral', 'secondary'],
  ['only icon', 'neutral', 'ghost'],
  ['default', 'destructive', 'primary'],
  ['only icon', 'destructive', 'primary'],
  ['default', 'destructive', 'secondary'],
  ['only icon', 'destructive', 'secondary'],
  ['default', 'destructive', 'ghost'],
  ['only icon', 'destructive', 'ghost'],
]

const buildRows = (size: 'm' | 's'): Row[] =>
  matrix.map(([type, color, style]) => ({
    label: `${type}-${color}-${style}-${size}`,
    color: colors[color],
    variant: variants[style],
    iconOnly: type === 'only icon',

    // Spinner color through Vuetify utility classes: `.on-<color>` on a filled button,
    // `.text-<color>` on a transparent one (outlined / tonal / text).
    spinnerClass: variants[style] === 'flat' ? `on-${colors[color]}` : `text-${colors[color]}`,
  }))

const baseSetup = () => ({
  states: ['default', 'disabled', 'loading'],
  sizes: [
    { name: 'm', vuetifySize: 'default', rows: buildRows('m') },
    { name: 's', vuetifySize: 'small', rows: buildRows('s') },
  ],
})

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  return baseSetup()
}

const tableTemplate = (withIcons: boolean) => `
  <div v-for="size in sizes" :key="size.name" class="mb-8">
    <div class="text-caption text-medium-emphasis mb-2">size={{ size.name }} (VBtn size="{{ size.vuetifySize }}")</div>
    <v-table density="comfortable" style="max-width: 720px">
      <thead>
        <tr>
          <th></th>
          <th v-for="state in states" :key="state" class="text-center">{{ state }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in size.rows" :key="row.label">
          <td class="text-caption">{{ row.label }}</td>
          <td v-for="state in states" :key="state" class="text-center">
            <v-btn
              v-if="row.iconOnly"
              class="v-btn--rectangle"
              :color="row.color"
              :variant="row.variant"
              :size="size.vuetifySize"
              :disabled="state === 'disabled'"
              :loading="state === 'loading'"
            >
              <v-icon icon="tabler-trash" />
              <template #loader>
                <v-progress-circular indeterminate size="23" width="2" :class="row.spinnerClass" />
              </template>
            </v-btn>
            <v-btn
              v-else
              ${withIcons ? 'prepend-icon="tabler-trash" append-icon="tabler-arrow-right"' : ''}
              :color="row.color"
              :variant="row.variant"
              :size="size.vuetifySize"
              :disabled="state === 'disabled'"
              :loading="state === 'loading'"
            >
              Text
              <template #loader>
                <v-progress-circular indeterminate size="23" width="2" :class="row.spinnerClass" />
              </template>
            </v-btn>
          </td>
        </tr>
      </tbody>
    </v-table>
  </div>
`

export const Light: Story = {
  name: 'buttons / light',
  render: () => ({
    setup: makeSetup('light'),
    template: `
      <div>
        <div class="text-h5 mb-4">buttons / light</div>
        ${tableTemplate(false)}
      </div>
    `,
  }),
}

// In the Figma dark section the text buttons also carry a leading trash and trailing arrow icon.
export const Dark: Story = {
  name: 'buttons / dark',
  render: () => ({
    setup: makeSetup('dark'),
    template: `
      <div class="pa-6">
        <div class="text-h5 mb-4">buttons / dark</div>
        ${tableTemplate(true)}
      </div>
    `,
  }),
}
