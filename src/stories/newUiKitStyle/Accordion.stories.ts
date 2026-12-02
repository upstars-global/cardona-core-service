import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

/**
 * Figma: Design System B2B → accordion (node 264:494).
 *
 * Built ONLY from default Vuetify `VExpansionPanels` + project defaults
 * (`src/plugins/vuetify/defaults.ts`, `@core/scss/template/_components.scss`).
 * No custom styles are added on purpose — this page exists to compare how far the
 * out-of-the-box look is from the Figma design.
 *
 * Mapping of Figma components:
 * - accordion-card-item / accordion-card-slot       → default `VExpansionPanels` (separate panels)
 * - accordion-grouped-item / accordion-grouped-slot → `VExpansionPanels variant="accordion"` (joined panels)
 * - `type=default`          → closed panel
 * - `type=opened-text`      → open panel with text
 * - `type=opened-free area` → open panel with an empty placeholder (22px) instead of text
 */
const meta = {
  title: 'New UI kit style/accordion (VExpansionPanels)',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const sectionTitleClass = 'text-h5 mb-4'
const blockTitleClass = 'text-caption text-medium-emphasis mt-8 mb-2'

const cardItemTemplate = `
  <div :class="blockTitleClass">accordion-card-item</div>
  <v-expansion-panels v-model="cardItem" multiple style="max-width: 600px">
    <v-expansion-panel v-for="item in cardItems" :key="item.type" :value="item.type">
      <v-expansion-panel-title expand-icon="tabler-chevron-down" collapse-icon="tabler-chevron-up">
        <v-icon icon="tabler-info-circle" class="me-2" />
        Title
      </v-expansion-panel-title>
      <v-expansion-panel-text>
        <template v-if="item.type === 'opened-text'">text</template>
        <div v-else style="min-height: 22px" />
      </v-expansion-panel-text>
    </v-expansion-panel>
  </v-expansion-panels>
`

const cardSlotTemplate = `
  <div :class="blockTitleClass">accordion-card-slot</div>
  <v-expansion-panels v-model="cardSlot" multiple style="max-width: 600px">
    <v-expansion-panel v-for="n in 3" :key="n" :value="n">
      <v-expansion-panel-title expand-icon="tabler-chevron-down" collapse-icon="tabler-chevron-up">
        <v-icon icon="tabler-info-circle" class="me-2" />
        Title
      </v-expansion-panel-title>
      <v-expansion-panel-text>text</v-expansion-panel-text>
    </v-expansion-panel>
  </v-expansion-panels>
`

const groupedItemTemplate = `
  <div :class="blockTitleClass">accordion-grouped-item</div>
  <v-expansion-panels v-model="groupedItem" variant="accordion" multiple style="max-width: 600px">
    <v-expansion-panel v-for="item in cardItems" :key="item.type" :value="item.type">
      <v-expansion-panel-title expand-icon="tabler-plus" collapse-icon="tabler-minus">
        <v-icon icon="tabler-star" class="me-2" />
        Title
      </v-expansion-panel-title>
      <v-expansion-panel-text>
        <template v-if="item.type === 'opened-text'">Text</template>
        <div v-else style="min-height: 22px" />
      </v-expansion-panel-text>
    </v-expansion-panel>
  </v-expansion-panels>
`

const groupedSlotTemplate = `
  <div :class="blockTitleClass">accordion-grouped-slot</div>
  <v-expansion-panels v-model="groupedSlot" variant="accordion" multiple style="max-width: 600px">
    <v-expansion-panel v-for="n in 4" :key="n" :value="n">
      <v-expansion-panel-title expand-icon="tabler-plus" collapse-icon="tabler-minus">
        <v-icon icon="tabler-star" class="me-2" />
        Title
      </v-expansion-panel-title>
      <v-expansion-panel-text>Text</v-expansion-panel-text>
    </v-expansion-panel>
  </v-expansion-panels>
`

const setup = () => ({
  sectionTitleClass,
  blockTitleClass,

  // `type=default` is closed, the other two types are open.
  cardItems: [{ type: 'default' }, { type: 'opened-text' }, { type: 'opened-free-area' }],
  cardItem: ref(['opened-text', 'opened-free-area']),
  cardSlot: ref<number[]>([]),
  groupedItem: ref(['opened-text', 'opened-free-area']),

  // Figma shows the 2nd item of the slot opened.
  groupedSlot: ref([2]),
})

export const Light: Story = {
  name: 'accordion / light',
  render: () => ({
    setup,
    template: `
      <div>
        <div :class="sectionTitleClass">accordion / light</div>
        ${cardItemTemplate}
        ${cardSlotTemplate}
        ${groupedItemTemplate}
        ${groupedSlotTemplate}
      </div>
    `,
  }),
}

export const Dark: Story = {
  name: 'accordion / dark',
  render: () => ({
    setup,
    template: `
      <v-theme-provider theme="dark" with-background class="pa-6">
        <div :class="sectionTitleClass">accordion / dark</div>
        ${cardSlotTemplate}
        ${groupedSlotTemplate}
      </v-theme-provider>
    `,
  }),
}
