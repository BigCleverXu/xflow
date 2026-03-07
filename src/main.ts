import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import './styles/main.css'
import App from './App.vue'
import router from './router'
import { performanceMonitor } from './utils/performanceMonitor'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)

if (import.meta.env.DEV) {
  performanceMonitor.enable()
  console.log('性能监控已启用')
}

app.mount('#app')
