import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BtnTooltip from '../../components/templates/_components/BtnTooltip.vue'
import { IconsList } from '../../@model/enums/icons'
import { MAX_WIDTH_TOOLTIP } from '../../utils/constants'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → tooltip (node 277:2487): the dark tooltip bubble with a text, light and dark.
 *
 * Built from `VTooltip` with the project defaults only (`plugins/vuetify/defaults.ts`: `location: 'top'`, `offset: '8px'`,
 * `class: 'text-body-1'`). The bubble itself is styled by Vuetify through the project SASS variables
 * (`@core/scss/template/libs/vuetify/_variables.scss`: `$tooltip-background-color: rgb(var(--v-tooltip-background))`,
 * `$tooltip-text-color: on-primary`, `$tooltip-font-size: 0.9375rem`, `$tooltip-padding: 4.5px 13px`, radius `6px` from
 * `$border-radius-root`) and the theme VARIABLE `tooltip-background` (`plugins/vuetify/theme.ts`: grey-800 in light, grey-400
 * in dark, exposed as `--v-tooltip-background`). Nothing else in `assets/styles` / `@core` targets
 * `.v-tooltip` (the `.v-slider-thumb__label` rule in `@core/scss/template/_components.scss` reuses the same variable for the
 * slider label). No custom styles are added.
 *
 * A tooltip normally appears only on hover and lives in the overlay container, so here every tooltip is pinned open with
 * `:model-value="true"`; it is placed above its activator (`location: top`, 8px offset). Overlays render only when the activator
 * is inside the viewport, so the sections are kept at the top of the page.
 *
 * Three real usages are shown:
 * - a plain `VTooltip` with a `VBtn` activator
 * - the project `BtnTooltip.vue` (a `VBtn` + `VTooltip`, `tooltip-text` prop)
 * - the info icon activator used in `FieldGenerator` / `UploadImage` (`VIcon` `InfoIcon` + `max-width="360"` = `MAX_WIDTH_TOOLTIP`
 *   + `class="text-body-1"`), with a long text to show the wrapping
 *
 * Mapping of Figma → project: `text` → the `text` prop (`BtnTooltip`: `tooltip-text`); `max-w 360px` → `max-width`.
 *
 * Not rendered: the Figma `min-w 80px` / `max-h 80px` limits (no such project props); a live hover is possible in the last block.
 *
 * Differences worth looking at when comparing with Figma: the project text is 15px (`text-body-1` + `$tooltip-font-size`) with
 * `4.5px 13px` padding (Figma: 13px text, `4px 12px`), the radius is 6px (Figma 8px), the text is `on-primary` (white) and the
 * background is `tooltip-background` (grey-800 in light, grey-400 in dark) while Figma uses `#1f1c32`.
 */
const meta = {
  title: 'New UI kit style/tooltip (VTooltip)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  return { infoIcon: IconsList.InfoIcon, maxWidth: MAX_WIDTH_TOOLTIP }
}

const captionClass = 'text-caption text-medium-emphasis mb-2'

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-6">${title}</div>

    <div class="${captionClass}">tooltip (VTooltip, pinned open)</div>
    <div class="pt-12 pb-6">
      <v-tooltip :model-value="true" text="Click to expand all sections">
        <template #activator="{ props }">
          <v-btn v-bind="props" variant="outlined">Button</v-btn>
        </template>
      </v-tooltip>
    </div>

    <div class="${captionClass}">as in the project: BtnTooltip (pinned open)</div>
    <div class="pt-12 pb-6">
      <BtnTooltip :model-value="true" tooltip-text="Click to expand all sections" label="BtnTooltip" variant="outlined" />
    </div>

    <div class="${captionClass}">as in FieldGenerator / UploadImage: info icon, max-width 360px</div>
    <div class="pt-16 pb-6">
      <v-tooltip
        :model-value="true"
        :max-width="maxWidth"
        class="text-body-1"
        text="Click to expand all sections of the form. A long text wraps at the maximum width of the tooltip, as the project does for its hints."
      >
        <template #activator="{ props }">
          <v-icon v-bind="props" :icon="infoIcon" />
        </template>
      </v-tooltip>
    </div>

    <div class="${captionClass}">live (hover the button)</div>
    <div class="pb-6">
      <BtnTooltip tooltip-text="Click to expand all sections" label="Hover me" variant="outlined" />
    </div>
  </div>
`

export const Light: Story = {
  name: 'tooltip / light',
  render: () => ({
    components: { BtnTooltip },
    setup: makeSetup('light'),
    template: template('tooltip / light'),
  }),
}

export const Dark: Story = {
  name: 'tooltip / dark',
  render: () => ({
    components: { BtnTooltip },
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('tooltip / dark')}</div>`,
  }),
}
