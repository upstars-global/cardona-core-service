import { onMounted, ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SideBar from '../../components/templates/SideBar/index.vue'
import { ViewInfo, ViewType } from '../../@model/view'
import { SideBarCollapseItem } from '../../@model/templates/baseList'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → sidebar (node 744:2572): `sidebar-slot` (light / dark) and `sidebar-parts`
 * (`sidebar-row` with `type` = text / link / badge / chips).
 *
 * Built from the REAL `components/templates/SideBar/index.vue` (a temporary right-hand `VNavigationDrawer`) and the REAL
 * `ViewGenerator` rows it renders. No custom styles are added: the drawer look comes from Vuetify defaults,
 * `assets/styles/components/sidebar.scss` (`min-width: 30.75rem`, header color / weight) and the `@core` overrides.
 *
 * The drawer is `position: fixed` with a scrim, so each story wraps it in a box with `transform: translateZ(0)`
 * (only a layout trick: it makes the fixed drawer and its scrim relative to the box instead of the whole canvas). The default
 * layout styles the scrim as `100vw x 100dvh` and the drawer as `position: fixed !important`
 * (`assets/styles/layouts/default/index.scss`), so the box is `100dvh` high to let the scrim cover it fully, as in the app.
 * `SideBar` builds its rows only when the `item` prop CHANGES (non-immediate watch), so the item is set after mount.
 *
 * Mapping of Figma → project:
 * - `sidebar-slot / modal-header` (title + close) → the `#prepend` header of the drawer: `h5.text-h5` title (`entity-name="demo"`
 *   resolves the real i18n key `title.demo.sidebarTitle`, the `sidebar-title` slot overrides it) + `XIcon`
 * - `sidebar-slot / content` → the `ViewGenerator` rows made from the `sideBarModel` class
 * - `sidebar-slot / modal-footer` (buttons) → the default `sidebar-actions` slot: outlined small Edit / Remove buttons
 *   (`can-update`, `can-update-item`, `can-remove-item`); clicking them only emits `update` / `remove`
 * - `sidebar-row type=text`  → `ViewType.Text`
 * - `sidebar-row type=link`  → `ViewType.Link` (`{ title, modalId }`: primary colored text that opens a modal)
 * - `sidebar-row type=badge` → `ViewType.Badge` (`VChip` tonal)
 * - `sidebar-row type=chips` → `ViewType.BadgeCopy` (the secondary chip with a copy icon, as in Figma) and, as a list of
 *   several chips, `ViewType.Badges`
 *
 * Deliberate departure from the Figma template: the drawer is always open (`sidebar-active` is a constant `true`, so the X
 * and the scrim do not close it) and there is no standalone `sidebar-parts` block — the rows are shown only inside the drawer,
 * where the project renders them.
 *
 * Content is deliberately more realistic than the Figma placeholders ("title" / "value"): payout details grouped into
 * collapsible blocks (`sidebar-collapse-mode` + `SideBarCollapseItem`, which Figma does not show) with text, link, badge,
 * status, copy / short-copy chips, a list of chips, sum + currency, comment and date rows, and a custom `#sidebar-title`.
 *
 * Hover / pressed states of the close icon and buttons are not pinned (they would need custom CSS).
 *
 * Differences worth looking at when comparing with Figma: the project drawer is at least 492px wide (Figma: 400px), its header
 * has no bottom divider and the Edit / Remove buttons sit under the rows, not in a footer with a top divider; the Figma
 * footer has a left text button and right primary button, the project has neither.
 */
const meta = {
  title: 'New UI kit style/sidebar (SideBar)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const row = (type: ViewType, label: string, value: unknown) => new ViewInfo({ type, label, value })

/** Realistic payout details: grouped into collapsible blocks, every row type from the Figma `sidebar-row` is used. */
class StorybookSideBarModel {
  readonly general: SideBarCollapseItem
  readonly payment: SideBarCollapseItem
  readonly dates: SideBarCollapseItem

  constructor(_: object) {
    this.general = new SideBarCollapseItem({
      title: 'General',
      withBottomSeparator: true,
      views: {
        id: row(ViewType.BadgeShortCopy, 'ID', 'e6a0c1f4-7b2d-4c3a-9d58-3f1a2b6c7d90'),
        status: row(ViewType.Status, 'Status', { status: 'in_progress', variant: 'warning' }),
        verification: row(ViewType.Badge, 'Verification', 'Confirmed'),
        user: row(ViewType.Link, 'Player', { title: 'john.doe@example.com', modalId: 'storybook-modal' }),
        project: row(ViewType.Text, 'Project', 'Casino Royale'),
        tags: row(ViewType.Badges, 'Tags', [{ name: 'VIP' }, { name: 'High risk' }, { name: 'Manual review' }]),
      },
    })

    this.payment = new SideBarCollapseItem({
      title: 'Payment',
      withBottomSeparator: true,
      views: {
        amount: row(ViewType.SumAndCurrency, 'Amount', { amount: 1250.5, currency: 'EUR' }),
        method: row(ViewType.Text, 'Payment method', 'Bank card'),
        account: row(ViewType.BadgeCopy, 'Account', '4111 **** **** 1111'),
        comment: row(ViewType.Comment, 'Comment', 'Withdrawal requested after bonus wagering was completed'),
      },
    })

    this.dates = new SideBarCollapseItem({
      title: 'Dates',
      views: {
        createdAt: row(ViewType.Date, 'Created at', '2026-11-28T14:32:10Z'),
        updatedAt: row(ViewType.Date, 'Updated at', '2026-12-01T09:05:42Z'),
      },
    })
  }
}

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  const item = ref<object | undefined>(undefined)

  onMounted(() => {
    item.value = { id: 1 }
  })

  return { item, SideBarModel: StorybookSideBarModel }
}

const captionClass = 'text-caption text-medium-emphasis mb-2'

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-6">${title}</div>

    <div class="${captionClass}">sidebar-slot / sidebar-parts (real SideBar, always open)</div>
    <div style="position: relative; width: 640px; height: 100dvh; overflow: hidden; transform: translateZ(0)">
      <SideBar
        :sidebar-active="true"
        :item="item"
        :side-bar-model="SideBarModel"
        entity-name="demo"
        can-update
        can-update-item
        can-remove-item
        sidebar-collapse-mode
      >
        <template #sidebar-title>
          Payout details
        </template>
      </SideBar>
    </div>
  </div>
`

export const Light: Story = {
  name: 'sidebar / light',
  render: () => ({
    components: { SideBar },
    setup: makeSetup('light'),
    template: template('sidebar / light'),
  }),
}

export const Dark: Story = {
  name: 'sidebar / dark',
  render: () => ({
    components: { SideBar },
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('sidebar / dark')}</div>`,
  }),
}
