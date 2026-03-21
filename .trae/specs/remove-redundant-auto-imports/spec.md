# 移除冗余显式导入语句 Spec

## Why

项目已配置 `unplugin-auto-import` 全局自动导入功能，自动化导入 Vue Composition API、Vue Router、Pinia 和 VueUse 的常用 API。但当前代码库中存在大量冗余的显式导入语句，既增加了代码冗余，又降低了可维护性。

## What Changes

- 移除所有已被 AutoImport 覆盖的冗余导入语句
- 保留需要显式导入的特殊模块（如类型导入、ZodType 等）
- 确保编译测试通过，无运行时错误

## Impact

- 受影响规格：全局前端代码
- 受影响代码：所有 `.vue` 和 `.ts` 文件中的冗余导入

## ADDED Requirements

### Requirement: 识别 AutoImport 已覆盖的导入

系统应识别以下已配置自动导入的 API 并移除其显式导入：

#### Vue Composition API
- 响应式：`ref`, `computed`, `reactive`, `readonly`, `shallowRef`, `shallowReactive`, `shallowReadonly`, `markRaw`, `toRaw`
- 工具：`watch`, `watchEffect`, `watchPostEffect`, `watchSyncEffect`, `unref`, `isRef`, `isReactive`, `isReadonly`, `isProxy`, `triggerRef`, `customRef`, `toRef`, `toRefs`, `toValue`
- 生命周期：`onMounted`, `onBeforeMount`, `onUnmounted`, `onBeforeUnmount`, `onUpdated`, `onBeforeUpdate`, `onRenderTracked`, `onRenderTriggered`, `onErrorCaptured`, `onActivated`, `onDeactivated`, `onServerPrefetch`
- 依赖注入：`provide`, `inject`
- 组件：`h`, `createApp`, `defineComponent`, `defineAsyncComponent`, `resolveComponent`, `getCurrentInstance`, `useAttrs`, `useSlots`, `useCssModule`, `useCssVars`, `useId`, `useModel`, `useTemplateRef`
- 作用域：`EffectScope`, `effectScope`, `getCurrentScope`, `getCurrentWatcher`, `onScopeDispose`, `onWatcherCleanup`

#### Vue Router
- `useRoute`, `useRouter`, `useLink`, `onBeforeRouteLeave`, `onBeforeRouteUpdate`

#### Pinia
- `defineStore`, `createPinia`, `storeToRefs`, `mapState`, `mapGetters`, `mapActions`, `mapStores`, `mapWritableState`, `getActivePinia`, `setActivePinia`, `setMapStoreSuffix`, `acceptHMRUpdate`, `setActivePinia`

#### VueUse
- `useDebounceFn`, `useThrottleFn`, `useMouse`, `useWindowSize`, `useStorage`

### Requirement: 保留需要显式导入的模块

系统应保留以下类型的显式导入：

#### 类型导入
- 所有 `type` 关键字导入的类型（如 `import type { SomeType }`）
- 泛型类型参数

#### 第三方库（非 AutoImport 配置范围）
- `ZodType`（来自 zod）
- 组件库（reka-ui, lucide-vue-next）
- 业务库（@logicflow/core, @logicflow/extension, @vueuse/core）
- 工具库（axios 等）

#### CSS 相关
- `useCssModule` 和 `useCssVars` 在某些场景可能需要保留

## MODIFIED Requirements

### Requirement: 代码编译验证

修改后的代码必须通过以下验证：
- `pnpm run build` 编译成功
- `pnpm run typecheck` 类型检查通过

## REMOVED Requirements

### Requirement: 冗余导入语句
**Reason**: 已配置 AutoImport 全局自动导入
**Migration**: 移除显式导入，由 AutoImport 自动处理
