import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import './styles/main.css'
import App from './App.vue'
import { performanceMonitor } from './utils/performanceMonitor'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

// 在开发环境中启用性能监控
if (process.env.NODE_ENV === 'development') {
  performanceMonitor.enable()
  console.log('性能监控已启用')
}

app.use(pinia)
app.mount('#app')
