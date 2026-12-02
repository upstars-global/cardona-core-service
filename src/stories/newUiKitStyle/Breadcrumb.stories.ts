import { useRouter } from 'vue-router'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import AppBreadcrumb from '../../layouts/components/AppBreadcrumb.vue'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → breadcrumbs (node 283:3169).
 *
 * Uses the real project component `src/layouts/components/AppBreadcrumb.vue`
 * (Vuetify `VBreadcrumbs` inside), fed by `route.meta.breadcrumb` exactly like in the
 * default layout. No custom styles are added — this page exists to compare how far
 * the out-of-the-box look is from the Figma design.
 *
 * Mapping of Figma variants (breadcrumb-item → one `VBreadcrumbs` item):
 * - `type=home`    → first item (`to: '/'`), rendered as the `tabler-home` icon
 * - `type=default` → link item (`RouterLink`)
 * - `type=slash`   → `#divider` slot (`tabler-chevron-right`)
 * - `type=active`  → last item with `active: true`
 *
 * Differences that come from the component itself and are NOT in the Figma frame:
 * the page title (`h4`) with a vertical divider before the breadcrumbs, and the UTC clock
 * on the right. Titles are i18n keys (`title.<key>`), so existing keys from `en.json` are used.
 */
const meta = {
  title: 'New UI kit style/breadcrumb (VBreadcrumbs)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const ROUTE_NAME = 'StorybookBreadcrumb'

/**
 * AppBreadcrumb reads `$route.meta`, so register a memory-router route carrying the
 * breadcrumb meta and navigate to it. Items = home > link > link > active (as in Figma).
 */
const useBreadcrumbRoute = () => {
  const router = useRouter()

  if (router.hasRoute(ROUTE_NAME))
    router.removeRoute(ROUTE_NAME)

  router.addRoute({
    name: ROUTE_NAME,
    path: '/storybook-breadcrumb',
    component: { template: '<div />' },
    meta: {
      title: 'storybook',
      breadcrumb: [
        { title: 'localization', to: '/' },
        { title: 'constructor', to: '/' },
        { title: 'seo', active: true },
      ],
    },
  })
  router.push({ name: ROUTE_NAME })
}

export const Light: Story = {
  name: 'breadcrumb / light',
  render: () => ({
    components: { AppBreadcrumb },
    setup: () => {
      useProjectLayout('light')
      useBreadcrumbRoute()
    },
    template: `
      <div>
        <div class="text-h5 mb-4">breadcrumb / light</div>
        <div class="text-caption text-medium-emphasis mb-2">breadcrumb-slot</div>
        <AppBreadcrumb />
      </div>
    `,
  }),
}

export const Dark: Story = {
  name: 'breadcrumb / dark',
  render: () => ({
    components: { AppBreadcrumb },
    setup: () => {
      useProjectLayout('dark')
      useBreadcrumbRoute()
    },
    template: `
      <div class="pa-6">
        <div class="text-h5 mb-4">breadcrumb / dark</div>
        <div class="text-caption text-medium-emphasis mb-2">breadcrumb-slot</div>
        <AppBreadcrumb />
      </div>
    `,
  }),
}
