import { reactive } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CheckField from '../../components/templates/FieldGenerator/_components/CheckField.vue'
import RadioField from '../../components/templates/FieldGenerator/_components/RadioField.vue'
import SwitchField from '../../components/templates/FieldGenerator/_components/SwitchField.vue'
import { CheckBaseField, RadioBaseField, SwitchBaseField } from '../../@model/templates/baseField'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → controls (node 96:12): checkbox, radiobutton, switcher, control-text.
 *
 * Uses the REAL project field components, because the project overrides the Vuetify look for the
 * selected / disabled states (global SCSS in `@core/scss/template/_components.scss`, default-layout
 * `v-switch.scss`, the `base-checkbox` class, the `not-checked` / `is-disabled` classes that
 * `SwitchField` sets). Raw `VCheckbox` / `VSwitch` would not show these overrides:
 * - checkbox     → `FieldGenerator/_components/CheckField.vue` (`VCheckbox.base-checkbox`)
 * - radiobutton  → `FieldGenerator/_components/RadioField.vue` (`VRadioGroup` + `VRadio`)
 * - switcher     → `FieldGenerator/_components/SwitchField.vue` (`VSwitch` + `not-checked` / `is-disabled`)
 * - control-text → the same components with a label
 *
 * Gaps filled with plain Vuetify (the project components have no such prop):
 * - `type=indeterminate*` → `VCheckbox indeterminate class="base-checkbox"` (CheckField has no indeterminate)
 * - `type=off-disabled / on-disabled` radio → `VRadioGroup` + `VRadio disabled` (RadioField has no disabled)
 *
 * Layout / theme: `useProjectLayout` sets `body[data-layout="default"]` (the default-layout overrides and
 * the `--c-*` tokens are scoped to it) and switches the dark theme globally, as the app does.
 *
 * No custom styles are added. Not rendered: `state=hover` / `state=pressed` (cannot be pinned without
 * custom CSS) — hover / press the controls to see them.
 */
const meta = {
  title: 'New UI kit style/controls (VCheckbox, VRadio, VSwitch)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const makeCheckField = (label: string) => new CheckBaseField({ key: 'check', label })
const makeSwitchField = (label: string) => new SwitchBaseField({ key: 'switch', label })

const makeRadioField = (label: string) => new RadioBaseField({
  key: 'radio',
  label: '',
  options: [{ text: label, value: 'on' }],
})

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  return {
    checkField: makeCheckField(''),
    switchField: makeSwitchField(''),
    radioField: makeRadioField(''),
    labeledCheckField: makeCheckField('Label'),
    labeledSwitchField: makeSwitchField('Label'),
    labeledRadioField: makeRadioField('Label'),
    checkboxRows: reactive([
      { type: 'off', value: false, indeterminate: false, disabled: false },
      { type: 'on', value: true, indeterminate: false, disabled: false },
      { type: 'indeterminate', value: false, indeterminate: true, disabled: false },
      { type: 'off-disabled', value: false, indeterminate: false, disabled: true },
      { type: 'on-disabled', value: true, indeterminate: false, disabled: true },
      { type: 'indeterminate-disabled', value: false, indeterminate: true, disabled: true },
    ]),
    radioRows: reactive([
      { type: 'off', value: '' as string | boolean, disabled: false },
      { type: 'on', value: 'on' as string | boolean, disabled: false },
      { type: 'off-disabled', value: '' as string | boolean, disabled: true },
      { type: 'on-disabled', value: 'on' as string | boolean, disabled: true },
    ]),
    switchRows: reactive([
      { type: 'off', value: false, disabled: false },
      { type: 'on', value: true, disabled: false },
      { type: 'off-disabled', value: false, disabled: true },
      { type: 'on-disabled', value: true, disabled: true },
    ]),
    controlText: reactive({ checkbox: false, radio: '' as string | boolean, switcher: false }),
  }
}

const controlsTemplate = `
  <div class="d-flex flex-wrap">
    <div class="me-8 mb-6">
      <div class="text-caption text-medium-emphasis mb-2">checkbox (CheckField)</div>
      <v-table density="comfortable">
        <tbody>
          <tr v-for="row in checkboxRows" :key="row.type">
            <td class="text-caption">type={{ row.type }}</td>
            <td>
              <v-checkbox
                v-if="row.indeterminate"
                v-model="row.value"
                class="base-checkbox"
                indeterminate
                :disabled="row.disabled"
              />
              <CheckField v-else v-model="row.value" :field="checkField" :disabled="row.disabled" />
            </td>
          </tr>
        </tbody>
      </v-table>
    </div>

    <div class="me-8 mb-6">
      <div class="text-caption text-medium-emphasis mb-2">radiobutton (RadioField)</div>
      <v-table density="comfortable">
        <tbody>
          <tr v-for="row in radioRows" :key="row.type">
            <td class="text-caption">type={{ row.type }}</td>
            <td>
              <v-radio-group v-if="row.disabled" v-model="row.value" inline disabled>
                <v-radio value="on" />
              </v-radio-group>
              <RadioField v-else v-model="row.value" :field="radioField" />
            </td>
          </tr>
        </tbody>
      </v-table>
    </div>

    <div class="me-8 mb-6">
      <div class="text-caption text-medium-emphasis mb-2">switcher (SwitchField)</div>
      <v-table density="comfortable">
        <tbody>
          <tr v-for="row in switchRows" :key="row.type">
            <td class="text-caption">type={{ row.type }}</td>
            <td>
              <SwitchField v-model="row.value" :field="switchField" :disabled="row.disabled" />
            </td>
          </tr>
        </tbody>
      </v-table>
    </div>

    <div class="mb-6">
      <div class="text-caption text-medium-emphasis mb-2">control-text</div>
      <v-table density="comfortable">
        <tbody>
          <tr>
            <td class="text-caption">type=checkbox</td>
            <td><CheckField v-model="controlText.checkbox" :field="labeledCheckField" /></td>
          </tr>
          <tr>
            <td class="text-caption">type=radiobutton</td>
            <td><RadioField v-model="controlText.radio" :field="labeledRadioField" /></td>
          </tr>
          <tr>
            <td class="text-caption">type=switcher</td>
            <td><SwitchField v-model="controlText.switcher" :field="labeledSwitchField" /></td>
          </tr>
        </tbody>
      </v-table>
    </div>
  </div>
`

export const Light: Story = {
  name: 'controls / light',
  render: () => ({
    components: { CheckField, RadioField, SwitchField },
    setup: makeSetup('light'),
    template: `
      <div>
        <div class="text-h5 mb-4">controls / light</div>
        ${controlsTemplate}
      </div>
    `,
  }),
}

export const Dark: Story = {
  name: 'controls / dark',
  render: () => ({
    components: { CheckField, RadioField, SwitchField },
    setup: makeSetup('dark'),
    template: `
      <div class="pa-6">
        <div class="text-h5 mb-4">controls / dark</div>
        ${controlsTemplate}
      </div>
    `,
  }),
}
