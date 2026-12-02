import { ref } from 'vue'
import type { Router } from 'vue-router'
import { IconsList } from '../../@model/enums/icons'
import type { VerticalNavItems } from '@layouts/types'

/**
 * The menu Storybook feeds to the REAL `layouts/default.vue`.
 *
 * `.storybook/main.ts` resolves `@/navigation/vertical/apps-and-pages` to this file (a Vite plugin), so `default.vue` (which imports
 * `useAppsAndPages` from there) renders this menu instead of the core's four flat links. Only the DATA is replaced: the
 * layout, `SideBar.vue` and every style stay the project's. A panel supplies its own menu the same way, with headings,
 * groups and nested items, which the core menu has none of.
 */
const icon = (name: IconsList) => ({ icon: name })

export const storybookNavItems: VerticalNavItems = [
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

/** Same signature as `navigation/vertical/apps-and-pages/useAppsAndPages.ts`. */
export function useAppsAndPages() {
  return { appsAndPages: ref(storybookNavItems) }
}

/** Names of every route a nav link points to (the nested `StorybookPayouts` is registered separately). */
const collectRouteNames = (list: VerticalNavItems): string[] =>
  list.flatMap(item => {
    if ('children' in item)
      return collectRouteNames(item.children)

    return 'to' in item && typeof item.to === 'string' ? [item.to] : []
  })

/**
 * Registers the routes the menu links to, with `StorybookPlayers` > `StorybookPayouts` nested so the parent link, the
 * group and the child are all active when `StorybookPayouts` is the current route. Returns a function that removes them.
 */
export const registerStorybookRoutes = (router: Router) => {
  const page = { template: '<div />' }
  const nested = ['StorybookPlayers', 'StorybookPayouts']

  const removers = [
    router.addRoute({
      name: 'StorybookPlayers',
      path: '/storybook-players',
      component: page,
      children: [{ name: 'StorybookPayouts', path: 'payouts', component: page }],
    }),
    ...collectRouteNames(storybookNavItems)
      .filter(name => !nested.includes(name))
      .map(name => router.addRoute({ name, path: `/${name}`, component: page })),
  ]

  return () => removers.forEach(remove => remove())
}
