<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'

// The app loads this stylesheet through `@layouts/styles/index.scss`; Storybook does not. Without it `.ps` has no
// `overflow: hidden !important` and the rails / thumbs, so the menu area does not scroll at all.
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.min.css'
import SideBar from '../../layouts/default/components/SideBar.vue'
import ProductsSelect from '../../layouts/default/components/ProductSelect.vue'
import ProjectSelect from '../../layouts/default/components/ProjectSelect.vue'
import CustomMenu from '../../layouts/default/components/CustomMenu.vue'
import { IconsList } from '../../@model/enums/icons'
import { useUserStore } from '../../stores/user'
import type { VerticalNavItems } from '@layouts/types'

/**
 * The sidebar branch of `src/layouts/default.vue` around the real `layouts/default/components/SideBar.vue`.
 *
 * `default.vue` keeps the sidebar styles in its own `<style scoped>` block, so they cannot be reached from outside that
 * file. The markup below mirrors the sidebar part of its template and the `<style>` block is a copy of the rules that
 * touch it — keep it in sync with `layouts/default.vue`. The product / project selects and the custom menu are the real
 * components with their own scoped styles.
 *
 * Differences from the app, all on purpose: `isSmallScreen` is treated as `false` (desktop), the hover state is a prop
 * (`hovered`) instead of a real `mouseenter`, `ProjectSelect` is shown whenever the menu type is main (the app also needs
 * the Neocore / Marbella product), and the layout store is not touched.
 *
 * - `variant="full"`: expanded, pinned (`CircleDotIcon`)
 * - `variant="collapsed"`: the rail (`rail-width="64"`), titles and the toggle hidden
 * - `variant="collapsed-hovered"`: the rail while the pointer is over it: `is-hovering` widens it to 252px over the content
 *   and `isCollapsed` becomes false (`CircleIcon` toggle)
 */
const props = defineProps<{
  items: VerticalNavItems
  variant: 'full' | 'collapsed' | 'collapsed-hovered'
  isMenuTypeMain?: boolean
  menuOpen?: boolean
}>()

const userStore = useUserStore()
const projects = computed(() => userStore.projectsBySelectedProduct)

const isRail = computed(() => props.variant !== 'full')
const isHovering = computed(() => props.variant === 'collapsed-hovered')
const isCollapsed = computed(() => props.variant === 'collapsed')
const toggleIcon = computed(() => (props.variant === 'full' ? IconsList.CircleDotIcon : IconsList.CircleIcon))

// `CustomMenu` reads it to open its `VMenu`.
provide('isVerticalNavMenuOpen', ref(!!props.menuOpen))
</script>

<template>
  <!-- `h-100`: the box of the story has a fixed height, the layout and the drawer must fill exactly it -->
  <VLayout class="custom-layout h-100">
    <VNavigationDrawer
      :rail="isRail"
      :class="{ 'is-hovering': isHovering }"
      permanent
      rail-width="64"
      class="bg-sidebar border-r-0 h-100"
      width="252"
    >
      <div class="sidebar-inner d-flex flex-column h-100 overflow-hidden">
        <div class="sidebar-top">
          <div class="pa-0 ma-0 pt-4 mx-4 sidebar-list-item">
            <div class="d-flex align-center justify-space-between">
              <ProductsSelect :is-collapsed-menu="isCollapsed" />
              <VIcon
                v-if="!isCollapsed"
                class="sidebar-menu-mode"
                :icon="toggleIcon"
              />
            </div>
          </div>

          <div class="pt-4 px-4 pb-1">
            <ProjectSelect
              v-if="isMenuTypeMain"
              :projects="projects"
              :is-collapsed-menu="isCollapsed"
            />
          </div>
        </div>

        <PerfectScrollbar
          tag="div"
          class="sidebar-scroll flex-grow-1"
          :options="{ wheelPropagation: false }"
        >
          <div class="sidebar-nav">
            <SideBar
              :items="items"
              :is-collapsed="isCollapsed"
              :is-menu-type-main="!!isMenuTypeMain"
            />
          </div>
        </PerfectScrollbar>

        <div class="sidebar-bottom">
          <hr class="my-0 mx-4 custom-menu-devider">
          <VList
            bg-color="sidebar"
            density="compact"
            class="pa-0 mt-2 mb-3"
            height="42px"
          >
            <VListItem class="px-0 sidebar-list-item">
              <CustomMenu :is-collapsed-menu="isCollapsed" />
            </VListItem>
          </VList>
        </div>
      </div>
    </VNavigationDrawer>
  </VLayout>
</template>

<style lang="scss" scoped>
.bg-sidebar {
  background-color: rgb(var(--v-theme-sidebar)) !important;
}

.sidebar-inner {
  min-height: 0;
}

.sidebar-scroll {
  min-height: 0;
}

.sidebar-nav {
  :deep(.v-list) {
    background-color: transparent !important;
  }
}

.custom-layout {
  :deep(.v-navigation-drawer) {
    border-inline-end: none !important;

    .v-list-item-title,
    .v-list-item__prepend .v-icon {
      color: white !important;
    }

    .v-list-item--active .v-list-item__overlay,
    .v-btn--active .v-btn__overlay {
      background-color: rgba(255, 255, 255, 0.06) !important;
      opacity: 1 !important;
    }
  }

  :deep(.v-navigation-drawer--rail) {
    transition: width 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
  }

  :deep(.v-navigation-drawer--rail.is-hovering) {
    position: fixed !important;
    width: 252px !important;
    z-index: 1005;
  }

  :deep(.v-navigation-drawer--rail:not(.is-hovering) .sidebar-nav) {
    .v-list-item__content,
    .v-list-item__append,
    .v-list-group__items {
      display: none !important;
    }

    .v-list-subheader {
      background: linear-gradient(
        transparent calc(50% - 0.5px),
        rgba(var(--v-theme-on-sidebar), .45) calc(50% - 0.5px),
        rgba(var(--v-theme-on-sidebar), .45) calc(50% + 0.5px),
        transparent calc(50% + 0.5px)
      ) center / 12px 100% no-repeat !important;

      &__text {
        visibility: hidden !important;
      }
    }
  }
}

.sidebar-list-item {
  margin-inline: 16px;
}

.sidebar-menu-mode {
  color: rgba(var(--v-theme-on-sidebar), 0.56);
}

.custom-menu-devider {
  border-color: rgba(255, 255, 255, 0.08) !important;
}
</style>
