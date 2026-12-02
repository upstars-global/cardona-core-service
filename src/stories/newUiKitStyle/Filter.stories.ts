import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import FiltersBlock from '../../components/FiltersBlock/index.vue'
import ListSearch from '../../components/templates/BaseList/_components/ListSearch.vue'
import { BaseListConfig } from '../../@model/templates/baseList'
import {
  DateBaseField,
  NumberRangeBaseField,
  RadioBaseField,
  SelectBaseField,
  TextBaseField,
  TextareaBaseField,
} from '../../@model/templates/baseField'
import { useFiltersStore } from '../../stores/filtersCore'

// Registers the vee-validate rules (`range_date`, ...) the Date range filter validates with, as the app does.
import '../../@model/validations'
import { useProjectLayout } from './_projectLayout'

/**
 * Figma: Design System B2B → filter (node 681:1903): filter-actions, applied-filters, filter-input, filter-area.
 *
 * Built from the REAL project components, with no custom styles:
 * - filter-actions  → `BaseList/_components/ListSearch.vue` (search `AppTextField` + the outlined "Filter" button).
 *                     Only the search and the filter button are enabled (no export / create buttons)
 * - filter-area     → `components/FiltersBlock/index.vue` with `is-open` (card: title + `FilterSelector` "Add filter"
 *                     menu button, one filter row, footer with Apply / Save as default / Clear all)
 * - filter-input    → the rows of `FiltersBlock` are rendered by `FieldGenerator`; one row per field model:
 *                     `TextBaseField` (Input), `NumberRangeBaseField` (Range), `DateBaseField` range filter (Date),
 *                     `SelectBaseField` (Select), `RadioBaseField` (Boolean), `TextareaBaseField` (Text area)
 * - applied-filters → `FiltersBlock` with `is-open=false`: "Applied filters" label + closable secondary `VChip`s
 *
 * The "Add filter" button is disabled when every filter is already selected, so `filter-area` is given the full list
 * with one row selected (the `filter-input` card shows every filter type at once, so its button is disabled).
 * `FiltersBlock` fills its rows from `defaultSelectedFilters`; the filters store is seeded with an empty default
 * list so no request is sent (`fetchDefaultFilters` would call the API) and it is cleared when the story unmounts.
 *
 * Beyond the Figma frames, the page also shows the other states the components define: `ListSearch` with the selected
 * filters counter, the active (opened) filter button and `config.small`; `FiltersBlock` with no selected filter (footer
 * buttons disabled) and `size="small"` (the `filters-block-small` / `font-small-3` branch).
 *
 * The "Add filter" menu (`FilterSelector`: `VMenu` + `VList` + `VListItem`) is opened by a real click on its button.
 *
 * Not rendered: hover / pressed / focus states (cannot be pinned without custom CSS).
 *
 * Differences worth looking at when comparing with Figma: the filter button is secondary (grey) outlined with the
 * `tabler-adjustments` icon, not primary with a funnel; the "Clear all" chip is red, rendered LAST and only when
 * more than 5 filters are applied (Figma: primary, first, always); chips show only the label (+ `(count)` for array
 * values), not `Label: Value`; the remove button of a row is `text` error with the `tabler-trash` icon; the Range /
 * Date rows have no "–" separator line; the Boolean filter is a radio group.
 */
const meta = {
  title: 'New UI kit style/filter (FiltersBlock, ListSearch)',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const statusOptions = [
  { id: 'active', name: 'Active' },
  { id: 'inactive', name: 'Inactive' },
]

const makeAllFilters = () => [
  new TextBaseField({ key: 'input', label: 'Input', placeholder: 'Placeholder' }),
  new NumberRangeBaseField({ key: 'range', label: 'Range' }),
  new DateBaseField({ key: 'date', label: 'Date', isRangeMode: true, isFilter: true }),
  new SelectBaseField({ key: 'select', label: 'Select', placeholder: 'Placeholder', options: statusOptions }),
  new RadioBaseField({
    key: 'boolean',
    label: 'Boolean',
    options: [
      { text: 'Active', value: true },
      { text: 'Inactive', value: false },
    ],
  }),
  new TextareaBaseField({ key: 'textarea', label: 'Text area', placeholder: 'Placeholder', counter: true }),
]

const makeChipFilters = (count: number) =>
  Array.from({ length: count }, (_, index) => new TextBaseField({ key: `chip${index}`, label: 'Filter Label' }))

const makeSetup = (theme: 'light' | 'dark') => () => {
  useProjectLayout(theme)

  // Empty default list: `fetchDefaultFilters` returns it from the cache instead of calling the API.
  const filtersStore = useFiltersStore()

  // The `*-empty` entity has a saved default whose fields are not in the list: nothing is selected, but the footer
  // (with the disabled Apply / Clear all buttons) is shown because the entity has saved default filters.
  const route = useRoute()

  filtersStore.setDefaultFilters([
    { type: 'storybook', fields: [] },
    { type: `${String(route.name)}_${theme}-empty`, fields: ['missing'] },
  ])

  onBeforeUnmount(() => {
    filtersStore.setDefaultFilters([])
    filtersStore.setListEntityName()
    filtersStore.setListPath()
    filtersStore.setListFilters()
  })

  const allFilters = makeAllFilters()

  // The "Add filter" menu is a VMenu popup; it is opened by a real click on the button of `FilterSelector` once
  // `FiltersBlock` has mounted. The popup is an overlay (it is only rendered while its activator is inside the
  // viewport), so this section is the FIRST one on the page and keeps a fixed height for the popup.
  const menuHost = ref<HTMLElement>()

  onMounted(() => {
    setTimeout(() => {
      menuHost.value?.querySelector<HTMLElement>('[data-test-id="btn-filter-select"]')?.click()
    }, 500)
  })

  return {
    menuHost,
    menuDefaults: makeAllFilters().slice(0, 1),
    allFilters,
    areaDefaults: makeAllFilters().slice(0, 1),
    inputDefaults: makeAllFilters(),
    chipsThree: makeChipFilters(3),
    chipsSix: makeChipFilters(6),
    listConfig: new BaseListConfig({
      withSearch: true,
      searchPlaceholder: 'Search',
      filterList: allFilters as never,
    }),
    smallListConfig: new BaseListConfig({
      withSearch: true,
      searchPlaceholder: 'Search',
      filterList: allFilters as never,
      small: true,
    }),
    twoSelected: allFilters.slice(0, 2),
    smallDefaults: makeAllFilters().slice(0, 2),
    exportSelector: { canShow: false, disable: false },
    rightSearchBtn: { canCreate: false, createPage: '' },
    theme,
  }
}

const blockTitle = 'text-caption text-medium-emphasis mb-2'

const template = (title: string) => `
  <div>
    <div class="text-h5 mb-6">${title}</div>

    <div class="${blockTitle}">filter-area (FiltersBlock) — "Add filter" menu open (FilterSelector: VMenu, VList, VListItem)</div>
    <div ref="menuHost" style="max-width: 1252px; min-height: 340px" class="mb-10">
      <FiltersBlock
        :entity-name="theme + '-menu'"
        :filters="allFilters"
        :default-selected-filters="menuDefaults"
        is-open
      />
    </div>

    <div class="${blockTitle}">filter-actions (ListSearch)</div>
    <div style="max-width: 925px" class="mb-10">
      <ListSearch
        model-value=""
        :config="listConfig"
        :selected-filters="[]"
        :is-loading-export="false"
        :export-selector="exportSelector"
        :right-search-btn="rightSearchBtn"
      />
    </div>

    <div class="${blockTitle}">filter-actions (ListSearch) — 2 filters selected, filter block open (button is active)</div>
    <div style="max-width: 925px" class="mb-6">
      <ListSearch
        model-value=""
        :config="listConfig"
        :selected-filters="twoSelected"
        :is-loading-export="false"
        :export-selector="exportSelector"
        :right-search-btn="rightSearchBtn"
        is-open-filter-block
      />
    </div>

    <div class="${blockTitle}">filter-actions (ListSearch) — config.small</div>
    <div style="max-width: 925px" class="mb-10">
      <ListSearch
        model-value=""
        :config="smallListConfig"
        :selected-filters="twoSelected"
        :is-loading-export="false"
        :export-selector="exportSelector"
        :right-search-btn="rightSearchBtn"
      />
    </div>

    <div class="${blockTitle}">applied-filters (FiltersBlock, is-open=false) — 3 filters</div>
    <div class="mb-6">
      <FiltersBlock
        :entity-name="theme + '-chips-3'"
        :filters="chipsThree"
        :default-selected-filters="chipsThree"
      />
    </div>

    <div class="${blockTitle}">applied-filters (FiltersBlock, is-open=false) — 6 filters (the "Clear all" chip appears)</div>
    <div class="mb-10">
      <FiltersBlock
        :entity-name="theme + '-chips-6'"
        :filters="chipsSix"
        :default-selected-filters="chipsSix"
      />
    </div>

    <div class="${blockTitle}">filter-input (FiltersBlock rows: Input, Range, Date, Select, Boolean, Text area)</div>
    <div style="max-width: 800px" class="mb-10">
      <FiltersBlock
        :entity-name="theme + '-inputs'"
        :filters="allFilters"
        :default-selected-filters="inputDefaults"
        is-open
      />
    </div>

    <div class="${blockTitle}">filter-area (FiltersBlock, is-open) — nothing selected, saved default exists (Apply / Clear all disabled)</div>
    <div style="max-width: 1252px" class="mb-10">
      <FiltersBlock
        :entity-name="theme + '-empty'"
        :filters="allFilters"
        is-open
      />
    </div>

    <div class="${blockTitle}">filter-area (FiltersBlock, is-open, size=small) — 2 rows</div>
    <div style="max-width: 1252px" class="mb-10">
      <FiltersBlock
        :entity-name="theme + '-small'"
        :filters="allFilters"
        :default-selected-filters="smallDefaults"
        size="small"
        is-open
      />
    </div>

    <div class="${blockTitle}">filter-area (FiltersBlock, is-open)</div>
    <div style="max-width: 1252px">
      <FiltersBlock
        :entity-name="theme + '-area'"
        :filters="allFilters"
        :default-selected-filters="areaDefaults"
        is-open
      />
    </div>
  </div>
`

export const Light: Story = {
  name: 'filter / light',
  render: () => ({
    components: { FiltersBlock, ListSearch },
    setup: makeSetup('light'),
    template: template('filter / light'),
  }),
}

export const Dark: Story = {
  name: 'filter / dark',
  render: () => ({
    components: { FiltersBlock, ListSearch },
    setup: makeSetup('dark'),
    template: `<div class="pa-6">${template('filter / dark')}</div>`,
  }),
}
