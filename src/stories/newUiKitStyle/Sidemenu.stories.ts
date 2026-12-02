import { onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { IconsList } from '../../@model/enums/icons'
import { ProjectInfo } from '../../@model/project'
import { UserInfo } from '../../@model/users'
import { useUserStore } from '../../stores/user'
import SidemenuFrame from './_SidemenuFrame.vue'
import { useProjectLayout } from './_projectLayout'
import type { VerticalNavItems } from '@layouts/types'

/**
 * Figma: Design System B2B → sidemenu (node 400:1930): `sidemenu-item / full` and `sidemenu-item / collapsed`
 * (type = menu / submenu / separator, state = default / selected / parent) inside `sidemenu-slot`, light and dark.
 *
 * Built from the REAL `layouts/default/components/SideBar.vue` (a `VList` with `VListGroup` / `VListItem` /
 * `VListSubheader`) inside the same surrounding as in `layouts/default.vue`: `VLayout.custom-layout` >
 * `VNavigationDrawer` (`permanent`, `width="252"`, `rail` + `rail-width="64"` when collapsed, `.bg-sidebar`) with the real
 * `ProductSelect`, `ProjectSelect`, the toggle icon, `PerfectScrollbar` > `.sidebar-nav` > `SideBar` and the bottom
 * `CustomMenu`. See `_SidemenuFrame.vue`.
 *
 * Styles that apply to it (nothing is added in the story):
 * - `SideBar.vue` scoped: `.nav-heading`, `.child-list-item` (42px inline start padding)
 * - `layouts/default.vue` scoped (`.bg-sidebar`, `.sidebar-nav`, `.custom-layout :deep(...)`: white title / icon, the
 *   6% white active overlay, the rail transition and the rail rules that hide titles / arrows / children and turn the
 *   heading into a short line) — they are scoped to that file, so `_SidemenuFrame.vue` carries a copy
 * - theme tokens `sidebar` (#252833) and `on-sidebar` (#fff), the same in light and dark
 * - `assets/styles/layouts/default/components/v-list.scss` (`body[data-layout="default"]`) and
 *   `layouts/default/index.scss` (`.v-navigation-drawer { position: fixed !important }`, hence the `transform` boxes)
 * - `@core/scss/template/_components.scss` / `@core/scss/base/libs/vuetify/_overrides.scss` (`.v-list-item` radius, hover /
 *   active overlay, icon sizes, active color), the Vuetify defaults for `VList` (`density: comfortable`, overridden by `compact`)
 *
 * Not related to this component (so not applied): `assets/styles/layouts/default/components/sidebar/*` and
 * `VerticalNav.vue` style the legacy `.layout-vertical-nav` / `.nav-link` / `.nav-group` markup, which the default layout does not render.
 *
 * Mapping of Figma → project:
 * - `type=menu, state=default`  → a `VListItem` link / a closed `VListGroup` activator with the chevron (`ChevronRightIcon`)
 * - `type=menu, state=selected` → a `VListItem` whose route matches (`:active`)
 * - `type=menu, state=parent`   → a `VListGroup` activator with an active child (`:active`, open, `ChevronDownIcon`)
 * - `type=submenu`              → the group's `VListItem` children (`.child-list-item`); the selected one is `:active`
 * - `type=separator`            → `VListSubheader.nav-heading` (an item with `heading`)
 * - `type=product`              → `ProductSelect.vue` (the short badge + name + `VueSelect`; two products, so it is a select)
 * - `type=project`              → `ProjectSelect.vue` (`VueSelect` with the project logo / first letter)
 * - `type=open-menu`            → the `sidebar-menu-mode` toggle icon of `default.vue` (`CircleDotIcon` pinned, `CircleIcon` unpinned)
 * - `sidemenu-item / collapsed` → the rail drawer with `is-collapsed`; the same rail while the pointer is over it is the
 *   "collapsed + hovered" frame (`is-hovering`, 252px, expanded content)
 * - bottom user block                 → `CustomMenu.vue` (avatar + name); the menu is shown open in the first frame
 * - "Back" button (`isMenuTypeMain=false`) → the last frame (the admin menu has no project select)
 *
 * The menu has more sections than fit in the drawer, so the `PerfectScrollbar` area scrolls (full and rail).
 *
 * The user store is seeded (two products, three projects, the user "John Doe") and restored on unmount. To get "selected",
 * "parent" and "submenu selected" on one page the story also registers a few routes and opens a nested one
 * (`StorybookPlayers` > `StorybookPayouts`), so the link of the parent record and the child are both active; the routes are
 * removed and the router goes back to `/` on unmount.
 *
 * Not rendered: a pinned `hover` state. The hover look comes from `:hover` (`.v-list-item:hover > .v-list-item__overlay`
 * in the `@core` overrides) and cannot be forced without custom CSS — hover over any item in the story to see it.
 * The badge is not rendered either: `SideBar.vue` never reads `badgeContent` (the Figma `badge` has no project counterpart).
 * Do not pick another product / project in the selects: like in the app that reloads the page / changes the route.
 *
 * Differences worth looking at when comparing with Figma: the drawer is 252px wide and the rail 64px (Figma 236 / 48 inner),
 * the selected item is the primary color from `.v-list-item--active` while the group header shows only a 6% white overlay,
 * the heading is 12px with `on-sidebar` at 45% and in the rail it is a short line, the product badge is `bg-info`
 * (Figma: the logo color) and the first letter is used instead of a logo.
 */
const meta = {
  title: 'New UI kit style/sidemenu (SideBar layouts/default)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const icon = (name: IconsList) => ({ icon: name })

const items: VerticalNavItems = [
  { heading: 'Main' },
  { title: 'Dashboard', to: 'StorybookDashboard', icon: icon(IconsList.HomeIcon) },
  { title: 'Players', to: 'StorybookPlayers', icon: icon(IconsList.UsersIcon) },
  {
    title: 'Finance',
    icon: icon(IconsList.CreditCardIcon),
    children: [
      { title: 'Payments', to: 'StorybookPayments' },
      { title: 'Payouts', to: 'StorybookPayouts' },
      { title: 'Transactions', to: 'StorybookTransactions' },
    ],
  },
  { title: 'Bonuses', to: 'StorybookBonuses', icon: icon(IconsList.GiftIcon) },
  { title: 'Tournaments', to: 'StorybookTournaments', icon: icon(IconsList.TrophyIcon) },
  { heading: 'Content' },
  {
    title: 'Games',
    icon: icon(IconsList.ListIcon),
    children: [
      { title: 'Providers', to: 'StorybookProviders' },
      { title: 'Categories', to: 'StorybookCategories' },
    ],
  },
  { title: 'Localization', to: 'StorybookLocalization', icon: icon(IconsList.GlobeIcon) },
  { title: 'Notifications', to: 'StorybookNotifications', icon: icon(IconsList.BellIcon) },
  { heading: 'Reports' },
  { title: 'Revenue', to: 'StorybookRevenue', icon: icon(IconsList.ReportIcon) },
  { title: 'Calendar', to: 'StorybookCalendar', icon: icon(IconsList.CalendarIcon) },
  { heading: 'Administration' },
  { title: 'Security', to: 'StorybookSecurity', icon: icon(IconsList.ShieldCheckIcon) },
  {
    title: 'Settings',
    icon: icon(IconsList.SettingsIcon),
    children: [
      { title: 'Roles', to: 'StorybookRoles' },
      { title: 'Profile', to: 'StorybookProfile' },
    ],
  },
]

/** Names of every route a nav link points to (the nested `StorybookPayouts` is registered separately). */
const collectRouteNames = (list: VerticalNavItems): string[] =>
  list.flatMap(item => {
    if ('children' in item)
      return collectRouteNames(item.children)

    return 'to' in item && typeof item.to === 'string' ? [item.to] : []
  })

const products = [
  { id: 0, name: 'demo' },
  { id: 1, name: 'neocore' },
]

const projectInput = (id: number, publicName: string) => ({
  id,
  name: publicName.toLowerCase().replace(' ', '-'),
  publicName,
  alias: publicName.toLowerCase().replace(' ', '-'),
  users: [],
  websiteUrl: '',
  productId: 0,
})

/** Seeds the shared user store for `ProductSelect` / `ProjectSelect` / `CustomMenu` and restores it on unmount. */
const useSeededUser = () => {
  const userStore = useUserStore()

  const previous = {
    userInfo: userStore.userInfo,
    selectedProduct: userStore.selectedProduct,
    selectedProject: userStore.selectedProject,
    priorityProject: userStore.priorityProject,
  }

  userStore.userInfo = new UserInfo({
    id: 1,
    userName: 'John Doe',
    projects: [
      new ProjectInfo(projectInput(1, 'Casino Royale')),
      new ProjectInfo(projectInput(2, 'Lucky Spin')),
      new ProjectInfo(projectInput(3, 'Bet Arena')),
    ],
    products,
  } as ConstructorParameters<typeof UserInfo>[0])
  userStore.selectedProduct = products[0]
  userStore.selectedProject = null
  userStore.priorityProject = null

  onBeforeUnmount(() => userStore.$patch(previous))
}

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)
  useSeededUser()

  const router = useRouter()
  const page = { template: '<div />' }

  const nested = ['StorybookPlayers', 'StorybookPayouts']

  const removers = [
    router.addRoute({
      name: 'StorybookPlayers',
      path: '/storybook-players',
      component: page,
      children: [{ name: 'StorybookPayouts', path: 'payouts', component: page }],
    }),
    ...collectRouteNames(items)
      .filter(name => !nested.includes(name))
      .map(name => router.addRoute({ name, path: `/${name}`, component: page })),
  ]

  onMounted(() => {
    router.push({ name: 'StorybookPayouts' })
  })

  onBeforeUnmount(() => {
    router.replace('/').finally(() => removers.forEach(remove => remove()))
  })

  return { items }
}

const captionClass = 'text-caption text-medium-emphasis mb-2'

const boxStyle = 'position: relative; height: 640px; overflow: hidden; transform: translateZ(0)'

const frame = (caption: string, width: number, props: string) => `
      <div>
        <div class="${captionClass}">${caption}</div>
        <div style="${boxStyle}; width: ${width}px">
          <SidemenuFrame :items="items" ${props} />
        </div>
      </div>`

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-6">${title}</div>

    <div class="d-flex flex-wrap" style="gap: 48px">${frame('sidemenu-slot / full (menu open)', 252, 'variant="full" is-menu-type-main menu-open')}${frame('sidemenu-slot / collapsed', 64, 'variant="collapsed" is-menu-type-main')}${frame('sidemenu-slot / collapsed + hovered', 252, 'variant="collapsed-hovered" is-menu-type-main')}${frame('sidemenu-slot / full (admin menu, Back button)', 252, 'variant="full"')}
    </div>
  </div>
`

export const Light: Story = {
  name: 'sidemenu / light',
  render: () => ({
    components: { SidemenuFrame },
    setup: makeSetup('light'),
    template: template('sidemenu / light'),
  }),
}

export const Dark: Story = {
  name: 'sidemenu / dark',
  render: () => ({
    components: { SidemenuFrame },
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('sidemenu / dark')}</div>`,
  }),
}
