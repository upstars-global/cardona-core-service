import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DefaultLayout from '../../layouts/default.vue'
import { useLayoutConfigStore } from '../../@layouts/stores/config'
import { useProjectLayout } from './_projectLayout'
import { useSeededUser } from './_seedUser'
import { registerStorybookRoutes } from './_navigation'

/**
 * Figma: Design System B2B → sidemenu (node 400:1930): `sidemenu-item / full` and `sidemenu-item / collapsed`
 * (type = menu / submenu / separator, state = default / selected / parent) inside `sidemenu-slot`, light and dark.
 *
 * This is the REAL `layouts/default.vue` — the layout every panel renders (sidebar with `ProductSelect`, `ProjectSelect`,
 * the toggle icon, `PerfectScrollbar` > `SideBar.vue`, `CustomMenu`, plus the app bar and the content area). Nothing is copied
 * or re-implemented: its scoped styles, `SideBar.vue`, `assets/styles`, `@core/scss`, the `@layouts/styles` the panels load and
 * the theme come from the project, so a change in any of them shows up here as it does in the app.
 *
 * The menu DATA is the only thing replaced: `layouts/default.vue` imports `useAppsAndPages` from `@/navigation/vertical/apps-and-pages`,
 * and `.storybook/main.ts` resolves that module to `_navigation.ts` (a Vite plugin) (headings, groups, nested items, enough items to scroll), because
 * the core's own menu is four flat links and each panel brings its own. Layout, `SideBar.vue` and every style stay the project's.
 *
 * Mapping of Figma → project:
 * - `type=menu, state=default / selected` → a `VListItem` of `SideBar.vue` (the selected one is the active route)
 * - `type=menu, state=parent`             → a `VListGroup` activator with an active child (`StorybookPlayers` > `StorybookPayouts` are
 *   nested routes, so the link of the parent record, the `Finance` group and `Payouts` are all active)
 * - `type=submenu`                        → the group's `VListItem` children (`.child-list-item`)
 * - `type=separator`                      → `VListSubheader.nav-heading` (an item with `heading`)
 * - `type=product` / `type=project`      → `ProductSelect.vue` / `ProjectSelect.vue` (the project select needs the Neocore product)
 * - `type=open-menu`                      → the `sidebar-menu-mode` toggle icon (`CircleDotIcon` pinned, `CircleIcon` unpinned);
 *   it is the real toggle — click it to collapse / expand
 * - `sidemenu-item / collapsed`           → the rail (`isVerticalNavCollapsed`, `rail-width="64"`)
 * - "collapsed + hovered"                 → the rail after a real `mouseenter` (the story dispatches it), 252px over the content
 * - bottom user block                     → `CustomMenu.vue`
 *
 * State the layout reads: the seeded user store (two products, three projects, the user "John Doe"), `layoutConfig.isVerticalNavCollapsed`
 * (a cookie shared by every app on `localhost`, so it is restored on unmount) and the router (the routes the menu links to are
 * registered here and removed on unmount).
 *
 * The layout switches to a temporary drawer under 1280px (`isSmallScreen`); keep the preview wider than that. Every box is a
 * `transform` context because the project makes `.v-navigation-drawer` `position: fixed !important`.
 *
 * Not rendered: a pinned CSS `:hover` of a menu item (hover over one to see it).
 */
const meta = {
  title: 'New UI kit style/sidemenu (SideBar layouts/default)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

type Variant = 'full' | 'collapsed' | 'collapsed-hovered'

const makeSetup = (theme: 'light' | 'dark', variant: Variant) => () => {
  useProjectLayout(theme)
  useSeededUser('neocore')

  const router = useRouter()
  const layoutConfig = useLayoutConfigStore()
  const root = ref<HTMLElement | null>(null)

  const previousCollapsed = layoutConfig.isVerticalNavCollapsed

  layoutConfig.isVerticalNavCollapsed = variant !== 'full'

  const removeRoutes = registerStorybookRoutes(router)

  onMounted(async () => {
    await router.push({ name: 'StorybookPayouts' })
    await nextTick()

    // `default.vue` listens to a real `mouseenter` on the drawer; a pinned hover is the same event.
    if (variant === 'collapsed-hovered')
      root.value?.querySelector('.v-navigation-drawer')?.dispatchEvent(new MouseEvent('mouseenter'))
  })

  onBeforeUnmount(() => {
    layoutConfig.isVerticalNavCollapsed = previousCollapsed
    router.replace('/').finally(removeRoutes)
  })

  return { root }
}

const captionClass = 'text-caption text-medium-emphasis mb-2'

const boxStyle = 'position: relative; width: 1280px; height: 640px; overflow: hidden; transform: translateZ(0)'

const template = (title: string, caption: string) => `
  <div>
    <div class="text-h5 mb-6">${title}</div>
    <div class="${captionClass}">${caption}</div>
    <div ref="root" style="${boxStyle}">
      <DefaultLayout />
    </div>
  </div>
`

const story = (name: string, theme: 'light' | 'dark', variant: Variant, caption: string): Story => ({
  name,
  render: () => ({
    components: { DefaultLayout },
    setup: makeSetup(theme, variant),
    template: theme === 'dark' ? `<div class="pa-6">${template(name, caption)}</div>` : template(name, caption),
  }),
})

export const Light = story('sidemenu / light', 'light', 'full', 'sidemenu-slot / full (layouts/default.vue)')
export const Dark = story('sidemenu / dark', 'dark', 'full', 'sidemenu-slot / full (layouts/default.vue)')
export const CollapsedLight = story('sidemenu / collapsed / light', 'light', 'collapsed', 'sidemenu-slot / collapsed (rail)')
export const CollapsedDark = story('sidemenu / collapsed / dark', 'dark', 'collapsed', 'sidemenu-slot / collapsed (rail)')
export const CollapsedHoveredLight = story('sidemenu / collapsed + hovered / light', 'light', 'collapsed-hovered', 'sidemenu-slot / collapsed + hovered')
export const CollapsedHoveredDark = story('sidemenu / collapsed + hovered / dark', 'dark', 'collapsed-hovered', 'sidemenu-slot / collapsed + hovered')
