<script setup lang="ts">
import { computed, inject, onBeforeMount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Field } from 'vee-validate'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { sortBy } from 'lodash'
import type { RegionInfo } from '../@model/regions'
import { VColors, VSizes, VVariants } from '../@model/vuetify'
import { IconsList } from '../@model/enums/icons'
import { withPopper } from '../helpers/selectPopper'
import { ModalsIds } from '../@model/enums/modal'
import { useRegionsStore } from '../stores/regions'
import RemoveModal from './BaseModal/RemoveModal.vue'

const props = defineProps<{
  modelValue: Array<string>
  disabled?: boolean
  allowedOnly?: boolean
  bannedOnly?: boolean
  excludeCountries?: string[]
  customLabel?: string
  customDescription?: string
  required?: boolean
  name?: string
  addAllBtn?: boolean
  presetCodes?: RegionInfo[]
}>()

const emits = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
  (e: 'update:type', value: countriesType): void
}>()

const { t } = useI18n()
const collator = new Intl.Collator('en')
const modal = inject('modal')

enum countriesType {
  Ban = 'ban',
  Allow = 'allow',
}
const regionsStore = useRegionsStore()
const selectRef = ref()
const countriesRadioModel = ref(countriesType.Ban)
const selectedCountries = ref([])
const selectedCountriesVisible = ref(new Map())
const regions = ref<Record<string, RegionInfo>>({})
const regionsPreset = ref<Record<string, RegionInfo>>({})

const isCountry = (region: RegionInfo) => region.code === region.countryCode

watch(countriesRadioModel, newValue => {
  emits('update:type', newValue)
})

const selectedCountriesVisibleView = computed(() => Object.values([...selectedCountriesVisible.value]).sort(([country1], [country2]) => collator.compare(country1, country2)))

const optionsRadioCountries = computed(() => [
  { text: t('component.countriesSelect.banInCountries'), value: countriesType.Ban },
  { text: t('component.countriesSelect.allowInCountries'), value: countriesType.Allow },
])

const countriesRadioLabel = computed(() => {
  const radioLabels = {
    allow: t('component.countriesSelect.allowedCountries'),
    ban: t('component.countriesSelect.bannedCountries'),
  }

  return radioLabels[countriesRadioModel.value]
})

const regionsSet = computed(() => new Set(Object.values(regions.value).map(item => item.code)))
const selectedCountriesList = computed(() => [...selectedCountriesVisible.value.values()].flat(1).map(item => item.code))

onBeforeMount(async () => {
  regions.value = await regionsStore.fetchRegionList({})

  // TODO Мой костыль нужно решить как Костя вернется. Задача BAC-7387
  if (props.presetCodes) {
    const keyRegionsPreset = props.presetCodes.map(item => item.countryCode)
    const newRegions = {} as Record<string, RegionInfo>

    for (const regionKey of Object.keys(regions.value)) {
      if (keyRegionsPreset.includes(regions.value[regionKey].countryCode))
        newRegions[regionKey] = regions.value[regionKey]
    }

    regionsPreset.value = newRegions
  }

  if (props.modelValue.isNotEmpty) {
    let list = props.modelValue
    if (props.modelValue.length > Object.keys(regions.value).length / 2) {
      countriesRadioModel.value = countriesType.Allow
      list = Array.from(regionsSet.value.difference(new Set(props.modelValue)))
    }
    else {
      countriesRadioModel.value = countriesType.Ban
    }
    list.forEach(item => {
      const itemData = regions.value[item]
      if (!itemData)
        return

      const countryData = regions.value[itemData.countryCode]
      if (!countryData)
        return

      const key = countryData.name

      if (selectedCountriesVisible.value.has(key)) {
        const existingList: Array<RegionInfo> = selectedCountriesVisible.value.get(key)

        if (!existingList.some(r => r.code === itemData.code)) {
          existingList.push(itemData)
          selectedCountriesVisible.value.set(key, sortBy(existingList, r => r.code))
        }
      }
      else {
        selectedCountriesVisible.value.set(key, [itemData])
      }
    })
  }
  else {
    countriesRadioModel.value = countriesType.Ban
    selectedCountries.value = []
  }

  if (props.allowedOnly)
    countriesRadioModel.value = countriesType.Allow
  else if (props.bannedOnly)
    countriesRadioModel.value = countriesType.Ban
})

const regionsOptions = computed(() => {
  const list = [...regionsSet.value.difference(new Set(selectedCountriesList.value))]

  return list
    .map(code => regions.value[code])
    .filter(region => {
      if (props.excludeCountries?.length)
        return !props.excludeCountries.includes(region.code)

      return true
    })
})

watch(() => countriesRadioModel.value, () => {
  updateValue()
})

const updateValue = () => {
  const bannedCountries = [...selectedCountriesVisible.value.values()].flat(1).map(item => item.code)

  if (countriesRadioModel.value === countriesType.Ban || bannedCountries.isEmpty)
    emits('update:modelValue', bannedCountries)

  else
    emits('update:modelValue', Array.from(regionsSet.value.difference(new Set(bannedCountries))))
}

const onClickAddAll = () => {
  const result = new Map<string, RegionInfo[]>()
  const allRegions = Object.values(props.presetCodes ? regionsPreset.value : regions.value)

  for (const region of allRegions) {
    const key = region.countryName

    let list = result.get(key)

    if (!list) {
      list = []
      result.set(key, list)
    }

    list.push(region)
  }

  if (countriesRadioModel.value === countriesType.Allow) {
    for (const list of result.values()) {
      const country = list.find(isCountry)

      if (!country) {
        const region = list[0]
        const countryItem = regions.value[region.countryCode]

        if (countryItem)
          list.push(countryItem)
      }
    }
  }

  for (const [key, list] of result)
    result.set(key, sortBy(list, r => r.code))

  selectedCountriesVisible.value = result
  selectRef.value.clearSelection()
  updateValue()
}

const onSelectItem = (region: RegionInfo) => {
  const key = region.countryName

  if (isCountry(region)) {
    const countryWithRegions = Object.values(regions.value).filter(
      item => item.countryCode === region.code,
    )

    selectedCountriesVisible.value.set(key, sortBy(countryWithRegions, r => r.code))
  }
  else {
    if (selectedCountriesVisible.value.has(key)) {
      const existingRegions = selectedCountriesVisible.value.get(key)

      if (!existingRegions.some((r: RegionInfo) => r.code === region.code)) {
        existingRegions.push(region)
        selectedCountriesVisible.value.set(key, sortBy(existingRegions, r => r.code))
      }
    }
    else {
      const selectedRegions: RegionInfo[] = [region]

      if (countriesRadioModel.value === countriesType.Allow) {
        const countryItem = regions.value[region.countryCode]
        if (countryItem)
          selectedRegions.push(countryItem)
      }

      selectedCountriesVisible.value.set(key, sortBy(selectedRegions, r => r.code))
    }
  }

  selectRef.value?.clearSelection?.()
  updateValue()
}

const onDeleteRegion = (key: string, index: number, code: string, countryCode: string) => {
  if (code === countryCode) {
    selectedCountriesVisible.value.delete(key)
  }
  else {
    const list = Array.from(selectedCountriesVisible.value.get(key))
    if (list.length === 1)
      selectedCountriesVisible.value.delete(key)
    else
      selectedCountriesVisible.value.set(key, list.toSpliced(index, 1))
  }

  updateValue()
}

const onConfirmRemoveAll = ({ hide }: { hide: Function }) => {
  selectedCountriesVisible.value.clear()

  hide()

  updateValue()
}

const singleMode = computed(() => props.allowedOnly || props.bannedOnly)

const keyID = Math.random()

const veeField = ref<InstanceType<typeof Field> | null>(null)
const fieldName = computed(() => props.name || `countries-select-${keyID}`)
const fieldRules = computed(() => props.required ? { required: true } : {})
const validationLabel = computed(() => (props.customLabel || countriesRadioLabel.value).toLowerCase())

watch(() => props.modelValue, () => {
  if (veeField.value?.errorMessage)
    veeField.value.validate()
}, { flush: 'post' })

const isVisiblePresetOptions = computed(() => {
  if (!props.presetCodes)
    return true

  const allRegionsPresetCodes = Object.values(regionsPreset.value).map(item => item.code)
  const lengthSelected = allRegionsPresetCodes.filter(item => selectedCountriesList.value.includes(item)).length

  return !(lengthSelected == allRegionsPresetCodes.length)
})

defineExpose({
  selectedCountriesVisibleView,
  onSelectItem,
})
</script>

<template>
  <div>
    <div v-if="!singleMode">
      <hr class="mb-6 mt-0">
      <VBtnToggle
        v-model="countriesRadioModel"
        data-test-id="toggle-mode-countries"
        :disabled="disabled"
        divided
        mandatory
        color="primary"
        variant="outlined"
        :size="VSizes.Small"
        class="select-countries-radio"
      >
        <VBtn
          v-for="({ text, value }) in optionsRadioCountries"
          :key="value"
          :value="value"
          :text="text"
          class="text-primary"
          :disabled="disabled"
        />
      </VBtnToggle>
    </div>

    <Field
      ref="veeField"
      :model-value="modelValue"
      :name="fieldName"
      :label="validationLabel"
      :rules="fieldRules"
      :validate-on-blur="false"
      :validate-on-change="false"
      :validate-on-input="false"
      :validate-on-model-update="false"
    >
      <template #default="{ errorMessage }">
        <div class="mt-4">
          <div class="mb-1 field-generator-label text-body-2 text-high-emphasis d-flex justify-space-between align-baseline">
            <span
              :class="{ required }"
              data-test-id="countries-select-label"
            >
              {{ customLabel ? customLabel : countriesRadioLabel }}
            </span>

            <div>
              <VBtn
                v-if="addAllBtn && regionsOptions.isNotEmpty && isVisiblePresetOptions"
                :variant="VVariants.Tonal"
                :size="VSizes.Small"
                :disabled="disabled"
                data-test-id="add-all-btn"
                @click="onClickAddAll"
              >
                <VIcon :icon="IconsList.PlaylistAdd" />

                {{ $t('component.countriesSelect.addAllCountries') }}
              </VBtn>

              <VBtn
                v-if="selectedCountriesVisible.size"
                class="ml-2"
                :color="VColors.Error"
                :variant="VVariants.Tonal"
                :size="VSizes.Small"
                :disabled="disabled"
                @click="modal.showModal(ModalsIds.RemoveAllCountries + keyID)"
              >
                <VIcon :icon="IconsList.PlaylistX" />

                {{ $t('action.removeAll') }}
              </VBtn>
            </div>
          </div>

          <VueSelect
            ref="selectRef"
            append-to-body
            :calculate-position="withPopper()"
            :disabled="disabled"
            :options="regionsOptions"
            :placeholder="$t('component.countriesSelect.placeholder')"
            class="select-field"
            :class="{ error: Boolean(errorMessage) }"
            data-test-id="countries-select-input"
            @option:selected="onSelectItem"
          >
            <template #open-indicator="{ attributes }">
              <VIcon
                v-bind="attributes"
                :icon="IconsList.ChevronDownIcon"
              />
            </template>
          </VueSelect>
        </div>

        <span
          v-if="errorMessage"
          class="text-error text-caption mt-1"
          data-test-id="countries-select-error"
        >
          {{ errorMessage }}
        </span>

        <span
          v-else-if="!required"
          class="text-sm text-color-mute mt-1"
          data-test-id="countries-select-description"
        >
          {{ customDescription || $t('component.countriesSelect.description') }}
        </span>
      </template>
    </Field>

    <div
      v-if="selectedCountriesVisible.size"
      class="selected-coutries pa-3 mt-3"
    >
      <PerfectScrollbar
        class="scroll-area"
        :options="{ wheelPropagation: false, suppressScrollX: true }"
      >
        <div
          v-for="[key, value] in selectedCountriesVisibleView"
          :key="key"
          class="mb-2"
        >
          <div class="d-flex flex-wrap gap-2">
            <p class="text-body-1 mb-0">
              {{ key }}:
            </p>
            <VChip
              v-for="(region, index) in value"
              :key="`${key}_${region.code}`"
              :closable="!disabled"
              :disabled="disabled"
              label
              :color="isCountry(region) ? VColors.Error : VColors.Primary"
              :class="{ 'order-1': isCountry(region) }"
              @click:close="onDeleteRegion(key, index, region.code, region.countryCode)"
            >
              {{ isCountry(region) ? `${$t('action.remove')} ${region.label}` : region.label }}
            </VChip>
          </div>
        </div>
      </PerfectScrollbar>
    </div>

    <RemoveModal
      :remove-modal-id="ModalsIds.RemoveAllCountries + keyID"
      :title="$t('component.countriesSelect.removeAllModal.title')"
      :description="$t('component.countriesSelect.removeAllModal.description')"
      @on-click-modal-ok="onConfirmRemoveAll"
    />
  </div>
</template>

<style lang="scss" scoped>
@import "@styles/variables/_vuetify";

.select-countries-radio {
  height: 1.75rem;
  border-color: rgba(var(--v-theme-primary));
  .v-btn {
    font-size: $typography-body-2-font-size !important;
    font-weight: 500 !important;
    border-right-color: rgba(var(--v-theme-primary));
  }
}

.selected-coutries {
  border: 1px solid rgb(var(--v-theme-grey-200));
  border-radius: 6px;
}
.scroll-area {
  max-height: 30rem;
  transition: max-height 1s;
}

:deep(.v-chip--disabled) {
  color: rgba(var(--v-theme-grey-500)) !important;
  opacity: 1;
}

.required:after {
  content: "*";
  color: rgb(var(--v-theme-error));
  margin-left: 0.25rem;
}
</style>
