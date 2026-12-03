import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ItemActions from '../../components/templates/BaseList/_components/fields/ItemActions.vue'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → context-menu (node 202:2346).
 *
 * This is the analogue of the BaseList row-actions menu —
 * `src/components/templates/BaseList/_components/fields/ItemActions.vue`
 * (activator `VBtn` with `tabler-dots-vertical` → `VMenu` → `VList` → `VListItem prepend-icon`
 * + `VListItemTitle`).
 *
 * The static blocks are `VList` / `VListItem` / `VListItemTitle` with the project styling only (defaults,
 * global SCSS, default-layout `v-list.scss`); the live block is the real `ItemActions` component.
 * No custom styles are added on purpose — this page exists to compare how far the project look is from
 * the Figma design.
 *
 * Hover: Vuetify draws the hover overlay only for CLICKABLE list items (`@click`, `to`, `href`
 * or `link`). In ItemActions every item has `@click`; here the demo items have no handlers, so
 * they get `link`. Without it the item has no `.v-list-item__overlay` and no hover style.
 *
 * Mapping of Figma components / states:
 * - context-menu-slot   → a `VList` on a `VCard` (the surface a `VMenu` draws), plus a live `VMenu` below
 * - context-menu-item   `state=default`       → `VListItem prepend-icon` + `VListItemTitle`
 * - `state=selected`    → `VListItem active color="primary"`
 * - `state=error`       → `class="text-error"` (same as the "remove" item in ItemActions)
 * - `state=disabled`    → `VListItem disabled` + trailing `tabler-lock`
 * - `state=nothing found` → `VListItem` without icon, muted title
 * - `state=loading`     → `VProgressCircular indeterminate` in the item
 * - context-menu-avatar → `VListItem` with `VAvatar` in `#prepend` + `title` / `subtitle`
 *
 * Not rendered: `state=hover` (cannot be pinned without custom CSS) — hover the items to see it.
 */
const meta = {
  title: 'New UI kit style/context-menu (VMenu)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const blockTitleClass = 'text-caption text-medium-emphasis mt-8 mb-2'

const slotTemplate = `
  <div :class="blockTitleClass">context-menu-slot</div>
  <v-card width="251" elevation="8">
    <v-list>
      <v-list-item v-for="n in 4" :key="n" link prepend-icon="tabler-info-circle">
        <v-list-item-title>Text</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-card>
`

const itemsTemplate = `
  <div :class="blockTitleClass">context-menu-item (default / selected / error / disabled / nothing found / loading)</div>
  <v-card width="283" elevation="8">
    <v-list>
      <v-list-item link prepend-icon="tabler-info-circle">
        <v-list-item-title>Text</v-list-item-title>
      </v-list-item>

      <v-list-item link active color="primary" prepend-icon="tabler-info-circle">
        <v-list-item-title>Text</v-list-item-title>
      </v-list-item>

      <v-list-item link class="text-error" prepend-icon="tabler-info-circle">
        <v-list-item-title>Text</v-list-item-title>
      </v-list-item>

      <v-list-item disabled prepend-icon="tabler-info-circle" append-icon="tabler-lock">
        <v-list-item-title>Text</v-list-item-title>
      </v-list-item>

      <v-list-item>
        <v-list-item-title class="text-medium-emphasis">Nothing found</v-list-item-title>
      </v-list-item>

      <v-list-item>
        <v-progress-circular indeterminate size="24" width="2" class="d-flex mx-auto" />
      </v-list-item>
    </v-list>
  </v-card>
`

const avatarTemplate = `
  <div :class="blockTitleClass">context-menu-avatar</div>
  <v-card width="337" elevation="8">
    <v-list>
      <v-list-item link title="name" subtitle="caption">
        <template #prepend>
          <v-avatar color="secondary" variant="tonal">S</v-avatar>
        </template>
      </v-list-item>
    </v-list>
  </v-card>
`

// The REAL BaseList row-actions menu, so the live block carries exactly the project styling.
// `StorybookHome` is the only route of the Storybook router, so it stands in for details / edit pages.
const liveMenuTemplate = `
  <div :class="blockTitleClass">ItemActions (BaseList, live)</div>
  <ItemActions
    :item="item"
    :config="config"
    create-page-name="StorybookHome"
    details-page-name="StorybookHome"
    :get-update-route="getUpdateRoute"
    can-update
    can-update-item
    can-remove-item
  />
`

const liveMenuProps = {
  item: { id: '1', isActive: true },
  config: { withDeactivation: true, createFromCopy: false },
  getUpdateRoute: () => ({ name: 'StorybookHome' }),
}

export const Light: Story = {
  name: 'context-menu / light',
  render: () => ({
    components: { ItemActions },
    setup: () => {
      useProjectLayout('light')

      return { blockTitleClass, ...liveMenuProps }
    },
    template: `
      <div>
        <div class="text-h5 mb-4">context-menu / light</div>
        ${slotTemplate}
        ${itemsTemplate}
        ${avatarTemplate}
        ${liveMenuTemplate}
      </div>
    `,
  }),
}

export const Dark: Story = {
  name: 'context-menu / dark',
  render: () => ({
    components: { ItemActions },
    setup: () => {
      useProjectLayout('dark')

      return { blockTitleClass, ...liveMenuProps }
    },
    template: `
      <div class="pa-6">
        <div class="text-h5 mb-4">context-menu / dark</div>
        ${slotTemplate}
      </div>
    `,
  }),
}
