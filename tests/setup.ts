import { vi } from 'vitest'

// 模拟ResizeObserver
;(global as any).ResizeObserver = class ResizeObserverMock {
  callback: () => void

  constructor(callback: () => void) {
    this.callback = callback
  }

  observe() {
    // 空实现
  }

  unobserve() {
    // 空实现
  }

  disconnect() {
    // 空实现
  }
}
;(global as any).IntersectionObserver = class IntersectionObserverMock {
  callback: () => void

  constructor(callback: () => void) {
    this.callback = callback
  }

  observe() {
    // 空实现
  }

  unobserve() {
    // 空实现
  }

  disconnect() {
    // 空实现
  }

  takeRecords() {
    return []
  }
}

// 模拟DOM元素的getBoundingClientRect方法
Element.prototype.getBoundingClientRect = function () {
  return {
    width: 100,
    height: 100,
    top: 0,
    left: 0,
    bottom: 100,
    right: 100,
    x: 0,
    y: 0,
    toJSON: function () {},
  }
}

// 模拟console方法
if (!global.console) {
  global.console = {
    log: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
    debug: vi.fn(),
  } as any
}
