import { beforeEach, describe, expect, it } from 'vitest'
import { testOn } from '../templates/shared-tests/test-case-generator'
import { clickTrigger, getSelectorTestId, setMountComponent } from '../utils'
import { IconsList } from '../../../src/@model/enums/icons'
import BaseEmptyCard from '../../../src/components/BaseEmptyCard.vue'

interface Props {
  btnText: string
  title: string
  subTitle: string
  icon?: IconsList
  disabled?: boolean
}

const TEST_IDS = {
  ICON: 'empty-card-icon',
  TITLE: 'empty-card-title',
  SUBTITLE: 'empty-card-subtitle',
  BUTTON: 'empty-card-button',
}

const defaultProps: Props = {
  btnText: 'Add item',
  title: 'Some title',
  subTitle: 'Some subtitle',
}

const EVENT = 'add'
const ICON_SELECTOR = `i${getSelectorTestId(TEST_IDS.ICON)}`

const getMountComponent = setMountComponent(BaseEmptyCard)

describe('BaseEmptyCard.vue', () => {
  let props: Props

  beforeEach(() => {
    // a copy per test: the cases below change props, which must not leak into the next one
    props = { ...defaultProps }
  })

  it('should render content with required props', () => {
    const wrapper = getMountComponent(props)

    testOn.existClass({ wrapper, selector: ICON_SELECTOR }, IconsList.FilledGiftIcon.trim())
    testOn.equalTextValue({ wrapper, testId: TEST_IDS.TITLE }, props.title)
    testOn.equalTextValue({ wrapper, testId: TEST_IDS.SUBTITLE }, props.subTitle)
    testOn.equalTextValue({ wrapper, testId: TEST_IDS.BUTTON }, props.btnText)
  })

  it(`should call event "${EVENT}" on click button`, async () => {
    const wrapper = getMountComponent(props)

    await clickTrigger({ wrapper, testId: TEST_IDS.BUTTON })

    testOn.isCalledEmitEvent({ wrapper }, EVENT)
  })

  it('should not render button when disabled', () => {
    props.disabled = true

    const wrapper = getMountComponent(props)

    testOn.notExistElement({ wrapper, testId: TEST_IDS.BUTTON }, props.btnText)
  })

  it('should render not default icon', () => {
    props.icon = IconsList.ActivityIcon

    const wrapper = getMountComponent(props)

    testOn.existClass({ wrapper, selector: ICON_SELECTOR }, IconsList.ActivityIcon)
  })

  it('should replace the default button with the "actions" slot', () => {
    const wrapper = getMountComponent(props, {}, { actions: '<div data-test-id="custom-actions" />' })

    expect(wrapper.find('[data-test-id="custom-actions"]').exists()).toBe(true)
    expect(wrapper.find(getSelectorTestId(TEST_IDS.BUTTON)).exists()).toBe(false)
  })
})
