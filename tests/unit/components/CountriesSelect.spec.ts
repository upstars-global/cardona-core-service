import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cloneDeep } from 'lodash'
import { defineComponent, h, nextTick, reactive } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { useForm } from 'vee-validate'
import type { FormContext } from 'vee-validate'
import CountriesSelect from '../../../src/components/CountriesSelect.vue'

import { setMountComponent } from '../utils'
import { mockModal } from '../mocks/modal-provide-config'
import { regionFetchListResultMock } from '../mocks/country-select'
import { testOn } from '../templates/shared-tests/test-case-generator'
import { i18n } from '../../../src/plugins/i18n'
import '../../../src/@model/validations'

export const global = {
  provide: { modal: mockModal },
}

const getMountComponent = props => setMountComponent(CountriesSelect)(props, global)

const defaultProps = {
  modelValue: [],
  disabled: false,
  allowedOnly: false,
  bannedOnly: false,
  excludeCountries: [],
  customLabel: '',
  customDescription: '',
  required: false,
}

let props

const DATA_TEST_ID = {
  TOGGLE_MODE_COUNTRIES: 'toggle-mode-countries',
  COUNTRIES_SELECT_LABEL: 'countries-select-label',
  COUNTRIES_SELECT_DESCRIPTION: 'countries-select-description',
  COUNTRIES_SELECT_ERROR: 'countries-select-error',
  COUNTRIES_SELECT_INPUT: 'countries-select-input',
}

const mountInForm = (...selectsProps: Array<typeof defaultProps>) => {
  const state = reactive(selectsProps.map((selectProps, index) => ({ ...selectProps, id: index })))
  let validateForm!: FormContext['validate']

  const FormHost = defineComponent({
    setup: () => {
      validateForm = useForm().validate

      return () => h('div', state.map(({ id, ...selectProps }) => h(CountriesSelect, { key: id, ...selectProps })))
    },
  })

  const wrapper = setMountComponent(FormHost)({}, global)

  const validate = async () => {
    const result = await validateForm()

    await flushPromises()

    return result
  }

  return { wrapper, state, validate }
}

const getExpectedSelectedRegions = (countryOrRegion: string) => {
  const result = []

  for (const key in regionFetchListResultMock) {
    if (!countryOrRegion.includes('')) {
      if (countryOrRegion === key)
        result.push(key)
    }
    else {
      if (key.includes(countryOrRegion))
        result.push(key)
    }
  }

  return result
}

const fetchRegionListMock = vi.fn().mockResolvedValue(regionFetchListResultMock)

vi.mock('../../../src/stores/regions', () => {
  return {
    useRegionsStore: () => ({
      rows: [],
      loading: false,
      error: null,
      fetchRegionList: fetchRegionListMock,
    }),
  }
})

const testOnValidEmittedValue = async (value: string[]) => {
  const wrapper = getMountComponent(props)

  await flushPromises()

  ;(wrapper.vm as any).onSelectItem((regionFetchListResultMock as any)['UA'])

  await nextTick()

  const emitted = wrapper.emitted('update:modelValue') || []
  const emittedValue = emitted[0][0] as string[]

  const expectedValue = getExpectedSelectedRegions('UA')

  expect(emittedValue).toHaveLength(expectedValue.length)
  expect(emittedValue).toEqual(expect.arrayContaining(expectedValue))
}

describe('CountriesSelect.spec', () => {
  beforeEach(() => {
    props = cloneDeep(defaultProps)

    if (!(Set.prototype as any).difference) {
      ;(Set.prototype as any).difference = function<T>(this: Set<T>, other: Set<T>) {
        const res: T[] = []
        for (const v of this) {
          if (!other.has(v))
            res.push(v)
        }

        return res
      }
    }
  })

  it('Expect selecting Ukraine country selects all its regions', async () => {
    await testOnValidEmittedValue(['UA'])
  })

  it('Expect selecting Poland-Mazovia region selects only this region', async () => {
    await testOnValidEmittedValue(['PL-MZ'])
  })

  it('Expect that not will render toggle mode', async () => {
    props.allowedOnly = true // or bannedOnly = true

    const wrapper = getMountComponent(props)

    await flushPromises()

    ;(wrapper.vm as any).onSelectItem((regionFetchListResultMock as any)['UA'])

    await nextTick()

    testOn.notExistElement({ wrapper, testId: 'toggle-mode-countries' })
  })

  it('Expect render required field label', async () => {
    props.required = true

    const wrapper = getMountComponent(props)

    await flushPromises()

    ;(wrapper.vm as any).onSelectItem((regionFetchListResultMock as any)['UA'])

    await nextTick()

    testOn.existClass({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_LABEL }, 'required')

    /// Check that removing required works fine
    props.required = false
    await wrapper.setProps(props)
    testOn.notExistClasses({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_LABEL }, 'required')
  })

  it('Expect redner custom label, and description', async () => {
    props = {
      ...props,
      customLabel: 'Custom Label',
      customDescription: 'Custom Description',
    }

    const wrapper = getMountComponent(props)

    await flushPromises()

    ;(wrapper.vm as any).onSelectItem((regionFetchListResultMock as any)['UA'])

    await nextTick()

    testOn.existTextValue({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_LABEL }, props.customLabel)
    testOn.existTextValue({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_DESCRIPTION }, props.customDescription)
  })

  it('Expect that options data will be filtered', async () => {
    const EXCLUDED_COUNTRIES = ['FR', 'FR-PAC', 'UA', 'UA-KY', 'UA-LV', 'UA-OD', 'UA-DP', 'UA-KH', 'UA-ZP', 'UA-VN']

    props.excludeCountries = EXCLUDED_COUNTRIES

    const wrapper = getMountComponent(props)

    await flushPromises()

    ;(wrapper.vm as any).onSelectItem((regionFetchListResultMock as any)['UA'])

    await nextTick()

    const regionsOptions = (wrapper.vm as any).regionsOptions as Array<{ code: string }>

    const codes = regionsOptions.map(item => item.code)

    expect(codes.some(code => EXCLUDED_COUNTRIES.includes(code))).toBe(false)

    expect(new Set(codes).size).toBe(codes.length)
  })

  it('Expect addAllBtn selects all available regions', async () => {
    props.addAllBtn = true

    const wrapper = getMountComponent(props)

    await flushPromises()

    ;(wrapper.vm as any).selectRef = {
      clearSelection: vi.fn(),
    }

    testOn.existElement({ wrapper, testId: 'add-all-btn' })

    await wrapper.find('[data-test-id="add-all-btn"]').trigger('click')
    await nextTick()

    const selectedCountries = (wrapper.vm as any).selectedCountriesVisibleView as Array<[string, any[]]>

    const selectedRegionCodes = selectedCountries
      .flatMap(([, regions]) => regions.map(r => r.code))

    const allRegionCodes = Object.keys(regionFetchListResultMock)

    expect(selectedRegionCodes).toHaveLength(allRegionCodes.length)
    expect(selectedRegionCodes).toEqual(expect.arrayContaining(allRegionCodes))
  })

  it('Expect required empty value blocks form validation and shows error', async () => {
    props.required = true
    props.customLabel = i18n.t('component.countriesSelect.allowedCountries')

    const { wrapper, validate } = mountInForm(props)

    await flushPromises()

    const { valid } = await validate()

    expect(valid).toBe(false)
    testOn.equalTextValue(
      { wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_ERROR },
      i18n.t('validations.required', { _field_: props.customLabel.toLowerCase() }),
    )
    testOn.existClass({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_INPUT }, 'error')
  })

  it('Expect required error is cleared after value is selected', async () => {
    props.required = true

    const { wrapper, state, validate } = mountInForm(props)

    await flushPromises()
    await validate()

    state[0].modelValue = ['UA']
    await flushPromises()

    testOn.notExistElement({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_ERROR })
    testOn.notExistClasses({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_INPUT }, 'error')
  })

  it('Expect not required empty value passes form validation', async () => {
    const { wrapper, validate } = mountInForm(props)

    await flushPromises()

    const { valid } = await validate()

    expect(valid).toBe(true)
    testOn.notExistElement({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_ERROR })
    testOn.existElement({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_DESCRIPTION })
  })

  it('Expect removing an invalid select does not pass its error to the remaining one', async () => {
    props.required = true

    const { wrapper, state, validate } = mountInForm(props, { ...props, modelValue: ['UA'] })

    await flushPromises()
    await validate()

    testOn.checkLengthElements({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_ERROR, all: true }, 1)

    state.splice(0, 1)
    await flushPromises()

    const { valid } = await validate()

    expect(valid).toBe(true)
    testOn.notExistElement({ wrapper, testId: DATA_TEST_ID.COUNTRIES_SELECT_ERROR })
  })
})
