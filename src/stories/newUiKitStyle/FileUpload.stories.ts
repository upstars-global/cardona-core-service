import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import FilesUpload from '../../components/FilesUpload/FilesUpload.vue'
import UploadImage from '../../components/UploadImage/index.vue'
import { useCompostelaStore } from '../../stores/compostelaCore'

// Registers the vee-validate rules (`required`, ...) the way the app does: `UploadImage` validates through them.
import '../../@model/validations'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → file upload (node 324:4955): file-upload, file, image-upload.
 *
 * Built from the REAL project components, with no custom styles (the look comes from the component's own
 * scoped styles, `assets/styles/components/upload.scss` and the Vuetify defaults):
 * - file-upload  → `components/FilesUpload/FilesUpload.vue`, filled the way `pages/demo/_components/DemoForm.vue`
 *                  does it (`#content` slot with the `uploadFile.*` i18n texts, `data-types`, `max-size-file-mb`)
 * - image-upload → `components/UploadImage/index.vue` (wraps `FilesUpload`, adds the label, the filled preview with
 *                  the replace / remove buttons and the validation message)
 *
 * Mapping of Figma states:
 * - `default`          → plain `FilesUpload` / `UploadImage`
 * - `focus` / `drop`   → the component's own "file is dragged over" state (`files-upload--over-drop`). It cannot
 *                        be pinned with CSS, so the page dispatches the real `dragenter` event on the drop zone
 * - `loading`          → the component's own loading state (`isLoading`). The page dispatches a real `drop` event
 *                        and the upload callback never resolves (for `UploadImage` the store action
 *                        `compostelaCore.uploadFile` is stubbed while the story is mounted — no request is sent)
 * - `error`            → `FilesUpload :is-error="true"`; for `UploadImage` the `required` validation error
 * - `filled`           → `UploadImage :model-value="<image url>"` (the Figma neutral fill is a flat-color image)
 *
 * Not rendered:
 * - `hover` / `filled-hover` — cannot be pinned without custom CSS (hover the blocks to see the real behavior:
 *   `.files-upload:hover` darkens the dashed border; `.img-file-block-inner:hover` reveals the replace / remove buttons)
 * - `error-drag-drop` ("Wrong file format") — `FilesUpload` has no such state; a wrong file type is just ignored by
 *   the drop zone, and an oversize file only raises a toast (`isLoadingError` is exposed to the `default` slot,
 *   `ModalFileUpload.vue` renders it there with its own markup)
 * - `file` rows (file.zip + trash / reload / loader) — the project has no uploaded-file list component
 *
 * Differences worth looking at when comparing with Figma: the project drop zone has no background in the default
 * state and the over-drop state uses a SOLID border; the button has no leading icon (text only); `UploadImage` is a
 * full-width zone with a text button, not a 120px square with an icon button (its `size` prop is not passed to
 * `FilesUpload`); the error state of `FilesUpload` only recolors the border (no tinted background, no icon).
 */
const meta = {
  title: 'New UI kit style/file upload (FilesUpload, UploadImage)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

// Flat neutral fill, used as the "image" of the filled state (Figma: color/neutral/500).
const filledImage = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="#575e78"/></svg>',
)}`

const never = () => new Promise<void>(() => {})
const noop = async () => {}

const csvFile = () => new File(['a,b'], 'file.csv', { type: 'text/csv' })
const pngFile = () => new File(['png'], 'image.png', { type: 'image/png' })

// Dispatches a real drag event with a file on the drop zone found inside `host`.
const dispatchDrag = (host: HTMLElement | undefined, type: 'dragenter' | 'drop', file: File) => {
  const zone = host?.querySelector('.files-upload')

  if (!zone)
    return

  const dataTransfer = new DataTransfer()

  dataTransfer.items.add(file)
  zone.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }))
}

const imageField = (id: string, required = false) => ({
  id,
  label: 'Image',
  name: id,
  rules: required ? { required: true } : {},
})

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  const fileOver = ref<HTMLElement>()
  const fileLoading = ref<HTMLElement>()
  const imageOver = ref<HTMLElement>()
  const imageLoading = ref<HTMLElement>()

  const imageError = ref('filled')

  // The loading state of `UploadImage` is reached through the store action; stub it so no request is sent.
  const compostelaStore = useCompostelaStore()
  const originalUploadFile = compostelaStore.uploadFile

  compostelaStore.uploadFile = never as typeof originalUploadFile

  onBeforeUnmount(() => {
    compostelaStore.uploadFile = originalUploadFile
  })

  onMounted(async () => {
    await nextTick()

    dispatchDrag(fileOver.value, 'dragenter', csvFile())
    dispatchDrag(fileLoading.value, 'drop', csvFile())
    dispatchDrag(imageOver.value, 'dragenter', pngFile())
    dispatchDrag(imageLoading.value, 'drop', pngFile())

    // Clearing a required value triggers the validation message (validate-on-model-update).
    setTimeout(() => {
      imageError.value = ''
    }, 100)
  })

  return {
    fileOver,
    fileLoading,
    imageOver,
    imageLoading,
    imageError,
    filledImage,
    never,
    noop,
    imageField,
    dataTypes: ['text/csv'],
  }
}

const caption = 'text-caption text-medium-emphasis mb-1'

const fileContent = `
  <template #content="{ fileSizeFormatted }">
    <p class="mb-0 text-body-1 font-weight-medium text-medium-emphasis">
      {{ $t('uploadFile.dropFile') }}
    </p>
    <p class="mb-0 text-body-2 text-medium-emphasis">
      {{ $t('uploadFile.fileParams', { accept: 'CSV', size: fileSizeFormatted }) }}
    </p>
  </template>
`

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-4">${title}</div>

    <div class="text-subtitle-1 mb-4">file-upload (FilesUpload)</div>
    <div style="max-width: 556px">
      <div class="mb-6">
        <div class="${caption}">state=default</div>
        <FilesUpload :data-types="dataTypes" :max-size-file-mb="1" :on-submit-callback="noop" :text-btn="$t('uploadFile.textBtn')">
          ${fileContent}
        </FilesUpload>
      </div>
      <div ref="fileOver" class="mb-6">
        <div class="${caption}">state=focus (file dragged over)</div>
        <FilesUpload :data-types="dataTypes" :max-size-file-mb="1" :on-submit-callback="noop" :text-btn="$t('uploadFile.textBtn')">
          ${fileContent}
        </FilesUpload>
      </div>
      <div ref="fileLoading" class="mb-6">
        <div class="${caption}">state=loading</div>
        <FilesUpload :data-types="dataTypes" :max-size-file-mb="1" :on-submit-callback="never" :text-btn="$t('uploadFile.textBtn')">
          ${fileContent}
        </FilesUpload>
      </div>
      <div class="mb-6">
        <div class="${caption}">state=error</div>
        <FilesUpload :data-types="dataTypes" :max-size-file-mb="1" :on-submit-callback="noop" :text-btn="$t('uploadFile.textBtn')" is-error>
          ${fileContent}
        </FilesUpload>
      </div>
    </div>

    <div class="text-subtitle-1 mt-10 mb-4">image-upload (UploadImage)</div>
    <div style="max-width: 556px">
      <div class="mb-6">
        <div class="${caption}">state=default</div>
        <UploadImage :field="imageField('imageDefault')" model-value="" modal-id="storybook-image-default" />
      </div>
      <div ref="imageOver" class="mb-6">
        <div class="${caption}">state=drop (file dragged over)</div>
        <UploadImage :field="imageField('imageDrop')" model-value="" modal-id="storybook-image-drop" />
      </div>
      <div ref="imageLoading" class="mb-6">
        <div class="${caption}">state=loading</div>
        <UploadImage :field="imageField('imageLoading')" model-value="" modal-id="storybook-image-loading" />
      </div>
      <div class="mb-6">
        <div class="${caption}">state=filled</div>
        <UploadImage :field="imageField('imageFilled')" :model-value="filledImage" modal-id="storybook-image-filled" />
      </div>
      <div class="mb-6">
        <div class="${caption}">state=error (required)</div>
        <UploadImage :field="imageField('imageError', true)" :model-value="imageError" modal-id="storybook-image-error" />
      </div>
    </div>
  </div>
`

export const Light: Story = {
  name: 'file upload / light',
  render: () => ({
    components: { FilesUpload, UploadImage },
    setup: makeSetup('light'),
    template: template('file upload / light'),
  }),
}

export const Dark: Story = {
  name: 'file upload / dark',
  render: () => ({
    components: { FilesUpload, UploadImage },
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('file upload / dark')}</div>`,
  }),
}
