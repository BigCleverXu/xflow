<script setup lang="ts">
interface ConfigSectionProps {
  title?: string
  description?: string
}

withDefaults(defineProps<ConfigSectionProps>(), {
  title: undefined,
  description: undefined,
})
</script>

<template>
  <div
    class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
  >
    <div v-if="title || description" class="mb-3">
      <h4 v-if="title" class="text-sm font-medium">{{ title }}</h4>
      <p v-if="description" class="text-xs text-gray-500 mt-1">
        {{ description }}
      </p>
    </div>
    <slot />
  </div>
</template>
