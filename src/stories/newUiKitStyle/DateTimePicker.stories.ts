import { markRaw, onMounted, ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DateField from '../../components/templates/FieldGenerator/_components/DateField.vue'
import { DateBaseField } from '../../@model/templates/baseField'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → date time picker (node 2121:8249).
 *
 * Taken from the REAL project component `FieldGenerator/_components/DateField.vue`
 * (→ `@core/components/app-form-elements/AppDateTimePicker.vue` → flatpickr). There is no Vuetify
 * counterpart: the calendar popup is flatpickr, and ALL of its look comes from the project styles in
 * `AppDateTimePicker.vue` (`.flatpickr-calendar`, `.flatpickr-day`, the dark-theme overrides).
 * No custom styles are added on purpose — this page exists to compare how far the project look is
 * from the Figma design.
 *
 * To show the popup without clicking, the field is given `config: { inline: true, appendTo }` (flatpickr
 * renders the calendar in place, into a separate container under the field so it does not overlap the
 * input; `DateField` merges `field.config` into its flatpickr config). The field input above the calendar
 * is the regular `DateField` input.
 *
 * Mapping of Figma components:
 * - date-time-picker → the flatpickr calendar of `DateField` with `withTime: true`
 * - date-item        → calendar days: default, hover (hover a day), selected (`.selected`), current day
 *                      (`.today` — flatpickr marks the REAL current date, so the current month is shown),
 *                      out-of-month days
 * - time-picker-item → the time row (`withTime`)
 *
 * No equivalent in the project (flatpickr has no such popups): the standalone `month-picker` /
 * `year-picker` lists and `picker-item`. Flatpickr uses a native month `select` and a year number input
 * in the calendar header instead.
 */
const meta = {
  title: 'New UI kit style/date time picker (DateField)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

// Two days ahead of today, at 12:10 (as in the Figma time row), so both the current day and a
// selected day are visible in the calendar.
const getSelectedDate = () => {
  const date = new Date()

  date.setDate(date.getDate() + 2)
  date.setHours(12, 10, 0, 0)

  return date.toISOString()
}

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  // Flatpickr appends the inline calendar to this node; it is attached under the field on mount.
  const calendarHost = markRaw(document.createElement('div'))
  const calendarMount = ref<HTMLElement>()

  onMounted(() => calendarMount.value?.appendChild(calendarHost))

  return {
    calendarMount,
    modelValue: ref(getSelectedDate()),
    field: new DateBaseField({
      key: 'dateTime',
      label: 'Date and time',
      withTime: true,
      config: { inline: true, appendTo: calendarHost },
    }),
  }
}

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-4">${title}</div>
    <div class="text-caption text-medium-emphasis mb-2">date-time-picker (DateField, withTime)</div>
    <div style="max-width: 320px">
      <DateField v-model="modelValue" :field="field" />
      <div ref="calendarMount" class="mt-2" />
    </div>
  </div>
`

export const Light: Story = {
  name: 'date time picker / light',
  render: () => ({
    components: { DateField },
    setup: makeSetup('light'),
    template: template('date time picker / light'),
  }),
}

export const Dark: Story = {
  name: 'date time picker / dark',
  render: () => ({
    components: { DateField },
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('date time picker / dark')}</div>`,
  }),
}
