import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseSectionLoading from '../../components/templates/BaseSection/BaseSectionLoading.vue'
import NotificationExportEmptyCard from '../../components/NotificationExport/list/EmptyCard.vue'
import ProductsSelect from '../../layouts/default/components/ProductSelect.vue'
import { IconsList } from '../../@model/enums/icons'
import { useProjectLayout } from './_projectLayout'
import { useSeededUser } from './_seedUser'

// The app loads this stylesheet through `@layouts/styles/index.scss`; Storybook does not. Without it `.ps` has no
// `overflow: hidden !important` and no rails / thumbs.
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.min.css'

/**
 * Figma: Design System B2B → other (node 205:2668): profile, divider, label, scroll, avatar, empty-message, loader-main,
 * timeline, logo — one page with every part, light and dark.
 *
 * None of these is a project component of its own, so each one is built from what the project really uses for it (the file is
 * named next to each block). Styling comes only from Vuetify defaults, `plugins/vuetify/defaults.ts`, `assets/styles`
 * and `@core/scss` (scoped styles of the real components apply as they are). No custom styles are added except layout
 * scaffolding (`d-flex`, margins, fixed sizes of the specimens).
 *
 * Mapping of Figma → where the project does it:
 * - `profile`          → default avatar: `VAvatar color="primary" variant="tonal"` + `VIcon tabler-user` (`layouts/components/UserProfile.vue`)
 * - `avatar filled=no` → letter avatar: `VAvatar` + the initial (`layouts/default/components/CustomMenu.vue`: `color="success"`, `text-h5`)
 * - `avatar filled=yes` → `VAvatar` + `VImg` (the same `CustomMenu.vue` / `UserProfile.vue` with `picture` / `avatar`)
 * - `divider horizont` → `VDivider` (`CustomMenu.vue` action menu, `layouts/components/*`); `vertical` → `VDivider vertical`
 *   (`layouts/components/AppBreadcrumb.vue`, `BaseList/_components/ListPagination.vue`)
 * - `label`            → the page / block title: `h4.text-h4` (`AppBreadcrumb.vue`, `GroupFragmentSettings.vue`) with a `VIcon` and a
 *   tonal `VChip label` as the badge (`ViewGenerator/_components/BadgesView.vue` uses the same chip). The project has no label component
 * - `scroll`           → `PerfectScrollbar` from `vue3-perfect-scrollbar` (`CountriesSelect.vue`, `UploadImage/GridView.vue`,
 *   `ViewGenerator/_components/BadgesView.vue`, the layouts); rails / thumb are styled by `@core/scss/base/libs/_perfect-scrollbar.scss`
 * - `empty-message`    → the REAL `components/NotificationExport/list/EmptyCard.vue` (icon + `text-color-placeholder-disabled` text) and the
 *   `BaseList` empty state (`#empty` slot of `CTable`: `d-flex flex-column ... text-color-mute empty-state-wrapper`, text only)
 * - `loader-main no text` → `VProgressCircular indeterminate color="primary"`; the REAL `BaseSection/BaseSectionLoading.vue` (size 40,
 *   absolute overlay in the surface color). `with text` → `FilesUpload.vue`: the spinner + `p.text-body-1` with `common.loading`
 * - `timeline`         → `VTimeline` / `VTimelineItem` (project defaults: `lineThickness: 1`; `@core` `.v-timeline-divider__dot`
 *   overrides). No page uses it yet, so the props below (`line-color`, `dot-color`, `size`) are the minimum to look like Figma
 * - `logo`             → the badge of the REAL `layouts/default/components/ProductSelect.vue` (collapsed: first letter on `bg-info`,
 *   32px, radius from `rounded`) and the project logo circle of `ProjectSelect.vue` (`iconPath` image or the first letter on primary)
 *
 * Not rendered: a pinned scroll thumb (`.ps__rail-*` appear on hover / while scrolling only — hover the lists), the Figma `marbella`
 * logo (`ProductSelect` shows one color for every product) and `logo-png` (the project uses `iconPath` images only inside
 * `ProjectSelect`), the empty-message button and 48px icon (the project's empty states have neither).
 *
 * Differences worth looking at when comparing with Figma: `VAvatar` is 48px by default (Figma 40px, set here) and the default
 * profile avatar is a primary tonal circle, not a grey one; the divider uses the `border` color; the label is `text-h4` with the
 * project font weight; the empty states are text-only; the loader is a 40px / default-size spinner, not 48px; the timeline dot
 * size comes from `$timeline-dot-size: 34px` unless `size` is given.
 */
const meta = {
  title: 'New UI kit style/other (avatar, divider, label, scroll, empty, loader, timeline, logo)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

// A tiny inline picture so that `VImg` has something to show without a network request.
const picture = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
  + '<stop offset="0" stop-color="#e8a49c"/><stop offset="1" stop-color="#5d3f6a"/></linearGradient></defs>'
  + '<rect width="80" height="80" fill="url(#g)"/><circle cx="40" cy="32" r="14" fill="#f3d1c8"/>'
  + '<path d="M12 80c2-22 14-30 28-30s26 8 28 30z" fill="#2f5d4e"/></svg>',
)}`

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)
  useSeededUser('neocore')

  return {
    picture,
    infoIcon: IconsList.InfoIcon,
    userIcon: IconsList.UserIcon,
    rows: Array.from({ length: 12 }, (_, i) => `Row ${i + 1}`),
  }
}

const captionClass = 'text-caption text-medium-emphasis mb-2'
const blockClass = 'me-12 mb-8'

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-6">${title}</div>

    <div class="d-flex flex-wrap align-start">
      <div class="${blockClass}">
        <div class="${captionClass}">profile (UserProfile.vue)</div>
        <v-avatar color="primary" variant="tonal" size="40">
          <v-icon :icon="userIcon" />
        </v-avatar>
      </div>

      <div class="${blockClass}">
        <div class="${captionClass}">avatar filled=no / yes (CustomMenu.vue)</div>
        <div class="d-flex align-center">
          <v-avatar color="secondary" variant="tonal" size="40" class="me-4">
            <span class="text-body-1">S</span>
          </v-avatar>
          <v-avatar size="40">
            <v-img :src="picture" cover />
          </v-avatar>
        </div>
      </div>

      <div class="${blockClass}">
        <div class="${captionClass}">divider horizont / vertical (VDivider)</div>
        <div class="d-flex align-center">
          <div style="width: 54px" class="me-6"><v-divider /></div>
          <div class="d-flex" style="height: 31px"><v-divider vertical /></div>
        </div>
      </div>

      <div class="${blockClass}">
        <div class="${captionClass}">label (h4.text-h4 + VIcon + VChip)</div>
        <div class="d-flex align-center">
          <v-icon :icon="infoIcon" class="me-3" />
          <h4 class="text-h4 mb-0">label</h4>
          <v-chip variant="tonal" color="primary" size="small" label class="ms-3">Badge</v-chip>
        </div>
      </div>
    </div>

    <div class="d-flex flex-wrap align-start">
      <div class="${blockClass}">
        <div class="${captionClass}">scroll type=vertical (PerfectScrollbar, hover / scroll to see the thumb)</div>
        <perfect-scrollbar style="height: 89px; width: 140px" :options="{ wheelPropagation: false }">
          <div v-for="row in rows" :key="row" class="text-body-1">{{ row }}</div>
        </perfect-scrollbar>
      </div>

      <div class="${blockClass}">
        <div class="${captionClass}">scroll type=horizont</div>
        <perfect-scrollbar style="width: 140px; height: 40px" :options="{ wheelPropagation: false, suppressScrollY: true }">
          <div class="text-body-1" style="white-space: nowrap; width: 420px">Row 1 &nbsp; Row 2 &nbsp; Row 3 &nbsp; Row 4 &nbsp; Row 5 &nbsp; Row 6</div>
        </perfect-scrollbar>
      </div>

      <div class="${blockClass}">
        <div class="${captionClass}">timeline (VTimeline)</div>
        <v-timeline side="end" line-color="primary" truncate-line="both">
          <v-timeline-item dot-color="primary" size="x-small" />
          <v-timeline-item dot-color="primary" size="x-small" />
        </v-timeline>
      </div>

      <div class="${blockClass}">
        <div class="${captionClass}">logo (ProductSelect.vue badge, collapsed)</div>
        <div style="width: 32px">
          <products-select is-collapsed-menu />
        </div>
      </div>
    </div>

    <div class="d-flex flex-wrap align-start">
      <div class="${blockClass}">
        <div class="${captionClass}">loader-main with text=no / yes (VProgressCircular)</div>
        <div class="d-flex align-start">
          <v-progress-circular indeterminate color="primary" size="40" class="me-8" />
          <div class="d-flex flex-column justify-center align-center">
            <v-progress-circular indeterminate color="primary" size="40" class="mb-1" />
            <p class="text-body-1 mb-0">{{ $t('common.loading') }}</p>
          </div>
        </div>
      </div>

      <div class="${blockClass}">
        <div class="${captionClass}">loader (BaseSectionLoading overlay)</div>
        <div style="width: 160px; height: 90px">
          <base-section-loading loading>
            <div style="height: 90px" />
          </base-section-loading>
        </div>
      </div>
    </div>

    <div class="d-flex flex-wrap align-start">
      <div class="${blockClass}">
        <div class="${captionClass}">empty-message (NotificationExport EmptyCard)</div>
        <div style="width: 240px">
          <notification-export-empty-card />
        </div>
      </div>

      <div class="${blockClass}">
        <div class="${captionClass}">empty-message (BaseList empty state)</div>
        <div class="d-flex flex-column justify-center align-center p-2 text-color-mute empty-state-wrapper" style="width: 240px">
          <span>No data found</span>
        </div>
      </div>
    </div>
  </div>
`

const components = {
  BaseSectionLoading,
  NotificationExportEmptyCard,
  PerfectScrollbar,
  ProductsSelect,
}

export const Light: Story = {
  name: 'other / light',
  render: () => ({
    components,
    setup: makeSetup('light'),
    template: template('other / light'),
  }),
}

export const Dark: Story = {
  name: 'other / dark',
  render: () => ({
    components,
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('other / dark')}</div>`,
  }),
}
