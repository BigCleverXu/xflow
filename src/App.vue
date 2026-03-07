<script setup lang="ts">
  import { Toaster } from 'vue-sonner'
  import 'vue-sonner/style.css'
</script>

<template>
  <div class="w-screen h-screen flex flex-col overflow-hidden">
    <RouterView />

    <Toaster position="top-center" />
  </div>
</template>

<style scoped></style>
