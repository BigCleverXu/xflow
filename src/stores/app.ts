/*
 * @Author: xyj
 * @Date: 2026-02-14 09:05:23
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-14 09:27:42
 * @Description: 文件说明
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore(
  'app',
  () => {
    const sidebarCollapsed = ref(false)
    const theme = ref<'light' | 'dark'>('light')
    const showLogPanel = ref(false)
    const statusText = ref('就绪')
    const isSelectionMode = ref(false)
    const enableAnimations = ref(true)

    const isDarkMode = computed(() => theme.value === 'dark')
    const isLightMode = computed(() => theme.value === 'light')

    const toggleSidebar = () => {
      sidebarCollapsed.value = !sidebarCollapsed.value
    }

    const setTheme = (newTheme: 'light' | 'dark') => {
      theme.value = newTheme
    }

    const toggleTheme = () => {
      theme.value = theme.value === 'light' ? 'dark' : 'light'
    }

    const toggleLogPanel = () => {
      showLogPanel.value = !showLogPanel.value
    }

    const setShowLogPanel = (show: boolean) => {
      showLogPanel.value = show
    }

    const setStatusText = (text: string) => {
      statusText.value = text
    }

    const toggleSelectionMode = () => {
      isSelectionMode.value = !isSelectionMode.value
    }

    const setSelectionMode = (enabled: boolean) => {
      isSelectionMode.value = enabled
    }

    const toggleAnimations = () => {
      enableAnimations.value = !enableAnimations.value
    }

    const setEnableAnimations = (enabled: boolean) => {
      enableAnimations.value = enabled
    }

    const $reset = () => {
      sidebarCollapsed.value = false
      theme.value = 'light'
      showLogPanel.value = false
      statusText.value = '就绪'
      isSelectionMode.value = false
      enableAnimations.value = true
    }

    return {
      sidebarCollapsed,
      theme,
      showLogPanel,
      statusText,
      isSelectionMode,
      enableAnimations,
      isDarkMode,
      isLightMode,
      toggleSidebar,
      setTheme,
      toggleTheme,
      toggleLogPanel,
      setShowLogPanel,
      setStatusText,
      toggleSelectionMode,
      setSelectionMode,
      toggleAnimations,
      setEnableAnimations,
      $reset
    }
  },
  {
    persist: true
  }
)
