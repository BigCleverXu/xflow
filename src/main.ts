import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import './styles/main.css'
import App from './App.vue'
import { performanceMonitor } from './utils/performanceMonitor'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)

// 在开发环境中启用性能监控（必须在 pinia 初始化之后）
if (import.meta.env.DEV) {
  performanceMonitor.enable()
  console.log('性能监控已启用')
}

app.mount('#app')
