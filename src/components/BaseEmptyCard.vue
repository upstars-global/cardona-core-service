<script setup lang="ts">
import { IconsList } from '../@model/enums/icons'
import { VSizes, VVariants } from '../@model/vuetify'

defineOptions({
  name: 'BaseEmptyCard',
})

withDefaults(defineProps<{
  btnText?: string
  title: string
  subTitle?: string
  icon?: IconsList
  disabled?: boolean
}>(), { icon: IconsList.FilledGiftIcon, btnText: '' })
defineEmits<{ (event: 'add'): void }>()
</script>

<template>
  <VCard>
    <VCardText class="py-16">
      <div class="icon-wrapper d-flex justify-center mb-6">
        <div class="icon-gift">
          <VIcon
            data-test-id="empty-card-icon"
            :icon="icon"
            size="70"
          />
        </div>
      </div>
      <div class="text-wrapper text-center">
        <div
          class="title font-weight-medium mb-2"
          data-test-id="empty-card-title"
        >
          {{ title }}
        </div>
        <div
          v-if="subTitle"
          class="description text-color-mute"
          data-test-id="empty-card-subtitle"
        >
          {{ subTitle }}
        </div>
      </div>
      <div
        v-if="!disabled && btnText"
        class="actions"
      >
        <slot name="actions">
          <div class="empty-card-action d-flex justify-center pt-6">
            <VBtn
              data-test-id="empty-card-button"
              :prepend-icon="IconsList.PlusIcon"
              :variant="VVariants.Outlined"
              :size="VSizes.Medium"
              @click="$emit('add')"
            >
              {{ btnText }}
            </VBtn>
          </div>
        </slot>
      </div>
    </VCardText>
  </VCard>
</template>

<style scoped lang="scss">
.icon-gift {
  background-color: rgb(var(--v-theme-grey-100));
  color: rgb(var(--v-theme-grey-300));
  padding: 24px;
  max-width: 130px;
  border-radius: 100%;
}
</style>
