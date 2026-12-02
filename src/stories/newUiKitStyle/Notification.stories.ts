import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ToastificationContent from '../../components/templates/toast/ToastificationContent.vue'
import useToastService from '../../helpers/toasts'
import { IconsList } from '../../@model/enums/icons'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → notification (node 276:2256): `notification` and `notification-colored`.
 *
 * Built from the REAL `components/templates/toast/ToastificationContent.vue`. In the app it is always rendered
 * inside a `vue-toastification` toast (`helpers/toasts.ts` → `toast({ component: ToastificationContent, props })`),
 * and the toast frame (white background, 1rem padding, radius, shadow, text color per type) comes from
 * `assets/styles/components/toastification.scss`. A live toast is fixed to the corner and disappears after 3s, so the
 * static blocks below render the same markup `vue-toastification` produces
 * (`.Vue-Toastification__toast.Vue-Toastification__toast--default` > `.Vue-Toastification__toast-component-body`;
 * the helpers pass the variant as a PROP, so the frame type is always `default` and the color comes from the component)
 * around the real component. No custom styles are added.
 *
 * Mapping of Figma variants (`notification`):
 * - `type=Error`   → `variant: 'error'`   + `IconsList.AlertTriangleIcon` (what `toastError` passes)
 * - `type=Success` → `variant: 'success'` + `IconsList.CheckCircleIcon`   (what `toastSuccess` passes)
 * - `type=Warning` / `type=Info` → the component accepts any `variant`, but NO helper produces them (`toastSuccess` and
 *   `toastError` are the only ones; `toastBase` is the generic escape hatch). They are rendered with `variant:
 *   'warning' | 'info'` to show what the component would look like; the icons are chosen here, not by the project
 * - `title` / `caption` → the `title` / `text` props
 *
 * The "Live" block calls the real helpers (`useToastService`), so the real toast container shows them in the corner.
 *
 * Not rendered: `notification-colored` (tinted background + outlined icon). It is marked "HOLD ON" in the Figma
 * file and there is no such variant in the project. The close button is always visible in the project (`hideClose`
 * hides it); a hover state cannot be pinned without custom CSS.
 *
 * Differences worth looking at when comparing with Figma: the toast frame is `.Vue-Toastification__toast--default`, which
 * the default layout paints with the surface color and a medium-emphasis text color
 * (`assets/styles/layouts/default/components/toasts.scss`, `!important`); the colored title / avatar come from the
 * component's own `text-<variant>` class, while the caption keeps the frame color; the avatar is a filled circle
 * (`currentColor`) with the icon in the surface color; the icon is not outlined and the caption is `text-body-1`.
 */
const meta = {
  title: 'New UI kit style/notification (ToastificationContent)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const variants = [
  { type: 'error', label: 'type=Error', icon: IconsList.AlertTriangleIcon },
  { type: 'warning', label: 'type=Warning (no helper)', icon: IconsList.AlertTriangleIcon },
  { type: 'info', label: 'type=Info (no helper)', icon: IconsList.InfoIcon },
  { type: 'success', label: 'type=Success', icon: IconsList.CheckCircleIcon },
]

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  const { toastSuccess, toastError } = useToastService()

  return {
    variants,
    onSuccess: () => toastSuccess('default', { defaultDescription: 'caption' }),
    onError: () => toastError('default'),
    onErrorList: () => toastError([{ localizationKey: 'loadFile' }, { localizationKey: 'axiosError' }]),
  }
}

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-6">${title}</div>

    <div class="text-caption text-medium-emphasis mb-2">notification (ToastificationContent inside the vue-toastification frame)</div>
    <div style="width: 360px">
      <div v-for="item in variants" :key="item.type" class="mb-4">
        <div class="text-caption text-medium-emphasis mb-1">{{ item.label }}</div>
        <div class="Vue-Toastification__toast Vue-Toastification__toast--default">
          <div role="alert" class="Vue-Toastification__toast-component-body">
            <ToastificationContent :variant="item.type" :icon="item.icon" title="title" text="caption" />
          </div>
        </div>
      </div>
    </div>

    <div class="text-caption text-medium-emphasis mt-6 mb-1">error with a list of messages (toastError with several items)</div>
    <div style="width: 360px">
      <div class="Vue-Toastification__toast Vue-Toastification__toast--default">
        <div role="alert" class="Vue-Toastification__toast-component-body">
          <ToastificationContent
            variant="error"
            icon="${IconsList.AlertTriangleIcon}"
            title="There are following issues (2):"
            :text="['Loading error', 'Data loading error']"
          />
        </div>
      </div>
    </div>

    <div class="text-caption text-medium-emphasis mt-6 mb-2">Live (real useToastService helpers, shown in the corner for 3s)</div>
    <div class="d-flex" style="gap: 12px">
      <v-btn color="success" variant="outlined" @click="onSuccess">toastSuccess</v-btn>
      <v-btn color="error" variant="outlined" @click="onError">toastError</v-btn>
      <v-btn color="error" variant="outlined" @click="onErrorList">toastError (list)</v-btn>
    </div>
  </div>
`

export const Light: Story = {
  name: 'notification / light',
  render: () => ({
    components: { ToastificationContent },
    setup: makeSetup('light'),
    template: template('notification / light'),
  }),
}

export const Dark: Story = {
  name: 'notification / dark',
  render: () => ({
    components: { ToastificationContent },
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('notification / dark')}</div>`,
  }),
}
