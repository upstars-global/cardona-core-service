import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import FieldGenerator from '../../components/templates/FieldGenerator/index.vue'
import {
  MultiSelectBaseField,
  SelectBaseField,
  TagsBaseField,
  TextBaseField,
  TextareaBaseField,
} from '../../@model/templates/baseField'

// Registers the vee-validate rules (`required`, `min`) the app registers: they produce the real error state.
import '../../@model/validations'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → input, select (node 211:2905): input, text-area, select, multiselect.
 *
 * Built from the REAL field components in `components/templates/FieldGenerator/_components`, rendered through
 * `FieldGenerator` exactly as the app does (it draws the label, the helper text (`description`) and the validation
 * message around the field). No custom styles are added.
 *
 * - input       → `TextField.vue`        (`AppTextField` → `VTextField variant="outlined"`)
 * - text-area   → `TextareaField.vue`    (`AppTextarea`, `counter` gives the `0/100` counter)
 * - select      → `SelectField.vue`      (`vue-select`; styled in `assets/styles/components/vue-select.scss`)
 * - multiselect → `MultiSelectField.vue` (`vue-select multiple`, the chips live inside the field) and, as the other
 *                 "chips in a field" component, `TagsField.vue` (`VChip`s inside an `AppTextField`)
 *
 * Mapping of Figma states:
 * - `default` / `default-filled` → empty / filled model
 * - `error` / `error-filled`     → a REAL validation error: the page drives the model after mount so the field's own
 *                                  `required` / `min` rule fails (the field gets its `errors` state + the message)
 * - `read-only`                  → `disabled` (the project has no separate read-only look)
 * - `size=m` / `size=s`          → only `SelectField` / `MultiSelectField` have a size (`select-size-sm`); `TextField`
 *                                  and `TextareaField` have none, so their `size=s` is not rendered
 * - `focus` (open select)        → the dropdown is opened by a real click on the select
 *
 * Not rendered: `hover` / `focus` of the inputs (cannot be pinned without custom CSS); `error-filled` of the selects
 * and tags (no rule can fail on a filled value there); `multiselect-grouped` (the grouped regions list is
 * `components/CountriesSelect.vue`, it needs the regions store / API); `variable-input`, `input-pair`, `tags-item`,
 * `tags-group-item` and `text-editor` (Froala editor), which have no standalone component in `FieldGenerator/_components`.
 */
const meta = {
  title: 'New UI kit style/input, select (TextField, SelectField, TextareaField, MultiSelectField, TagsField)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

type Kind = 'text' | 'textarea' | 'select' | 'multiselect' | 'tags'
type State = 'default' | 'default-filled' | 'error' | 'error-filled' | 'read-only'

const options = [
  { id: 'a', name: 'Value' },
  { id: 'b', name: 'Text' },
  { id: 'c', name: 'Text' },
  { id: 'd', name: 'Text' },
]

const chipValues = Array.from({ length: 6 }, (_, index) => `Label ${index + 1}`)

const common = { label: 'Label', placeholder: 'Placeholder', description: 'Helper text' }

const makeField = (kind: Kind, state: State) => {
  // `error-filled` starts empty: the page fills it later so the `min` rule fails on a changed value.
  const filled = state === 'default-filled' || state === 'read-only'
  const key = `${kind}-${state}`

  if (kind === 'text')
    return new TextBaseField({ key, ...common, value: filled ? 'Value' : '' })

  if (kind === 'textarea')
    return new TextareaBaseField({ key, ...common, counter: true, value: filled ? 'Value' : '' })

  if (kind === 'select')
    return new SelectBaseField({ key, ...common, options, value: filled ? options[0] : null })

  if (kind === 'multiselect') {
    return new MultiSelectBaseField({
      key,
      ...common,
      options: chipValues.map(name => ({ id: name, name })),
      value: filled ? chipValues.map(name => ({ id: name, name })) : [],
    })
  }

  return new TagsBaseField({ key, ...common, value: filled ? chipValues : [] })
}

const emptyValue: Record<Kind, unknown> = { text: '', textarea: '', select: null, multiselect: [], tags: [] }

const states: State[] = ['default', 'default-filled', 'error', 'error-filled', 'read-only']

interface Cell {
  kind: Kind
  state: State
  size: string
  field: ReturnType<typeof makeField>
  disabled: boolean
}

const makeCells = (kind: Kind, size = ''): Cell[] =>
  states

    // No rule can fail on an already filled select / tags value, so these states do not exist for them.
    .filter(state => !(state === 'error-filled' && ['select', 'multiselect', 'tags'].includes(kind)))
    .map(state => {
      const field = reactive(makeField(kind, state))

      if (state === 'error')
        field.setValidationRules({ required: true })

      if (state === 'error-filled')
        field.setValidationRules({ min: 10 })

      return { kind, state, size, field, disabled: state === 'read-only' }
    })

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  const groups = [
    { title: 'input (TextField)', cells: makeCells('text') },
    { title: 'text-area (TextareaField)', cells: makeCells('textarea') },
    { title: 'select (SelectField), size=m', cells: makeCells('select') },
    { title: 'select (SelectField), size=s (select-size-sm)', cells: makeCells('select', 'sm') },
    { title: 'multiselect (MultiSelectField)', cells: makeCells('multiselect') },
    { title: 'multiselect (TagsField — chips inside an input)', cells: makeCells('tags') },
  ]

  // The open select ("focus" column of the select frame): a real click on the field opens the dropdown.
  const openHost = ref<HTMLElement>()
  const openField = reactive(makeField('select', 'default-filled'))

  onMounted(async () => {
    const cells = groups.flatMap(group => group.cells)

    // The validation runs on model UPDATES, so every change has to land in its own tick: first a value, then
    // the empty one (`required` fails) — and the too short value for `min`.
    await nextTick()
    cells.filter(({ state }) => state === 'error').forEach(({ kind, field }) => {
      field.value = kind === 'text' || kind === 'textarea' ? 'x' : (kind === 'select' ? options[0] : [options[0]])
    })
    await nextTick()
    cells.filter(({ state }) => state === 'error').forEach(({ kind, field }) => {
      field.value = emptyValue[kind]
    })
    cells.filter(({ state }) => state === 'error-filled').forEach(({ field }) => {
      field.value = 'Value'
    })

    // vue-select opens on `mousedown` of its toggle. Retried until it is open: the first attempts can land before
    // the select is ready or while the canvas iframe is not focused yet.
    let attempts = 0

    const openTimer = setInterval(() => {
      const host = openHost.value

      if (!host || host.querySelector('.vs--open') || ++attempts > 20) {
        clearInterval(openTimer)

        return
      }

      host.querySelector('.vs__dropdown-toggle')?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    }, 400)

    onBeforeUnmount(() => clearInterval(openTimer))
  })

  return { groups, openHost, openField }
}

const captionClass = 'text-caption text-medium-emphasis mb-1'

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-2">${title}</div>

    <div class="${captionClass}">select (SelectField) — dropdown open (Figma: select, state=focus)</div>
    <div ref="openHost" style="width: 320px; min-height: 120px" class="mb-2">
      <FieldGenerator :model-value="openField" />
    </div>

    <div v-for="group in groups" :key="group.title" class="mb-8">
      <div class="${captionClass}">{{ group.title }}</div>
      <div class="d-flex flex-wrap" style="gap: 24px">
        <div v-for="cell in group.cells" :key="cell.state" style="width: 320px">
          <div class="${captionClass}">state={{ cell.state }}</div>
          <FieldGenerator :model-value="cell.field" :disabled="cell.disabled" :size="cell.size" />
        </div>
      </div>
    </div>
  </div>
`

export const Light: Story = {
  name: 'input, select / light',
  render: () => ({
    components: { FieldGenerator },
    setup: makeSetup('light'),
    template: template('input, select / light'),
  }),
}

export const Dark: Story = {
  name: 'input, select / dark',
  render: () => ({
    components: { FieldGenerator },
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('input, select / dark')}</div>`,
  }),
}
