import type { Meta, StoryObj } from '@storybook/vue3-vite'

/**
 * Figma: Design System B2B → context-menu (node 202:2346).
 *
 * This is the analogue of the BaseList row-actions menu —
 * `src/components/templates/BaseList/_components/fields/ItemActions.vue`
 * (activator `VBtn` with `tabler-dots-vertical` → `VMenu` → `VList` → `VListItem prepend-icon`
 * + `VListItemTitle`).
 *
 * Built ONLY from default Vuetify `VMenu` / `VList` / `VListItem` / `VListItemTitle` + project
 * defaults. No custom styles are added on purpose — this page exists to compare how far the
 * out-of-the-box look is from the Figma design.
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
  tags: ['autodocs'],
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

// Live menu with the same activator / list structure as ItemActions.vue.
const liveMenuTemplate = `
  <div :class="blockTitleClass">VMenu (live, analogue of BaseList ItemActions)</div>
  <v-menu>
    <template #activator="{ props }">
      <v-btn v-bind="props" icon color="secondary" variant="text" size="small">
        <v-icon icon="tabler-dots-vertical" color="grey-600" />
      </v-btn>
    </template>
    <v-list>
      <v-list-item link prepend-icon="tabler-eye">
        <v-list-item-title>Details</v-list-item-title>
      </v-list-item>
      <v-list-item link prepend-icon="tabler-edit">
        <v-list-item-title>Edit</v-list-item-title>
      </v-list-item>
      <v-list-item link class="text-error">
        <template #prepend>
          <v-icon icon="tabler-trash" />
        </template>
        <v-list-item-title class="text-error">Remove</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
`

export const Light: Story = {
  name: 'context-menu / light',
  render: () => ({
    setup: () => ({ blockTitleClass }),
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
    setup: () => ({ blockTitleClass }),
    template: `
      <v-theme-provider theme="dark" with-background class="pa-6">
        <div class="text-h5 mb-4">context-menu / dark</div>
        ${slotTemplate}
      </v-theme-provider>
    `,
  }),
}
