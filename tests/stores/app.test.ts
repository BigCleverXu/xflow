import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAppStore } from '@/stores/app'

describe('useAppStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('初始状态', () => {
    it('应该有正确的初始值', () => {
      const store = useAppStore()

      expect(store.sidebarCollapsed).toBe(false)
      expect(store.theme).toBe('light')
      expect(store.showLogPanel).toBe(false)
      expect(store.statusText).toBe('就绪')
      expect(store.isSelectionMode).toBe(false)
      expect(store.enableAnimations).toBe(true)
    })
  })

  describe('toggleSidebar', () => {
    it('应该切换侧边栏状态', () => {
      const store = useAppStore()

      expect(store.sidebarCollapsed).toBe(false)
      store.toggleSidebar()
      expect(store.sidebarCollapsed).toBe(true)
      store.toggleSidebar()
      expect(store.sidebarCollapsed).toBe(false)
    })
  })

  describe('setTheme', () => {
    it('应该设置主题', () => {
      const store = useAppStore()

      store.setTheme('dark')
      expect(store.theme).toBe('dark')

      store.setTheme('light')
      expect(store.theme).toBe('light')
    })
  })

  describe('toggleTheme', () => {
    it('应该切换主题', () => {
      const store = useAppStore()

      expect(store.theme).toBe('light')
      store.toggleTheme()
      expect(store.theme).toBe('dark')
      store.toggleTheme()
      expect(store.theme).toBe('light')
    })
  })

  describe('toggleLogPanel', () => {
    it('应该切换日志面板状态', () => {
      const store = useAppStore()

      expect(store.showLogPanel).toBe(false)
      store.toggleLogPanel()
      expect(store.showLogPanel).toBe(true)
      store.toggleLogPanel()
      expect(store.showLogPanel).toBe(false)
    })
  })

  describe('setShowLogPanel', () => {
    it('应该设置日志面板显示状态', () => {
      const store = useAppStore()

      store.setShowLogPanel(true)
      expect(store.showLogPanel).toBe(true)

      store.setShowLogPanel(false)
      expect(store.showLogPanel).toBe(false)
    })
  })

  describe('setStatusText', () => {
    it('应该设置状态文本', () => {
      const store = useAppStore()

      store.setStatusText('正在执行')
      expect(store.statusText).toBe('正在执行')

      store.setStatusText('执行完成')
      expect(store.statusText).toBe('执行完成')
    })
  })

  describe('toggleSelectionMode', () => {
    it('应该切换选择模式', () => {
      const store = useAppStore()

      expect(store.isSelectionMode).toBe(false)
      store.toggleSelectionMode()
      expect(store.isSelectionMode).toBe(true)
      store.toggleSelectionMode()
      expect(store.isSelectionMode).toBe(false)
    })
  })

  describe('setSelectionMode', () => {
    it('应该设置选择模式', () => {
      const store = useAppStore()

      store.setSelectionMode(true)
      expect(store.isSelectionMode).toBe(true)

      store.setSelectionMode(false)
      expect(store.isSelectionMode).toBe(false)
    })
  })

  describe('toggleAnimations', () => {
    it('应该切换动画状态', () => {
      const store = useAppStore()

      expect(store.enableAnimations).toBe(true)
      store.toggleAnimations()
      expect(store.enableAnimations).toBe(false)
      store.toggleAnimations()
      expect(store.enableAnimations).toBe(true)
    })
  })

  describe('setEnableAnimations', () => {
    it('应该设置动画状态', () => {
      const store = useAppStore()

      store.setEnableAnimations(false)
      expect(store.enableAnimations).toBe(false)

      store.setEnableAnimations(true)
      expect(store.enableAnimations).toBe(true)
    })
  })

  describe('isDarkMode', () => {
    it('当主题为dark时应该返回true', () => {
      const store = useAppStore()

      store.setTheme('dark')
      expect(store.isDarkMode).toBe(true)
    })

    it('当主题为light时应该返回false', () => {
      const store = useAppStore()

      store.setTheme('light')
      expect(store.isDarkMode).toBe(false)
    })
  })

  describe('isLightMode', () => {
    it('当主题为light时应该返回true', () => {
      const store = useAppStore()

      store.setTheme('light')
      expect(store.isLightMode).toBe(true)
    })

    it('当主题为dark时应该返回false', () => {
      const store = useAppStore()

      store.setTheme('dark')
      expect(store.isLightMode).toBe(false)
    })
  })

  describe('$reset', () => {
    it('应该重置所有状态', () => {
      const store = useAppStore()

      store.toggleSidebar()
      store.setTheme('dark')
      store.toggleLogPanel()
      store.setStatusText('测试状态')
      store.toggleSelectionMode()
      store.toggleAnimations()

      store.$reset()

      expect(store.sidebarCollapsed).toBe(false)
      expect(store.theme).toBe('light')
      expect(store.showLogPanel).toBe(false)
      expect(store.statusText).toBe('就绪')
      expect(store.isSelectionMode).toBe(false)
      expect(store.enableAnimations).toBe(true)
    })
  })
})
