import { defineConfig, loadEnv, type Rollup } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

const rollupOptions: Rollup.RollupOptions = {
  output: {
    manualChunks(id: string) {
      if (
        id.includes('monaco-editor') ||
        id.includes('@monaco-editor/loader')
      ) {
        return 'monaco'
      }
      if (
        id.includes('@logicflow/core') ||
        id.includes('@logicflow/extension')
      ) {
        return 'vendor-logicflow'
      }
      if (id.includes('reka-ui') || id.includes('lucide-vue-next')) {
        return 'vendor-ui'
      }
      if (id.includes('@vueuse/core')) {
        return 'vendor-utils'
      }
      if (
        id.includes('node_modules/vue/') ||
        id.includes('node_modules/@vue/') ||
        id.includes('node_modules/pinia/') ||
        id.includes('node_modules/vue-router/')
      ) {
        return 'vendor-vue'
      }
    },
    compact: true,
    entryFileNames: 'assets/js/[name]-[hash].js',
    chunkFileNames: 'assets/js/[name]-[hash].js',
    assetFileNames: (assetInfo: { name?: string }) => {
      const info = assetInfo.name?.split('.') || []
      const ext = info[info.length - 1]
      if (ext && ['css', 'scss', 'sass', 'less'].includes(ext)) {
        return 'assets/css/[name]-[hash].[ext]'
      }
      if (
        ext &&
        ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ico'].includes(ext)
      ) {
        return 'assets/images/[name]-[hash].[ext]'
      }
      if (ext && ['woff', 'woff2', 'eot', 'ttf', 'otf'].includes(ext)) {
        return 'assets/fonts/[name]-[hash].[ext]'
      }
      return 'assets/[name]-[hash].[ext]'
    },
  },
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const isProduction = mode === 'production'

  return {
    plugins: [
      vue(),
      AutoImport({
        imports: ['vue', 'vue-router', 'pinia', '@vueuse/core'],
        dts: 'src/types/auto-imports.d.ts',
      }),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    optimizeDeps: {
      include: [
        'monaco-editor',
        '@logicflow/core',
        '@logicflow/extension',
        '@vueuse/core',
        'reka-ui',
        'lucide-vue-next',
      ],
    },
    build: {
      target: 'esnext',
      cssMinify: isProduction,
      sourcemap: !isProduction,
      chunkSizeWarningLimit: 500,
      rollupOptions,
    },
    server: {
      proxy: {
        [env.VITE_API_BASE_URL]: {
          target: env.VITE_API_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
