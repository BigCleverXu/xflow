# Monaco主题切换修复计划

## 问题分析

当前主题切换存在bug：当Monaco编辑器初始化主题为'custom'时：

1. `EditorToolbar`中的`isDarkTheme = props.theme === 'dark' || props.theme === 'custom'`返回`true`
2. 点击主题按钮时，计算逻辑为`newTheme = isDarkTheme ? 'light' : 'dark'`，得到`'light'`
3. 但是`MonacoEditor`更新`currentTheme`后，`EditorToolbar`的`props.theme`变为`'light'`
4. 下次点击时`isDarkTheme`返回`false`，计算得到`'dark'`
5. 这样循环，永远在'light'和'dark'之间切换，忽略了'custom'主题

**问题核心**：第一次点击后，`isDarkTheme`的计算结果与实际主题状态不同步

## 修复方案

修改`EditorToolbar.vue`中的`handleThemeChange`函数，使用主题循环逻辑：

```typescript
const handleThemeChange = () => {
  const themeOrder: EditorThemeName[] = ['custom', 'light', 'dark']
  const currentIndex = themeOrder.indexOf(props.theme)
  const nextIndex = (currentIndex + 1) % themeOrder.length
  emit('theme-change', themeOrder[nextIndex])
}
```

这样确保三种主题按顺序循环切换。

## 修改文件

1. `src/components/ui/monaco-editor/EditorToolbar.vue`
   - 修改 `handleThemeChange` 函数

## 验证步骤

1. 初始化时主题为'custom'，显示太阳图标
2. 第一次点击 → 主题变为'dark'，显示月亮图标
3. 第二次点击 → 主题变为'light'，显示太阳图标
4. 第三次点击 → 主题变为'custom'，显示太阳图标
5. 依此类推...
